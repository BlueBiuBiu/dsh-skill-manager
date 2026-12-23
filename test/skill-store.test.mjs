import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { createSkillStore, parseSkillDocument } from '../store.js';
import { createApiHandler } from '../index.js';

function tempHome(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skill-manager-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('parses quoted and block-scalar frontmatter descriptions', () => {
  const parsed = parseSkillDocument('---\nname: demo-skill\ndescription: "Use: when <testing>"\n---\n\n# Body\n');
  assert.equal(parsed.hasFrontmatter, true);
  assert.equal(parsed.data.name, 'demo-skill');
  assert.equal(parsed.data.description, 'Use: when <testing>');
  assert.match(parsed.body, /# Body/);

  const block = parseSkillDocument('---\nname: demo-skill\ndescription: >\n  A folded\n  description\n---\nBody');
  assert.equal(block.data.description, 'A folded description');
});

test('creates, lists, disables, re-enables and deletes a skill', (t) => {
  const home = tempHome(t);
  const store = createSkillStore({ dshHome: home });
  assert.equal(store.getState().skills.length, 0);

  let state = store.create({
    name: 'demo-rule',
    description: 'Demo description',
    content: '# Demo\n\nFollow this rule.',
  });
  assert.equal(state.skills.length, 1);
  assert.equal(state.skills[0].name, 'demo-rule');
  assert.equal(state.skills[0].enabled, true);
  assert.equal(state.skills[0].valid, true);

  const id = state.skills[0].id;
  assert.equal(fs.existsSync(path.join(home, 'skills', 'demo-rule', 'SKILL.md')), true);

  state = store.toggle(id, false);
  assert.equal(state.skills.length, 1);
  assert.equal(state.skills[0].enabled, false);
  assert.equal(fs.existsSync(path.join(home, 'skills', 'demo-rule')), false);
  assert.equal(fs.existsSync(path.join(home, 'skill-manager', 'disabled', 'demo-rule', 'SKILL.md')), true);
  assert.equal(state.skills[0].id, 'disabled:demo-rule');

  state = store.toggle('disabled:demo-rule', true);
  assert.equal(state.skills[0].enabled, true);
  assert.equal(fs.existsSync(path.join(home, 'skills', 'demo-rule', 'SKILL.md')), true);

  assert.throws(
    () => store.create({ name: 'demo-rule', description: 'x', content: 'y' }),
    /already exists|already exist/,
  );

  state = store.remove('active:demo-rule');
  assert.equal(state.skills.length, 0);
  assert.equal(fs.existsSync(path.join(home, 'skills', 'demo-rule')), false);
});

test('imports a local skill folder with references and skips .git', (t) => {
  const home = tempHome(t);
  const source = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skill-import-'));
  t.after(() => fs.rmSync(source, { recursive: true, force: true }));
  fs.mkdirSync(path.join(source, 'references'));
  fs.mkdirSync(path.join(source, '.git'));
  fs.writeFileSync(
    path.join(source, 'SKILL.md'),
    "---\nname: imported-demo\ndescription: 'Imported: yes'\n---\n\n# Imported\n",
  );
  fs.writeFileSync(path.join(source, 'references', 'notes.md'), 'notes\n');
  fs.writeFileSync(path.join(source, '.git', 'config'), 'ignored\n');

  const store = createSkillStore({ dshHome: home });
  const state = store.importPath(source);
  assert.equal(state.skills.length, 1);
  assert.equal(state.skills[0].name, 'imported-demo');
  assert.equal(state.skills[0].description, 'Imported: yes');
  assert.equal(fs.existsSync(path.join(home, 'skills', 'imported-demo', 'references', 'notes.md')), true);
  assert.equal(fs.existsSync(path.join(home, 'skills', 'imported-demo', '.git')), false);
  assert.throws(() => store.importPath(source), /already exists/);
});

test('lists malformed skills and still allows removing them', (t) => {
  const home = tempHome(t);
  const folder = path.join(home, 'skills', 'broken-one');
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'SKILL.md'), '---\nname: Bad_Name\ndescription: nope\n---\n');
  const store = createSkillStore({ dshHome: home });
  const state = store.getState();
  assert.equal(state.skills.length, 1);
  assert.equal(state.skills[0].valid, false);
  assert.match(state.skills[0].error, /name must be kebab-case/);
  assert.equal(store.remove(state.skills[0].id).skills.length, 0);
});

test('validates invocation booleans and refuses an ancestor of the managed root as import source', (t) => {
  const base = tempHome(t);
  const home = path.join(base, 'dsh-home');
  const folder = path.join(home, 'skills', 'boolean-check');
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(
    path.join(folder, 'SKILL.md'),
    '---\nname: boolean-check\ndescription: nope\ndisable-model-invocation: maybe\n---\n',
  );
  const store = createSkillStore({ dshHome: home });
  let state = store.getState();
  assert.equal(state.skills[0].valid, false);
  assert.match(state.skills[0].error, /disable-model-invocation must be boolean/);

  fs.writeFileSync(
    path.join(folder, 'SKILL.md'),
    '---\nname: boolean-check\ndescription: yes\ndisable-model-invocation: true\nuser-invocable: yes\n---\n',
  );
  state = store.getState();
  assert.equal(state.skills[0].valid, true);
  assert.deepEqual(state.skills[0].invocation, { modelInvocable: false, userInvocable: true });

  const ancestorSource = path.join(base, 'ancestor-skill');
  fs.mkdirSync(ancestorSource, { recursive: true });
  fs.writeFileSync(path.join(ancestorSource, 'SKILL.md'), '---\nname: ancestor-skill\ndescription: nope\n---\n');
  const ancestorStore = createSkillStore({ dshHome: path.join(ancestorSource, 'nested-home') });
  assert.throws(() => ancestorStore.importPath(ancestorSource), /must not contain the managed skill folders/);
});

async function withServer(handler) {
  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    url: `http://127.0.0.1:${port}/plugins/dsh-skill-manager/api`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

test('API lists, creates, toggles and deletes through JSON', async (t) => {
  const home = tempHome(t);
  const store = createSkillStore({ dshHome: home });
  const server = await withServer(createApiHandler(store));
  t.after(() => server.close());

  let response = await fetch(server.url);
  let data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.ok, true);
  assert.equal(data.state.skills.length, 0);

  response = await fetch(server.url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      action: 'create',
      name: 'api-demo',
      description: 'API test skill',
      content: 'Body text',
    }),
  });
  data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.ok, true);
  assert.equal(data.state.skills[0].name, 'api-demo');

  response = await fetch(server.url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ action: 'toggle', id: 'active:api-demo', enabled: false }),
  });
  data = await response.json();
  assert.equal(data.state.skills[0].enabled, false);

  response = await fetch(server.url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ action: 'delete', id: 'disabled:api-demo' }),
  });
  data = await response.json();
  assert.equal(data.state.skills.length, 0);

  response = await fetch(server.url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ action: 'nope' }),
  });
  data = await response.json();
  assert.equal(response.status, 400);
  assert.equal(data.ok, false);
  assert.match(data.error, /unknown action/);
});
