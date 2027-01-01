# Releases

## Unreleased

- Market 1.89.4-fork.1 protects saved preferences and presets when files cannot be read. Retrying a restore keeps plugins installed since the backup. If an update loses its reply, the batch waits for the host to finish before continuing. The market uses the running version of bundled plugins, labels dsh-free-search extensions, and restores spacing inside install cards.
- 1.89.4-fork.1 在文件无法读取时保留已有偏好和预设。恢复备份时，重试会保留备份后安装的插件。批量更新遇到响应丢失时，会等宿主处理完再继续。市场按宿主实际加载的版本显示内置插件，标明 dsh-free-search 扩展，并恢复安装卡片的内边距。

- Market 1.89.3-fork.1 treats the SDK preset, minimal SDK and CUA MCP templates as built-in bundles when listing installed plugins and checking load order. It updates the HuaLongAI artwork for light and dark themes. No settings changes are required.
- 1.89.3-fork.1 将 SDK 预设、精简 SDK 和 CUA MCP 模板识别为内置组件。已安装插件列表和加载顺序检查使用相同规则。更新了华龙算力的浅色与深色图标，无需修改设置。

- Market 1.89.2-fork.1 restores saved plugin switches and checks load order in the preview. Batch updates pause if another plugin is missing. GitHub update notes follow the target commit while the list shows its version. Favorites distinguish local compatibility from the catalog version. Wide dialogs use their intended width.
- 1.89.2-fork.1 恢复预设中保存的插件开关，在预览时检查加载顺序。其他插件缺失时，批量更新会暂停。GitHub 更新显示目标版本，更新说明按目标提交获取。收藏页分别显示本地兼容性和目录版本，宽弹窗恢复预期宽度。

- Market 1.89.1-fork.2 adds DSH Settings 0.4.1-alpha.1, Cordis 4.3.1-alpha.1 and Schemastery 3.21.1-alpha.1 to the existing peer ranges.
- 1.89.1-fork.2 保留原有依赖范围，新增 DSH Settings 0.4.1-alpha.1、Cordis 4.3.1-alpha.1 和 Schemastery 3.21.1-alpha.1。

- Market 1.89.1-fork.1 supports DSH 0.4.0-rc.1, checks for other missing plugins before updating, and suggests checking DNS when multiple catalog hosts fail to resolve.
- 1.89.1-fork.1 支持 DSH 0.4.0-rc.1，更新前会检查其他插件是否缺失。多个目录地址无法解析时，会提示检查 DNS。

- Market 1.89.0-fork.1 restores preset saving, reads npm catalogs from registries with a path prefix, and synchronizes installed group membership and uninstall logs after live reload.
- 1.89.0-fork.1 恢复保存预设的入口，支持从带路径前缀的 npm 镜像读取目录，并在热重载后同步分组成员和卸载日志。

- Market 1.89.0-beta.1-fork.2 lets other plugins open a catalog entry in Market and uses the same navigation for `/find-plugin` cards.
- 1.89.0-beta.1-fork.2 允许其他插件打开市场的目录条目，`/find-plugin` 卡片也使用同一个跳转入口。

- Market 1.88.11-fork.1 keeps Tasks readable with transparent themes, clarifies when a cancelled desktop operation is still cleaning up, and updates the HuaLongAI artwork.
- 1.88.11-fork.1 提高透明主题下任务浮窗的可读性，提示桌面端已取消的操作仍在收尾，并更新 HuaLongAI 标识。

- Market 1.88.10-fork.1 keeps the Tasks popover above catalog cards and recognizes an existing GitHub plugin when pnpm rewrites its install source.
- 1.88.10-fork.1 让任务浮窗显示在插件卡片上方，并识别 pnpm 改写安装来源后的现有 GitHub 插件。

- Market 1.88.8-fork.1 loads more cards as you scroll without moving earlier cards. The image viewer preloads adjacent screenshots and lets you retry a failed download. Animations respect reduced motion.
- 1.88.8-fork.1 滚动时会自动加载更多卡片，已有卡片保持原位。查看截图时会预加载相邻图片，加载失败后可以重试。动效遵循系统的减少动态效果设置。

- Market 1.88.7-fork.2 creates, renames, moves, and deletes groups locally, even when the catalog is unavailable. Membership changes and group switches still check theme restrictions.
- 1.88.7-fork.2 在本地创建、重命名、移动和删除分组，目录不可用时也能操作。调整成员和批量开关插件时仍会检查主题互斥规则。

- Market 1.88.7-fork.1 lets you check installed plugins against a DSH version before upgrading. It shows which plugins need updates and when held releases become available. The market reuses unchanged notification data and ignores configuration lookups in comments.
- 1.88.7-fork.1 支持在升级前选择目标 DSH 版本，查看哪些插件需要更新、哪些版本还需等待。市场会复用未变化的通知数据，检查插件时也会跳过注释里的配置查询。

- Market 1.88.6-fork.1 adds Russian UI, optional version or npm-tag installs, reorderable installed groups, complete release-note links, and retry-safe Windows profile writes. It also keeps the market usable with mode-only theme bridges.
- 1.88.6-fork.1 增加俄语界面、可选版本或 npm 标签安装、已安装分组排序、完整更新说明链接，并为 Windows 配置写入增加重试。市场也能在只提供模式的主题桥接中继续使用。

- Market 1.88.3-fork.3 keeps the original Git source when repairing interrupted updates. Select a category on a plugin card to filter the catalog.
- 1.88.3-fork.3 修复中断的更新时保留原 Git 来源。点击插件卡片上的分类即可筛选目录。

- Market 1.88.3-fork.2 identifies built-in desktop plugins by exact name and local source.
- 1.88.3-fork.2 仅按完整名称和本机来源识别桌面内置插件，保留名称相似的社区插件。

- The 1.88.3-fork.1 update checks host requirements for installed versions, respects hidden plugins in AI search, and preserves local build permissions when restoring backups.
- 1.88.3-fork.1 按已安装版本检查宿主要求，AI 搜索遵循插件隐藏设置，恢复备份时保留本机的构建权限。

- Adopt upstream Market 1.88.2 and admit DSH 0.3.0-rc.2 on Windows source Web.
- Try the configured catalog before the regional fallback when a catalog URL is set by the environment or organization policy.

- Enable the marketplace on DSH 0.2.3-alpha.3 source Web.
- 支持在 DSH 0.2.3-alpha.3 源码 Web 中启用皮肤市场。
