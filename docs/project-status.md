# 当前项目状态

## 015 旅伴的坡面姿态

静态版本 `20261231T214031Z-c584435d` 对应 `v2027.01.01.4`，分支 `codex/015-companion-footing` 细化五种地面旅伴。动作响应沿用原来的操作，落地时根据各自脚掌与道路确定高度和角度。腾空时根据场景显示承托物。没有新增业务数据、接口、权限、音轨或网络素材。[验证与回退](change-records/2027-01-01-companion-footing.md)。

## 014 随行旅伴与天色

已上线 `20261231T211218Z-32588e54`，发布标签 `v2027.01.01.3`，分支 `codex/014-scene-companions`。十二份场景简历都增加随行旅伴、主题天色、章节插画与全景预览。保留按主题映射的普通公开资料、博客、自写页、内部简历和示例入口。没有改变后端、认证、业务记录或音轨。参阅[集成记录](change-records/2027-01-01-guides-worlds.md)。

## 013 角色与出行方式

已上线 `20261231T200136Z-9d3a8865`，对应发布标签 `v2027.01.01.2`。本次在 `codex/013-character-rides` 分支更新成员场景，加入十二种不同的载具、随动姿势和招式。新增特写、步行切换、六站巡游和留影姿势。没有后台迁移、依赖或权限变更。详见[实现与核验](change-records/2027-01-01-rides-worlds.md)。

## 012 地形与联动

已上线 `20261231T184745Z-b2e938fb`，发布标签 `v2027.01.01.1`。分支 `codex/012-living-worlds` 为十二景加入不同的高差、物件位置及角色运动，扩充 24 处探索和 12 种组合画面。共用场景的工作台与公开主页可以使用路线图、沉浸模式和取景器。原有阅读入口、角色权限、编辑和审核数据没有变动。[交付状态与证据](change-records/2027-01-01-living-worlds.md)

## 011 场景简历

已上线 `20261231T172800Z-45dfea79`，分支 `codex/011-resume-worlds`，版本 `v2027.01.01`。12 个主题覆盖成员目录与公开主页，工作台支持本人草稿、授权审核详情和 8 份示例。保留原封面、游戏、音乐和已部署的六个栏目标题字体。场景不要求后端或数据库变更。详见[使用与维护](scene-rendering.md)及[验收、构建和回退](change-records/2027-01-01-resume-worlds.md)。

## 010 公开页取景和互动

已上线 `20261229T152901Z-61fefea8`，分支 `codex/010-sky-scenes`，版本 `v2026.12.29.2`。这次只发布计协前端。比赛、资源和关于三页扩大画幅，新增动态尾焰、星球碎片和巡检员，优化射电阵列光路及手机重放提示。原有后端、根站和求职页版本不变。[验证、限制与回退](change-records/2026-12-29-sky-scenes.md)

## 009 原版美术与实时交互

分支 `codex/009-hybrid-scenes`，发布标签 `v2026.12.29.1`。已上线 CSA 静态版本 `20261229T134504Z-bfc80ade`。本次覆盖个人轨道站和 CSA Vue，未改变后端、数据库或求职页。根站可按需加载三维观测站，计协首页增添局部光照，成员设备与原图共用坐标。版本标识、验收条件与回退点以[交付记录](change-records/2026-12-29-hybrid-scenes.md)为准。

## 2026-12-29 的视觉还原（008 历史）

分支为 `codex/008-faithful-scenes`，标签为 `v2026.12.29`。个人轨道站与 CSA 两个前端已更新，CSA 静态版本为 `20261229T085228Z-ae8bc0ff`。[分层绘制与构建](scene-rendering.md)及[独立复核记录](change-records/2026-12-29-faithful-scenes.md)说明了素材来源、实际差异、验证范围和回退。旧记录保留作历史对照。

## 2026-12-28 的前端交付

当时的交付分支为 `codex/007-drawn-scenes`，版本为 `v2026.12.28`。两个站点入口、构建方式和回退点见[交付记录](change-records/2026-12-28-drawn-scenes.md)。本轮只替换前端视觉与交互，未发布 Java、数据库或求职页。下面保留旧版的时间线。

核对日期：2026-11-08（Asia/Shanghai）。

## 分支和工作区

- 当前Vue分支：codex/vue3-frontend，工作区 D:/CSA-Project-vue。
- React保留分支：codex/agent-rag-evaluation，提交 bf1415c，工作区 D:/CSA-Project-agent。
- 两个 worktree 的 Git common dir 均为本项目 D:/CSA-Project/.git。
- GitHub：https://github.com/A1111-w/csa-official-platform 。
- 原 D:/CSA-Project main 的用户修改保持原样。
- 两个版本均已按用户要求上传GitHub：React保留提交 bf1415c，Vue迁移提交 e4cc74a；已核对远程分支提交。最终验证及交付事实见集成记录。

## 当前实现

2026-11-20 完成 Vue 3 的 27 个页面的内容与交互更新，包括公开目录、学习练习、账号恢复与角色工作台。[逐页范围与验证](change-records/2026-11-20-page-interactions.md)

前端为 Vue3.5.45 / Vue Router4.6.4 / Pinia3.0.4 / Vite8.3.6 / TypeScript，后端为 Spring Boot3.5.14 / Java17。保留公开官网、认证、安全、全部工作台和Agent实验室业务契约。Flyway V1–V8，不新增数据库迁移。

2026-11-18 的首页改版基于 Vue 3 分支开发，可在 `codex/vue3-homepage-redesign` 查看。变更范围和当次前端验证见 [首页改版记录](change-records/2026-11-18-vue3-homepage.md)。

2026-11-19 在同一分支重排宽屏首页，更新导航、银河星环和折叠设置，并为五个公开栏目加入不同的星图动效。[宽屏重排记录](change-records/2026-11-19-vue-observatory.md)

同日完成公开、账号、工作台和异常页面的全站改造与 162 组布局检查。[全站改版记录](change-records/2026-11-19-sitewide.md)

Vue 分支随后接入九幅同源 ImageGen 背景，用于首页昼夜过渡、公开栏目与工作台等页面。[背景图改版记录](change-records/2026-11-19-sky-art.md)

迁移内容和API角色清单见 [前端说明](../csa-official-frontend/README.md)、[Vue迁移](vue-migration.md)。默认离线Agent提供真实检索和规则评测，在线模型需单独配置和验收。

## 验证事实

本轮Vue测试、类型检查、lint/build、浏览器fixtures和文档检查的实际结果统一记录于 [20261108-vue-integration](change-records/2026-11-08-vue-integration.md)。

React之前的后端全量回归、AI30项、前端28项及Webpack构建是历史证据，详见 [20261031-agent-integration](change-records/2026-10-31-agent-integration.md)，不能冒充Vue运行结果。当时React浏览器验收因自动审批拒绝启动服务而未执行。

生产服务、真实模型质量、数据库容器迁移验收需独立环境。本轮GitHub推送不等于部署。

## 开发入口

先读AGENTS.md、开发约束、章程和CHANGELOG；按 specs/003-vue3-frontend 的验收任务继续。教学从 [Vue学习指南](study-and-demo-guide.md) 开始；React历史长讲义保留为参考，不混用前端路径。
