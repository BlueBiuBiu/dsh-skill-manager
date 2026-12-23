# 技能管理 · DSH Skill Manager

在 DSH Web 的 **Plugins** 页面增加一个 **Skills（技能）** 标签页，用来管理用户级本地 Agent Skills。

## 安装

npm 包名：**`@bluebiubiu/dsh-skill-manager`**

- Plugin Manager（Desktop 推荐）：`install_bundle` target `@bluebiubiu/dsh-skill-manager@0.1.0`
- DSH CLI（web 等非 desktop profile）：

  ```powershell
  dsh plugin --profile <profile> add @bluebiubiu/dsh-skill-manager@0.1.0
  ```

- 仓库：https://github.com/BlueBiuBiu/dsh-skill-manager

如果装过旧本地名 `@local/dsh-skill-manager`，先禁用/移除旧 bundle 再装 npm 版。

## 能做什么

- 浏览 `~/.dsh/skills` 里的技能，显示名称、description、路径和有效状态。
- **新建技能**：填写名称、description 和 Markdown 指令内容，生成 `<DSH_HOME>/skills/<name>/SKILL.md`。
- **导入本地技能**：填写包含 `SKILL.md` 的文件夹绝对路径，或单个 `.md` 文件路径；文件夹中的 `references/`、`scripts/` 等资源会一起复制，`.git` 和 `node_modules` 会跳过。
- **启用 / 停用**：把整个技能文件夹在 `skills` 和 `skill-manager/disabled` 之间移动；不改写第三方的 `SKILL.md`。
- **删除**：永久删除技能文件夹或单文件。
- 搜索名称、description 和路径；删除前有行内确认。

## 使用

1. 在左侧打开 **Plugins**。
2. 打开 **Skills** 标签。
3. 用 **新建技能**、**导入目录** 或每条技能上的开关和 **删除** 操作。

管理目录是 DSH 用户级技能根：

```
<DSH_HOME>/skills
```

停用的技能保存在：

```
<DSH_HOME>/skill-manager/disabled
```

这保证它们不会出现在用户的技能目录里，同时以后可以重新启用。

## 注意

- 只管理 `~/.dsh/skills` 中的用户级技能。项目级 `.dsh/skills`、`.agents/skills` 以及插件/预设内置的 runtime 技能不在管理范围。
- 技能文件的变更会让模型在下一轮加载时看到新目录；Web 输入框的 `/` 技能建议使用与会话缓存相关，可能需要刷新页面或新开会话后才会更新。
- skill 只是按需加载的指令文档，不是插件；本页不会安装、删除或启停 DSH 插件。
- 删除不可恢复；停用是安全、可逆的操作。
- 管理器对 frontmatter 的校验是轻量检查，用于提示常见问题；最终是否被 DSH 加载以 DSH 的 skill provider 日志为准。
- 运行环境：DSH Desktop `0.3.0-rc.3` 已验证；`engines.dsh` 要求 `^0.3.0-rc.3`。

## 开发

Host 侧是零依赖 ESM：`index.js` 注册同源 JSON API `/plugins/dsh-skill-manager/api`，`store.js` 负责文件系统操作。Client 侧 `client.js` 是 Web 模块，向 `plugins.tab` 注册标签。

```powershell
node test/skill-store.test.mjs
```
