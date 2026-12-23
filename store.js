import fs from 'node:fs';
import path from 'node:path';

export const SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const MAX_SKILL_BYTES = 1024 * 1024;
const SKIPPED_IMPORT_NAMES = new Set(['.git', 'node_modules', '__pycache__', '.DS_Store']);

function statOf(file) {
  try {
    return fs.statSync(file);
  } catch {
    return undefined;
  }
}

function isDirectory(file) {
  const stat = statOf(file);
  return stat !== undefined && stat.isDirectory();
}

function readSkillFile(file) {
  const stat = fs.statSync(file);
  if (stat.size > MAX_SKILL_BYTES) throw new Error('SKILL.md is larger than 1 MiB');
  return fs.readFileSync(file, 'utf8');
}

/**
 * A deliberately small YAML-frontmatter reader for the fields the manager
 * displays. It understands plain scalars, quoted scalars, and | / > blocks.
 */
export function parseSkillDocument(text) {
  let source = String(text ?? '');
  if (source.charCodeAt(0) === 0xfeff) source = source.slice(1);
  const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source);
  if (!match) {
    return { data: {}, body: source, hasFrontmatter: false };
  }
  const data = {};
  const lines = match[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || /^[ \t]/.test(line) || line.trim().startsWith('#')) continue;
    const pair = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (!pair) continue;
    const key = pair[1];
    let value = pair[2].trim();
    if (/^[|>]/.test(value)) {
      const folded = value[0] === '>';
      const block = [];
      let j = i + 1;
      while (j < lines.length && (lines[j].trim() === '' || /^[ \t]/.test(lines[j]))) {
        block.push(lines[j]);
        j += 1;
      }
      const nonEmpty = block.filter((row) => row.trim() !== '');
      const indent = nonEmpty.length
        ? Math.min(...nonEmpty.map((row) => /^[ \t]*/.exec(row)[0].length))
        : 0;
      const dedented = block.map((row) => row.slice(Math.min(indent, row.length)));
      value = folded
        ? dedented.join(' ').replace(/[ \t]*\n[ \t]*/g, ' ').trim()
        : dedented.join('\n').replace(/\n+$/, '');
      i = j - 1;
    } else if (value.startsWith('"') && value.endsWith('"')) {
      try {
        value = JSON.parse(value);
      } catch {
        value = value.slice(1, -1);
      }
    } else if (value.startsWith("'") && value.endsWith("'")) {
      value = value.slice(1, -1).replace(/''/g, "'");
    }
    data[key] = value;
  }
  return { data, body: source.slice(match[0].length), hasFrontmatter: true };
}

function safeEntryName(entry) {
  return typeof entry === 'string'
    && entry.length > 0
    && entry !== '.'
    && entry !== '..'
    && !entry.includes('/')
    && !entry.includes('\\')
    && !path.isAbsolute(entry);
}

function isInsideOrSame(base, candidate) {
  const relative = path.relative(path.resolve(base), path.resolve(candidate));
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

function parseBooleanSetting(raw) {
  const value = String(raw).trim().toLowerCase();
  if (value === 'true' || value === 'yes' || value === 'on' || value === '1') return true;
  if (value === 'false' || value === 'no' || value === 'off' || value === '0') return false;
  return undefined;
}

function splitSkillId(id) {
  const raw = String(id ?? '');
  const index = raw.indexOf(':');
  if (index < 0) throw new Error('invalid skill id');
  const state = raw.slice(0, index);
  const entry = raw.slice(index + 1);
  if ((state !== 'active' && state !== 'disabled') || !safeEntryName(entry)) {
    throw new Error('invalid skill id');
  }
  return { state, entry };
}

export function createSkillStore({ dshHome }) {
  if (!dshHome) throw new Error('dshHome is required');
  const home = path.resolve(dshHome);
  const root = path.join(home, 'skills');
  const managerRoot = path.join(home, 'skill-manager');
  const disabledRoot = path.join(managerRoot, 'disabled');

  function readEntry(full, entry, enabled) {
    const stat = statOf(full);
    if (stat === undefined) return undefined;
    let kind;
    let documentPath;
    if (stat.isDirectory()) {
      kind = 'directory';
      documentPath = path.join(full, 'SKILL.md');
      if (!statOf(documentPath)?.isFile()) {
        return {
          id: (enabled ? 'active:' : 'disabled:') + entry,
          entry,
          name: entry,
          description: '',
          enabled,
          valid: false,
          error: 'missing SKILL.md',
          kind,
          path: full,
          originalPath: path.join(root, entry),
          documentPath,
          modifiedAt: stat.mtimeMs,
        };
      }
    } else if (stat.isFile() && /\.md$/i.test(entry)) {
      kind = 'flat';
      documentPath = full;
    } else {
      return undefined;
    }

    let parsed;
    try {
      parsed = parseSkillDocument(readSkillFile(documentPath));
    } catch (error) {
      return {
        id: (enabled ? 'active:' : 'disabled:') + entry,
        entry,
        name: entry.replace(/\.md$/i, ''),
        description: '',
        enabled,
        valid: false,
        error: `cannot read SKILL.md: ${error && error.message ? error.message : String(error)}`,
        kind,
        path: full,
        originalPath: path.join(root, entry),
        documentPath,
        modifiedAt: stat.mtimeMs,
      };
    }

    const data = parsed.data;
    const rawName = typeof data.name === 'string' ? data.name : '';
    const name = rawName.trim();
    const description = typeof data.description === 'string' ? data.description.trim() : '';
    const whenToUse = typeof data.whenToUse === 'string' ? data.whenToUse.trim() : '';
    let modelInvocable = true;
    let userInvocable = true;
    const problems = [];
    if (!parsed.hasFrontmatter) problems.push('missing YAML frontmatter');
    if (!rawName) problems.push('missing name');
    else if (!SKILL_NAME_RE.test(rawName)) problems.push('name must be kebab-case');
    if (!description) problems.push('missing description');
    if (data['disable-model-invocation'] !== undefined) {
      const disableModel = parseBooleanSetting(data['disable-model-invocation']);
      if (disableModel === undefined) problems.push('disable-model-invocation must be boolean');
      else modelInvocable = !disableModel;
    }
    if (data['user-invocable'] !== undefined) {
      const userSetting = parseBooleanSetting(data['user-invocable']);
      if (userSetting === undefined) problems.push('user-invocable must be boolean');
      else userInvocable = userSetting;
    }
    return {
      id: (enabled ? 'active:' : 'disabled:') + entry,
      entry,
      name: name || entry.replace(/\.md$/i, ''),
      description,
      whenToUse,
      invocation: { modelInvocable, userInvocable },
      enabled,
      valid: problems.length === 0,
      error: problems.join('; '),
      kind,
      path: full,
      originalPath: path.join(root, entry),
      documentPath,
      modifiedAt: stat.mtimeMs,
    };
  }

  function readDirSafe(dir, warnings) {
    try {
      return fs.readdirSync(dir, { withFileTypes: true });
    } catch (error) {
      if (error && error.code !== 'ENOENT') warnings.push(`${dir}: ${error.message}`);
      return [];
    }
  }

  function getState() {
    const warnings = [];
    const active = [];
    const disabled = [];
    for (const dirent of readDirSafe(root, warnings)) {
      if (dirent.name.startsWith('.')) continue;
      const entry = readEntry(path.join(root, dirent.name), dirent.name, true);
      if (entry !== undefined) active.push(entry);
    }
    for (const dirent of readDirSafe(disabledRoot, warnings)) {
      if (dirent.name.startsWith('.')) continue;
      const entry = readEntry(path.join(disabledRoot, dirent.name), dirent.name, false);
      if (entry !== undefined) disabled.push(entry);
    }
    const skills = [...active, ...disabled].sort((a, b) => {
      if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
      const byName = a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
      if (byName !== 0) return byName;
      return a.entry.localeCompare(b.entry, 'en', { sensitivity: 'base' });
    });
    return {
      root,
      disabledRoot,
      skills,
      counts: {
        enabled: active.length,
        disabled: disabled.length,
        valid: skills.filter((skill) => skill.valid).length,
      },
      warnings,
    };
  }

  function assertNameAvailable(name) {
    const state = getState();
    const clash = state.skills.find((skill) => skill.valid && skill.name === name);
    if (clash !== undefined) {
      throw new Error(`a skill named "${name}" already exists (${clash.enabled ? 'enabled' : 'disabled'})`);
    }
    if (statOf(path.join(root, name)) !== undefined || statOf(path.join(disabledRoot, name)) !== undefined) {
      throw new Error(`a skill entry named "${name}" already exists`);
    }
  }

  function pathOfId(id) {
    const { state, entry } = splitSkillId(id);
    const base = state === 'active' ? root : disabledRoot;
    const full = path.join(base, entry);
    if (path.dirname(path.resolve(full)) !== path.resolve(base)) {
      throw new Error('invalid skill id');
    }
    if (statOf(full) === undefined) {
      throw new Error(`skill not found (${state}:${entry})`);
    }
    return { state, entry, full };
  }

  function create({ name, description, content }) {
    const cleanName = String(name ?? '').trim();
    if (cleanName.length > 64 || !SKILL_NAME_RE.test(cleanName)) {
      throw new Error('name must be kebab-case (for example: vue-project-conventions) and at most 64 characters');
    }
    const cleanDescription = String(description ?? '').replace(/\s+/g, ' ').trim();
    if (!cleanDescription) throw new Error('description is required');
    if (cleanDescription.length > 500) throw new Error('description must be at most 500 characters');
    const body = typeof content === 'string' ? content.trim() : '';
    if (!body) throw new Error('instructions are required');
    assertNameAvailable(cleanName);
    fs.mkdirSync(root, { recursive: true });
    const target = path.join(root, cleanName);
    fs.mkdirSync(target, { recursive: false });
    const markdown = [
      '---',
      `name: ${cleanName}`,
      `description: ${JSON.stringify(cleanDescription)}`,
      '---',
      '',
      body,
      '',
    ].join('\n');
    try {
      fs.writeFileSync(path.join(target, 'SKILL.md'), markdown, 'utf8');
    } catch (error) {
      try {
        fs.rmSync(target, { recursive: true, force: true });
      } catch {
        // Best-effort cleanup of the directory this call just created.
      }
      throw error;
    }
    return getState();
  }

  function importPath(sourcePath) {
    const raw = String(sourcePath ?? '').trim();
    if (!raw) throw new Error('source path is required');
    if (!path.isAbsolute(raw)) throw new Error('source path must be absolute');
    let source;
    try {
      source = fs.realpathSync.native(raw);
    } catch {
      throw new Error(`source path does not exist: ${raw}`);
    }
    if (isInsideOrSame(root, source)) {
      throw new Error('source is already inside the managed skills folder');
    }
    if (isInsideOrSame(disabledRoot, source)) {
      throw new Error('source is inside the managed disabled folder');
    }
    if (isInsideOrSame(source, root) || isInsideOrSame(source, disabledRoot)) {
      throw new Error('source folder must not contain the managed skill folders');
    }
    const sourceStat = fs.statSync(source);
    if (sourceStat.isDirectory()) {
      const documentPath = path.join(source, 'SKILL.md');
      if (!statOf(documentPath)?.isFile()) throw new Error('the folder must contain a SKILL.md');
      const parsed = parseSkillDocument(readSkillFile(documentPath));
      const name = typeof parsed.data.name === 'string' ? parsed.data.name.trim() : '';
      const description = typeof parsed.data.description === 'string' ? parsed.data.description.trim() : '';
      if (!SKILL_NAME_RE.test(name)) throw new Error('the imported skill name must be kebab-case');
      if (!description) throw new Error('the imported skill has no description');
      assertNameAvailable(name);
      fs.mkdirSync(root, { recursive: true });
      const target = path.join(root, name);
      try {
        fs.cpSync(source, target, {
          recursive: true,
          filter: (src) => !SKIPPED_IMPORT_NAMES.has(path.basename(src)),
        });
      } catch (error) {
        try {
          fs.rmSync(target, { recursive: true, force: true });
        } catch {
          // Best-effort cleanup of the directory this call tried to create.
        }
        throw error;
      }
      return getState();
    }
    if (sourceStat.isFile() && source.toLowerCase().endsWith('.md')) {
      const parsed = parseSkillDocument(readSkillFile(source));
      const name = typeof parsed.data.name === 'string' ? parsed.data.name.trim() : '';
      const description = typeof parsed.data.description === 'string' ? parsed.data.description.trim() : '';
      if (!SKILL_NAME_RE.test(name)) throw new Error('the imported skill name must be kebab-case');
      if (!description) throw new Error('the imported skill has no description');
      assertNameAvailable(name);
      fs.mkdirSync(root, { recursive: true });
      const target = path.join(root, `${name}.md`);
      try {
        fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
      } catch (error) {
        throw error;
      }
      return getState();
    }
    throw new Error('source must be a skill folder (with SKILL.md) or a Markdown file');
  }

  function toggle(id, enabled) {
    if (typeof enabled !== 'boolean') throw new Error('enabled must be boolean');
    const { state, entry, full } = pathOfId(id);
    if ((state === 'active') === enabled) return getState();
    const targetRoot = enabled ? root : disabledRoot;
    const target = path.join(targetRoot, entry);
    if (statOf(target) !== undefined) {
      throw new Error(`cannot ${enabled ? 'enable' : 'disable'} "${entry}": the destination already exists`);
    }
    fs.mkdirSync(targetRoot, { recursive: true });
    fs.renameSync(full, target);
    return getState();
  }

  function remove(id) {
    const { full } = pathOfId(id);
    fs.rmSync(full, { recursive: true, force: true });
    return getState();
  }

  return {
    root,
    disabledRoot,
    getState,
    create,
    importPath,
    toggle,
    remove,
  };
}
