window.__ModuleLoader__.load({
  id: '@bluebiubiu/dsh-skill-manager',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useMemo, useRef, useState } = React;

    const NS = 'skillManager';
    const NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

    const dict = {
      zh: {
        tab: '技能',
        title: '本地技能管理',
        subtitle: '管理用户级技能目录。新增、导入、启用、停用或删除只会改动本机技能文件，不会改动插件。',
        searchPlaceholder: '搜索名称或描述…',
        refresh: '刷新',
        refreshing: '刷新中…',
        importBtn: '导入技能',
        addBtn: '新建技能',
        loading: '正在加载技能…',
        loadError: '加载技能失败',
        retry: '重试',
        emptyTitle: '还没有本地技能',
        emptyHint: '点击“新建技能”创建一份，或点击“导入技能”导入包含 SKILL.md 的文件夹或单个 .md 文件。',
        noMatches: '没有匹配的技能。',
        enabledLabel: '已启用',
        disabledLabel: '已停用',
        rootLabel: '目录',
        enabledTag: '启用中',
        disabledTag: '已停用',
        invalidTag: '格式无效',
        folderKind: '文件夹',
        fileKind: '单文件',
        noDescription: '（无 description）',
        whenToUse: '何时使用：',
        syncHint: '启用或停用后，模型会在下一轮加载时看到变化；"/" 建议列表可能要刷新页面或新开会话才会更新。',
        deleteAction: '删除',
        deleteConfirmBefore: '删除后无法恢复。确定删除技能 ',
        deleteConfirmAfter: ' 吗？',
        deleteConfirmTitle: '确认删除技能',
        deleteConfirmBtn: '确认删除',
        cancel: '取消',
        dismiss: '关闭提示',
        createTitle: '新建技能',
        createHint: '会创建 <DSH_HOME>/skills/<name>/SKILL.md，创建后立即启用。',
        importTitle: '导入本地技能',
        nameLabel: '技能名称（kebab-case）',
        namePlaceholder: '例如 vue-project-conventions',
        descriptionLabel: '一句话描述',
        descriptionPlaceholder: '说明这个技能解决什么问题、何时使用',
        contentLabel: 'SKILL.md 指令内容（Markdown）',
        contentPlaceholder: '# 项目约定\n\n- 改动前先阅读 AGENTS.md\n- ...',
        importPathLabel: '本地文件夹或 .md 文件的绝对路径',
        importPathPlaceholder: '例如 C:\\projects\\my-skill',
        importHint: '文件夹必须包含 SKILL.md（可带 references/、scripts/ 等资源文件）；frontmatter 需要有 kebab-case 的 name 和 description。',
        createSubmit: '创建并启用',
        creating: '创建中…',
        importSubmit: '导入技能',
        importing: '导入中…',
        nameInvalid: '名称只能包含小写字母、数字和连字符，例如 vue-conventions。',
        descriptionRequired: '请填写 description。',
        contentRequired: '请填写 SKILL.md 指令内容。',
        pathRequired: '请填写绝对路径。',
        created: '已创建技能',
        imported: '已导入技能',
        enabledToast: '已启用',
        disabledToast: '已停用',
        deletedToast: '已删除',
        operationFailed: '操作失败',
        enableLabel: '启用技能',
        disableLabel: '停用技能',
        toggleLabel: '技能启用状态',
        warnings: '读取技能目录时出现问题：',
      },
      en: {
        tab: 'Skills',
        title: 'Local skill manager',
        subtitle: 'Manage the user-level skill folder. Adding, importing, enabling, disabling or deleting changes only local skill files, not plugins.',
        searchPlaceholder: 'Search name or description…',
        refresh: 'Refresh',
        refreshing: 'Refreshing…',
        importBtn: 'Import skill',
        addBtn: 'New skill',
        loading: 'Loading skills…',
        loadError: 'Could not load skills',
        retry: 'Retry',
        emptyTitle: 'No local skills yet',
        emptyHint: 'Use “New skill” to create one, or “Import skill” to import a folder containing SKILL.md or a single .md file.',
        noMatches: 'No matching skills.',
        enabledLabel: 'Enabled',
        disabledLabel: 'Disabled',
        rootLabel: 'Folder',
        enabledTag: 'Enabled',
        disabledTag: 'Disabled',
        invalidTag: 'Invalid format',
        folderKind: 'Folder',
        fileKind: 'Single file',
        noDescription: '(no description)',
        whenToUse: 'When to use: ',
        syncHint: 'The model sees enable/disable changes on its next load. The "/" suggestion list may need a page refresh or a new session.',
        deleteAction: 'Delete',
        deleteConfirmBefore: 'This cannot be undone. Delete skill ',
        deleteConfirmAfter: '?',
        deleteConfirmTitle: 'Confirm skill deletion',
        deleteConfirmBtn: 'Delete',
        cancel: 'Cancel',
        dismiss: 'Dismiss',
        createTitle: 'New skill',
        createHint: 'Creates <DSH_HOME>/skills/<name>/SKILL.md and enables it immediately.',
        importTitle: 'Import a local skill',
        nameLabel: 'Skill name (kebab-case)',
        namePlaceholder: 'for example vue-project-conventions',
        descriptionLabel: 'One-line description',
        descriptionPlaceholder: 'What this skill is for and when to use it',
        contentLabel: 'SKILL.md instructions (Markdown)',
        contentPlaceholder: '# Project conventions\n\n- Read AGENTS.md before editing\n- ...',
        importPathLabel: 'Absolute path to a local folder or .md file',
        importPathPlaceholder: 'for example C:\\projects\\my-skill',
        importHint: 'The folder must contain SKILL.md (references/ and scripts/ are copied too). Its frontmatter needs a kebab-case name and a description.',
        createSubmit: 'Create and enable',
        creating: 'Creating…',
        importSubmit: 'Import skill',
        importing: 'Importing…',
        nameInvalid: 'Use lowercase letters, digits and hyphens only, for example vue-conventions.',
        descriptionRequired: 'A description is required.',
        contentRequired: 'SKILL.md instructions are required.',
        pathRequired: 'An absolute path is required.',
        created: 'Created skill',
        imported: 'Imported skill',
        enabledToast: 'Enabled',
        disabledToast: 'Disabled',
        deletedToast: 'Deleted',
        operationFailed: 'Operation failed',
        enableLabel: 'Enable skill',
        disableLabel: 'Disable skill',
        toggleLabel: 'Skill enabled',
        warnings: 'There were problems while reading the skill folder:',
      },
    };
    dict.ja = dict.en;
    dict.es = dict.en;
    dict.fr = dict.en;
    dict.de = dict.en;
    dict.ru = dict.en;
    dict.pt = dict.en;

    const CSS = `
.dsm-page{display:flex;flex-direction:column;gap:14px;padding:0;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:20px}
.dsm-head{display:flex;flex-direction:column;gap:12px}
.dsm-heading{display:flex;flex-direction:column;gap:4px}
.dsm-title{margin:0;font-size:18px;line-height:26px;font-weight:600}
.dsm-sub{margin:0;color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:19px;max-width:760px}
.dsm-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dsm-search{flex:1 1 220px;min-width:160px}
.dsm-input{box-sizing:border-box;width:100%;height:34px;padding:0 10px;border:.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:20px;outline:none}
.dsm-input::placeholder,.dsm-textarea::placeholder{color:var(--dsw-alias-label-tertiary)}
.dsm-input:focus,.dsm-textarea:focus{border-color:var(--dsw-alias-state-business-primary)}
.dsm-btn{box-sizing:border-box;display:inline-flex;justify-content:center;align-items:center;gap:4px;height:34px;padding:0 12px;border:none;border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:20px;white-space:nowrap;cursor:pointer}
.dsm-btn:disabled{opacity:.4;cursor:not-allowed}
.dsm-btn.outline{border:.5px solid var(--dsw-alias-border-l3)}
.dsm-btn.outline:hover:not(:disabled),.dsm-btn.ghost:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
.dsm-btn.primary{background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground)}
.dsm-btn.primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}
.dsm-btn.ghost{height:28px;padding:0 8px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.dsm-btn.ghost:hover:not(:disabled){color:var(--dsw-alias-label-primary)}
.dsm-btn.danger{color:var(--dsw-alias-state-error-primary)}
.dsm-btn.danger-solid{background:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-label-primary-foreground)}
.dsm-page button:focus-visible,.dsm-page input:focus-visible,.dsm-page textarea:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px}
.dsm-summary{display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.dsm-count{display:inline-flex;align-items:center;gap:6px}
.dsm-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-business-primary)}
.dsm-dot.off{background:var(--dsw-alias-label-tertiary)}
.dsm-root{margin-left:auto;max-width:100%;color:var(--dsw-alias-label-tertiary);font-family:ui-monospace,SFMono-Regular,Consolas,"Liberation Mono",monospace;font-size:11px;line-height:16px;overflow-wrap:anywhere}
.dsm-note{margin:0;color:var(--dsw-alias-label-tertiary);font-size:11.5px;line-height:17px}
.dsm-notice{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:9px 10px;border:.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-2);font-size:12.5px;line-height:18px}
.dsm-notice.error{background:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-label-primary-foreground);border-color:transparent}
.dsm-notice.success{border-color:var(--dsw-alias-state-business-primary)}
.dsm-notice-close{flex:none;border:none;background:transparent;color:inherit;font-size:16px;line-height:18px;padding:0 2px;cursor:pointer;opacity:.7}
.dsm-notice-close:hover{opacity:1}
.dsm-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.dsm-item{border:.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);padding:12px 14px;display:flex;flex-direction:column;gap:8px}
.dsm-item.is-off{background:transparent;border-style:dashed}
.dsm-item-main{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.dsm-item-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.dsm-name-row{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
.dsm-name{font-size:14px;font-weight:600;line-height:20px;overflow-wrap:anywhere}
.dsm-tag{display:inline-flex;align-items:center;height:18px;padding:0 6px;box-sizing:border-box;border:.5px solid var(--dsw-alias-border-l3);border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:16px;white-space:nowrap}
.dsm-tag.on{color:var(--dsw-alias-state-business-primary);border-color:var(--dsw-alias-state-business-primary)}
.dsm-tag.bad{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary)}
.dsm-desc{margin:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12.5px;line-height:18px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.dsm-desc.muted{color:var(--dsw-alias-label-tertiary)}
.dsm-when{margin:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12px;line-height:17px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere}
.dsm-invalid{color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:17px;overflow-wrap:anywhere}
.dsm-meta-line{display:flex;align-items:center;flex-wrap:wrap;gap:4px 10px;color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:16px}
.dsm-mono{font-family:ui-monospace,SFMono-Regular,Consolas,"Liberation Mono",monospace;overflow-wrap:anywhere}
.dsm-actions{display:flex;align-items:center;gap:6px;flex:none;flex-wrap:wrap;justify-content:flex-end}
.dsm-switch{position:relative;display:inline-flex;align-items:center;flex:none;width:34px;height:20px;padding:0;border:none;border-radius:999px;background:var(--dsw-alias-border-l3);cursor:pointer;transition:background .15s ease}
.dsm-switch[aria-checked="true"]{background:var(--dsw-alias-state-business-primary)}
.dsm-switch:disabled{opacity:.4;cursor:not-allowed}
.dsm-switch-knob{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-switch-thumb,var(--dsw-alias-label-primary-foreground));transition:transform .15s ease}
.dsm-switch[aria-checked="true"] .dsm-switch-knob{transform:translateX(14px)}
@media (prefers-reduced-motion:reduce){.dsm-switch,.dsm-switch-knob{transition:none}}
.dsm-inline-confirm{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:8px;padding-top:8px;border-top:.5px solid var(--dsw-alias-border-l3);font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.dsm-inline-confirm-actions{display:flex;align-items:center;gap:6px;flex:none}
.dsm-editor{border:.5px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-2);padding:16px;display:flex;flex-direction:column;gap:12px}
.dsm-editor-head{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 10px}
.dsm-editor-title{margin:0;font-size:15px;line-height:22px;font-weight:600}
.dsm-editor-hint{color:var(--dsw-alias-label-tertiary);font-size:11.5px;line-height:17px;overflow-wrap:anywhere}
.dsm-form{display:flex;flex-direction:column;gap:12px}
.dsm-field{display:flex;flex-direction:column;gap:6px}
.dsm-label{font-size:12px;line-height:18px;font-weight:500;color:var(--dsw-alias-label-secondary)}
.dsm-textarea{box-sizing:border-box;width:100%;min-height:150px;padding:8px 10px;border:.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:20px;resize:vertical;outline:none}
.dsm-hint{margin:0;color:var(--dsw-alias-label-tertiary);font-size:11.5px;line-height:17px}
.dsm-form-error{padding:8px 10px;border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-label-primary-foreground);font-size:12px;line-height:18px}
.dsm-form-actions{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px}
.dsm-empty{border:.5px dashed var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-md);padding:28px 16px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
.dsm-empty-title{font-size:14px;line-height:20px;font-weight:500}
.dsm-empty-hint{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px;max-width:480px}
.dsm-state{padding:20px 0;color:var(--dsw-alias-label-secondary);font-size:13px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.dsm-state.error{color:var(--dsw-alias-state-error-primary)}
`;

    function apiUrl() {
      const logical = 'plugins/dsh-skill-manager/api';
      if (typeof document === 'undefined') return '/' + logical;
      try {
        const base = document.baseURI.endsWith('/') ? document.baseURI : document.baseURI + '/';
        const url = new URL(logical, base);
        return `${url.pathname}${url.search}`;
      } catch {
        return '/' + logical;
      }
    }

    async function readResponse(response) {
      let data;
      try {
        data = await response.json();
      } catch {
        data = undefined;
      }
      if (!response.ok || !data || data.ok === false) {
        throw new Error((data && data.error) || `skill manager API failed (HTTP ${response.status})`);
      }
      return data;
    }

    async function getState() {
      let response;
      try {
        response = await fetch(apiUrl(), {
          method: 'GET',
          credentials: 'same-origin',
          headers: { accept: 'application/json' },
        });
      } catch (error) {
        throw new Error('network error: ' + String((error && error.message) || error));
      }
      return (await readResponse(response)).state;
    }

    async function postAction(payload) {
      let response;
      try {
        response = await fetch(apiUrl(), {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch (error) {
        throw new Error('network error: ' + String((error && error.message) || error));
      }
      return (await readResponse(response)).state;
    }

    function Notice({ notice, onClose, t }) {
      if (!notice) return null;
      return h(
        'div',
        {
          className: 'dsm-notice ' + (notice.kind || 'info'),
          role: notice.kind === 'error' ? 'alert' : 'status',
        },
        h('span', null, notice.text),
        h(
          'button',
          {
            type: 'button',
            className: 'dsm-notice-close',
            'aria-label': t('dismiss'),
            title: t('dismiss'),
            onClick: onClose,
          },
          '×',
        ),
      );
    }

    function SkillRow({
      skill,
      t,
      busy,
      locked,
      confirming,
      onToggle,
      onAskDelete,
      onCancelDelete,
      onConfirmDelete,
    }) {
      const switchLabel = skill.enabled ? t('disableLabel') : t('enableLabel');
      const isBusy = busy === 'toggle:' + skill.id;
      const deleteBtnRef = useRef(null);
      const cancelRef = useRef(null);
      const wasConfirming = useRef(false);
      const deleteDescriptionId = 'dsm-delete-desc-' + skill.id.replace(/[^a-zA-Z0-9_-]/g, '-');
      useEffect(() => {
        if (confirming) {
          wasConfirming.current = true;
          if (cancelRef.current && typeof cancelRef.current.focus === 'function') {
            cancelRef.current.focus();
          }
        } else if (wasConfirming.current) {
          wasConfirming.current = false;
          if (deleteBtnRef.current && typeof deleteBtnRef.current.focus === 'function') {
            deleteBtnRef.current.focus();
          }
        }
      }, [confirming]);
      return h(
        'li',
        { className: 'dsm-item' + (skill.enabled ? '' : ' is-off') },
        h(
          'div',
          { className: 'dsm-item-main' },
          h(
            'div',
            { className: 'dsm-item-info' },
            h(
              'div',
              { className: 'dsm-name-row' },
              h('span', { className: 'dsm-name' }, skill.name),
              h(
                'span',
                { className: 'dsm-tag ' + (skill.enabled ? 'on' : '') },
                skill.enabled ? t('enabledTag') : t('disabledTag'),
              ),
              skill.valid
                ? null
                : h('span', { className: 'dsm-tag bad' }, t('invalidTag')),
            ),
            h(
              'p',
              {
                className: 'dsm-desc' + (skill.description ? '' : ' muted'),
                title: skill.description || undefined,
              },
              skill.description || t('noDescription'),
            ),
            skill.whenToUse
              ? h('p', { className: 'dsm-when', title: skill.whenToUse }, t('whenToUse') + skill.whenToUse)
              : null,
            skill.valid
              ? null
              : h('div', { className: 'dsm-invalid' }, skill.error || t('invalidTag')),
            h(
              'div',
              { className: 'dsm-meta-line' },
              h('span', { className: 'dsm-mono', title: skill.originalPath }, 'skills/' + skill.entry),
              h('span', null, skill.kind === 'directory' ? t('folderKind') : t('fileKind')),
            ),
          ),
          h(
            'div',
            { className: 'dsm-actions' },
            h(
              'button',
              {
                type: 'button',
                role: 'switch',
                className: 'dsm-switch',
                'aria-checked': skill.enabled,
                'aria-label': t('toggleLabel') + ' ' + skill.name,
                'aria-busy': isBusy || undefined,
                title: switchLabel,
                disabled: locked,
                onClick: () => onToggle(skill),
              },
              h('span', { className: 'dsm-switch-knob' }),
            ),
            h(
              'button',
              {
                type: 'button',
                ref: deleteBtnRef,
                className: 'dsm-btn ghost danger',
                disabled: locked || confirming,
                'aria-label': t('deleteAction') + ' ' + skill.name,
                onClick: () => onAskDelete(skill.id),
              },
              t('deleteAction'),
            ),
          ),
        ),
        confirming
          ? h(
              'div',
              {
                className: 'dsm-inline-confirm',
                role: 'alertdialog',
                'aria-label': t('deleteConfirmTitle') + ' ' + skill.name,
                'aria-describedby': deleteDescriptionId,
                onKeyDown: (event) => {
                  if (event.key === 'Escape') {
                    event.preventDefault();
                    onCancelDelete();
                  }
                },
              },
              h('span', { id: deleteDescriptionId }, t('deleteConfirmBefore') + skill.name + t('deleteConfirmAfter')),
              h(
                'div',
                { className: 'dsm-inline-confirm-actions' },
                h(
                  'button',
                  {
                    type: 'button',
                    ref: cancelRef,
                    className: 'dsm-btn outline',
                    disabled: locked,
                    onClick: onCancelDelete,
                  },
                  t('cancel'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'dsm-btn danger-solid',
                    disabled: locked,
                    onClick: () => onConfirmDelete(skill),
                  },
                  t('deleteConfirmBtn'),
                ),
              ),
            )
          : null,
      );
    }

    function SkillManager({ t }) {
      const [state, setState] = useState(null);
      const [loading, setLoading] = useState(true);
      const [loadError, setLoadError] = useState('');
      const [notice, setNotice] = useState(null);
      const [query, setQuery] = useState('');
      const [busy, setBusy] = useState('');
      const [editor, setEditor] = useState('');
      const [formError, setFormError] = useState('');
      const [form, setForm] = useState({ name: '', description: '', content: '' });
      const [importPathValue, setImportPathValue] = useState('');
      const [confirmId, setConfirmId] = useState('');
      const loadSeq = useRef(0);

      const load = useCallback(async () => {
        const seq = ++loadSeq.current;
        setLoading(true);
        try {
          const next = await getState();
          if (seq !== loadSeq.current) return;
          setState(next);
          setLoadError('');
          setNotice((current) => (current && current.fromLoad ? null : current));
        } catch (error) {
          if (seq !== loadSeq.current) return;
          const message = String((error && error.message) || error);
          setLoadError(message);
          setNotice({
            kind: 'error',
            text: t('loadError') + ': ' + message,
            fromLoad: true,
          });
        } finally {
          if (seq === loadSeq.current) setLoading(false);
        }
      }, [t]);

      useEffect(() => {
        load();
      }, [load]);

      const skills = state && Array.isArray(state.skills) ? state.skills : [];
      const counts = state && state.counts ? state.counts : { enabled: 0, disabled: 0 };
      const locked = loading || busy !== '';

      const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase();
        if (!needle) return skills;
        return skills.filter((skill) => {
          const haystack = [skill.name, skill.description, skill.entry, skill.whenToUse]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return haystack.includes(needle);
        });
      }, [skills, query]);

      function openEditor(mode) {
        setFormError('');
        setNotice(null);
        setEditor((current) => (current === mode ? '' : mode));
      }

      function closeEditor() {
        setEditor('');
        setFormError('');
      }

      async function toggleSkill(skill) {
        if (busy || loading) return;
        setBusy('toggle:' + skill.id);
        setNotice(null);
        setConfirmId('');
        try {
          const next = await postAction({
            action: 'toggle',
            id: skill.id,
            enabled: !skill.enabled,
          });
          setState(next);
          setNotice({
            kind: 'success',
            text: (skill.enabled ? t('disabledToast') : t('enabledToast')) + ' ' + skill.name,
          });
        } catch (error) {
          setNotice({
            kind: 'error',
            text: t('operationFailed') + ': ' + String((error && error.message) || error),
          });
        } finally {
          setBusy('');
        }
      }

      async function deleteSkill(skill) {
        if (busy || loading) return;
        setBusy('delete:' + skill.id);
        setNotice(null);
        try {
          const next = await postAction({ action: 'delete', id: skill.id });
          setState(next);
          setConfirmId('');
          setNotice({ kind: 'success', text: t('deletedToast') + ' ' + skill.name });
        } catch (error) {
          setNotice({
            kind: 'error',
            text: t('operationFailed') + ': ' + String((error && error.message) || error),
          });
        } finally {
          setBusy('');
        }
      }

      async function submitCreate(event) {
        event.preventDefault();
        if (busy || loading) return;
        setFormError('');
        const name = form.name.trim();
        const description = form.description.trim();
        if (!NAME_RE.test(name)) {
          setFormError(t('nameInvalid'));
          return;
        }
        if (!description) {
          setFormError(t('descriptionRequired'));
          return;
        }
        if (!form.content.trim()) {
          setFormError(t('contentRequired'));
          return;
        }
        setBusy('create');
        try {
          const next = await postAction({
            action: 'create',
            name,
            description,
            content: form.content,
          });
          setState(next);
          setForm({ name: '', description: '', content: '' });
          setEditor('');
          setNotice({ kind: 'success', text: t('created') + ' ' + name });
        } catch (error) {
          setFormError(String((error && error.message) || error));
        } finally {
          setBusy('');
        }
      }

      async function submitImport(event) {
        event.preventDefault();
        if (busy || loading) return;
        setFormError('');
        const sourcePath = importPathValue.trim();
        if (!sourcePath) {
          setFormError(t('pathRequired'));
          return;
        }
        setBusy('import');
        try {
          const next = await postAction({ action: 'import', path: sourcePath });
          setState(next);
          setImportPathValue('');
          setEditor('');
          setNotice({ kind: 'success', text: t('imported') });
        } catch (error) {
          setFormError(String((error && error.message) || error));
        } finally {
          setBusy('');
        }
      }

      function createEditor() {
        if (editor !== 'create') return null;
        const disabled = locked;
        const submitting = busy === 'create';
        return h(
          'section',
          { className: 'dsm-editor', 'aria-label': t('createTitle') },
          h(
            'div',
            { className: 'dsm-editor-head' },
            h('h3', { className: 'dsm-editor-title' }, t('createTitle')),
            h('span', { className: 'dsm-editor-hint' }, t('createHint')),
          ),
          h(
            'form',
            { className: 'dsm-form', onSubmit: submitCreate },
            h(
              'div',
              { className: 'dsm-field' },
              h('label', { className: 'dsm-label', htmlFor: 'dsm-create-name' }, t('nameLabel')),
              h('input', {
                id: 'dsm-create-name',
                className: 'dsm-input',
                type: 'text',
                value: form.name,
                placeholder: t('namePlaceholder'),
                autoFocus: true,
                autoComplete: 'off',
                spellCheck: false,
                disabled,
                onChange: (event) =>
                  setForm((current) => ({ ...current, name: event.target.value })),
              }),
            ),
            h(
              'div',
              { className: 'dsm-field' },
              h(
                'label',
                { className: 'dsm-label', htmlFor: 'dsm-create-description' },
                t('descriptionLabel'),
              ),
              h('input', {
                id: 'dsm-create-description',
                className: 'dsm-input',
                type: 'text',
                value: form.description,
                placeholder: t('descriptionPlaceholder'),
                autoComplete: 'off',
                disabled,
                onChange: (event) =>
                  setForm((current) => ({ ...current, description: event.target.value })),
              }),
            ),
            h(
              'div',
              { className: 'dsm-field' },
              h(
                'label',
                { className: 'dsm-label', htmlFor: 'dsm-create-content' },
                t('contentLabel'),
              ),
              h('textarea', {
                id: 'dsm-create-content',
                className: 'dsm-textarea',
                value: form.content,
                placeholder: t('contentPlaceholder'),
                rows: 10,
                spellCheck: false,
                disabled,
                onChange: (event) =>
                  setForm((current) => ({ ...current, content: event.target.value })),
              }),
            ),
            formError
              ? h('div', { className: 'dsm-form-error', role: 'alert' }, formError)
              : null,
            h(
              'div',
              { className: 'dsm-form-actions' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'dsm-btn outline',
                  disabled,
                  onClick: closeEditor,
                },
                t('cancel'),
              ),
              h(
                'button',
                { type: 'submit', className: 'dsm-btn primary', disabled },
                submitting ? t('creating') : t('createSubmit'),
              ),
            ),
          ),
        );
      }

      function importEditor() {
        if (editor !== 'import') return null;
        const disabled = locked;
        const submitting = busy === 'import';
        return h(
          'section',
          { className: 'dsm-editor', 'aria-label': t('importTitle') },
          h(
            'div',
            { className: 'dsm-editor-head' },
            h('h3', { className: 'dsm-editor-title' }, t('importTitle')),
          ),
          h(
            'form',
            { className: 'dsm-form', onSubmit: submitImport },
            h(
              'div',
              { className: 'dsm-field' },
              h(
                'label',
                { className: 'dsm-label', htmlFor: 'dsm-import-path' },
                t('importPathLabel'),
              ),
              h('input', {
                id: 'dsm-import-path',
                className: 'dsm-input',
                type: 'text',
                value: importPathValue,
                placeholder: t('importPathPlaceholder'),
                autoFocus: true,
                autoComplete: 'off',
                spellCheck: false,
                disabled,
                onChange: (event) => setImportPathValue(event.target.value),
              }),
              h('p', { className: 'dsm-hint' }, t('importHint')),
            ),
            formError
              ? h('div', { className: 'dsm-form-error', role: 'alert' }, formError)
              : null,
            h(
              'div',
              { className: 'dsm-form-actions' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'dsm-btn outline',
                  disabled,
                  onClick: closeEditor,
                },
                t('cancel'),
              ),
              h(
                'button',
                { type: 'submit', className: 'dsm-btn primary', disabled },
                submitting ? t('importing') : t('importSubmit'),
              ),
            ),
          ),
        );
      }

      const hasState = state !== null;
      return h(
        React.Fragment,
        null,
        h('style', null, CSS),
        h(
          'section',
          { className: 'dsm-page', 'aria-label': t('title'), 'aria-busy': loading || busy !== '' || undefined },
          h(
            'div',
            { className: 'dsm-head' },
            h(
              'div',
              { className: 'dsm-heading' },
              h('h2', { className: 'dsm-title' }, t('title')),
              h('p', { className: 'dsm-sub' }, t('subtitle')),
            ),
            h(
              'div',
              { className: 'dsm-toolbar' },
              h(
                'div',
                { className: 'dsm-search' },
                h('input', {
                  className: 'dsm-input',
                  type: 'search',
                  value: query,
                  placeholder: t('searchPlaceholder'),
                  'aria-label': t('searchPlaceholder'),
                  onChange: (event) => setQuery(event.target.value),
                }),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'dsm-btn outline',
                  disabled: locked,
                  onClick: load,
                },
                loading ? t('refreshing') : t('refresh'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'dsm-btn outline',
                  disabled: locked,
                  'aria-expanded': editor === 'import',
                  onClick: () => openEditor('import'),
                },
                t('importBtn'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'dsm-btn primary',
                  disabled: locked,
                  'aria-expanded': editor === 'create',
                  onClick: () => openEditor('create'),
                },
                '+ ' + t('addBtn'),
              ),
            ),
          ),
          hasState
            ? h(
                'div',
                { className: 'dsm-summary' },
                h(
                  'span',
                  { className: 'dsm-count' },
                  h('span', { className: 'dsm-dot', 'aria-hidden': true }),
                  t('enabledLabel') + ' ' + counts.enabled,
                ),
                h(
                  'span',
                  { className: 'dsm-count' },
                  h('span', { className: 'dsm-dot off', 'aria-hidden': true }),
                  t('disabledLabel') + ' ' + counts.disabled,
                ),
                h('code', { className: 'dsm-root', title: state.root }, state.root),
              )
            : null,
          hasState && state.warnings && state.warnings.length
            ? h(
                'div',
                { className: 'dsm-notice error', role: 'alert' },
                t('warnings') + ' ' + state.warnings.join(' '),
              )
            : null,
          hasState ? h(Notice, { notice, onClose: () => setNotice(null), t }) : null,
          createEditor(),
          importEditor(),
          !hasState && loading
            ? h('div', { className: 'dsm-state', role: 'status' }, t('loading'))
            : null,
          !hasState && !loading && loadError
            ? h(
                'div',
                { className: 'dsm-state error', role: 'alert' },
                h('span', null, t('loadError') + ': ' + loadError),
                h(
                  'button',
                  { type: 'button', className: 'dsm-btn outline', onClick: load },
                  t('retry'),
                ),
              )
            : null,
          hasState ? h('p', { className: 'dsm-note' }, t('syncHint')) : null,
          hasState && skills.length === 0
            ? h(
                'div',
                { className: 'dsm-empty' },
                h('div', { className: 'dsm-empty-title' }, t('emptyTitle')),
                h('div', { className: 'dsm-empty-hint' }, t('emptyHint')),
              )
            : null,
          hasState && skills.length > 0 && filtered.length === 0
            ? h('div', { className: 'dsm-empty' }, h('div', { className: 'dsm-empty-hint' }, t('noMatches')))
            : null,
          hasState && filtered.length > 0
            ? h(
                'ul',
                { className: 'dsm-list' },
                filtered.map((skill) =>
                  h(SkillRow, {
                    key: skill.id,
                    skill,
                    t,
                    busy,
                    locked,
                    confirming: confirmId === skill.id,
                    onToggle: toggleSkill,
                    onAskDelete: (id) => {
                      setNotice(null);
                      setConfirmId((current) => (current === id ? '' : id));
                    },
                    onCancelDelete: () => setConfirmId(''),
                    onConfirmDelete: deleteSkill,
                  }),
                ),
              )
            : null,
        ),
      );
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, dict), 'skill-manager: dictionaries');
        const t = ctx.locale.bind(NS);
        ctx.slots.inject('plugins.tab', () =>
          ctx.slots.register(
            {
              name: 'plugins.tab',
              id: 'skills',
              order: 5,
              label: () => t('tab'),
            },
            () => h(SkillManager, { t }),
          ),
        );
      },
    };
  },
});
