# CSA Vue 3 前端

## 015 旅伴的脚底与地形

地面旅伴使用自己轮廓上的多个接触点。查看雪地、校园、工作室、纸页和沙丘时，可以先用「特写」选第二站，再切回第一站观察高低差。普通动作和腾空的承托物都由原有场景时钟驱动。沿用原来的换景、缩放和留影操作。

脚底支点、斜率和投影见 `src/views/members/journey/footing.ts`，五种承托物见 `landing.ts`，过渡在 `escort.ts`。修改后运行 `npx vitest run src/views/members/journey` 和 `npx playwright test e2e/companion.spec.ts e2e/rides.spec.ts e2e/living-worlds.spec.ts e2e/resume-worlds.spec.ts --project=chromium --workers=1`。具体对照方法见[场景说明](../docs/scene-rendering.md)。

## 014 随行旅伴和天色

十二景各自有一种随行动物或机械旅伴。点旅伴、景物栏的插画按钮，或聚焦画面后按 B 即可切换天色。每种天色有远景与近景两个绘制层。点击章节可查看对应插画与已读标记。留影窗口可以单独选天色，隐藏旅人时也隐藏随行旅伴。

`src/views/members/journey/companion.ts` 描述绘制输入，`escort.ts` 处理随行、指针、动作和机位，`bookplate.ts` 负责阅读区插画。各分组的 `companions.ts` 接入四景。修改后运行 `npx vitest run src/views/members/journey` 与 `npx playwright test e2e/companion.spec.ts e2e/rides.spec.ts e2e/living-worlds.spec.ts e2e/resume-worlds.spec.ts --project=chromium --workers=1`。核对人物、机关和旅伴的点击区域以及阅读、取景和草稿的隔离。详见[场景说明](../docs/scene-rendering.md)。

## 013 十二种出行方式

每份场景简历默认搭乘该景的载具。点击角色或闪电键体验招式，点载具名称切换步行。特写跟随人物，切到全景可见完整地形。点巡游会依次经过四站和两处机关，手动移动即可接管，不替读者切换正文或增加已读数。取景器可单独选择骑乘、步行和无人风景。

在画面内聚焦后可用 V 换乘、C 切换特写、T 开始或停止巡游、空格或 F 使出招式。暂停及系统减少动态效果时保留换乘、静态特写、景物和章节，停用招式与巡游。

修改 `journey/transport.ts`、`carriage.ts`、`excursion.ts` 或各主题的 `rides.ts` 后，运行 `npx vitest run src/views/members/journey` 和 `npx playwright test e2e/rides.spec.ts e2e/living-worlds.spec.ts e2e/resume-worlds.spec.ts --project=chromium --workers=1`。检查车轮与地面接触、落地、近景构图、触屏和键盘接管、明信片与工作台预览。见[场景维护说明](../docs/scene-rendering.md)。

## 012 会回应的地形与取景器

每景独立配置四个章节落点、地面轮廓、两处互动景物和一个组合动画。前端逻辑位于 `src/views/members/journey/`。通过 `trail.ts` 和 `motion.ts` 更新地面与运动，`JourneyScene.vue` 展示可操作的路线图和沉浸模式，`Viewfinder.vue` 生成纯场景 PNG。

本地运行 `npx vitest run src/views/members/journey` 与 `npx playwright test e2e/living-worlds.spec.ts e2e/resume-worlds.spec.ts --project=chromium --workers=1`。新增场景或改动地形时，同步检查章节标牌、脚底、触摸、独立景物与组合画面，并验证关闭取景器和沉浸模式后的焦点与原章节。详见[维护说明](../docs/scene-rendering.md)。

## 011 成员场景简历

入口为 `/members?view=journey` 和 `/members/:slug?view=journey`。普通个人主页在原封面后也有场景入口。工作台支持本人预览、审核详情及示例阅读。场景目录位于 `src/views/members/journey/`。动效、画笔、内容映射及校验方法见[维护说明](../docs/scene-rendering.md)与[本地联调](../docs/local-dev.md)。

开发时运行 `npx vitest run src/views/members/journey` 和 `npx playwright test e2e/resume-worlds.spec.ts e2e/public-title-fonts.spec.ts --project=chromium --workers=1`。发布构建用 `npm run build:csa`。请保留 `public/brand/` 的栏目标题样式、子集字体与授权文件。

## 分层场景与交互

从仓库根目录进入此目录。Node 22.23.5 与 npm 锁文件可用于完整构建。

```sh
npm ci
npm run lint
npm test
npm run build
npm run build:csa
npm run test:e2e
```

`build:csa` 执行类型检查、为 `/csa/` 设置路由与 API 前缀、构建、检查入口资源和 34 个曲目文件。它会核对 77 份同源 WebP 的来源摘要、文件名、体积和白名单。旧版颜色网格、额外的位图或遗漏的图层会让构建失败。普通构建和子目录构建都会写入 `dist`，发布时使用最后执行的构建。运行项目根站用例需要同级的 `orbit-home`。浏览器用例默认使用隔离数据。登录及真实写入用例只在单独配置测试账号和隔离服务后运行。

`src/art/` 管理 12 位成员、工作台、公共栏目和封面。浏览器按需解码带摘要的 `public/assets/plates/` 素材。编辑器在大图暂不可用时先用同主题缩略图，轮播可使用默认封面。恢复联网会重试未完成的画面。昼夜光照由 WebGL2 增强，章节标题用 GSAP 跟随原生滚动。关闭动效或模块加载失败时保留内容和操作。详见[资源、输入与测试](../docs/scene-rendering.md)。

根站构建入口为 `npm run build:orbit -- ../orbit-release`，使用新目录。只有更新引擎时需要运行 `npm run build:three` 重新生成同级 `orbit-home/vendor` 的本地模块。[近看观测站操作与构建](../orbit-home/README.md)。

`src/views/members/scenes/` 负责直接操作，游戏渲染与事件使用相同坐标系。`src/views/members/keepsakes/` 保存第二组互动、印章和浏览器内导出。琴键支持同时按住多个数字键。算珠、旋钮和水面分别响应拨动、调频和波纹。系统减少动画或主动暂停时保留结果显示。手机上的音乐播放条在第二组互动开启时迁移到独立区域。

[绘制与维护说明](../docs/change-records/2026-12-28-drawn-scenes.md) · [手势验收](../docs/change-records/2026-12-28-gesture-qa.md) · [助手](../docs/change-records/2026-12-28-stack-guide.md)

工作台按成员任务组织 14 个栏目。可从目录回车进入唯一匹配项，直接检索资源、写简历、向 Agent 提问并查看证据。五个常用工作区采用动态背景，背景在离屏或系统要求减少动态时停止运动。逐项行为和验收见[当前交付记录](../docs/change-records/2026-12-28-drawn-scenes.md)。

27 个路由的内容和交互清单见[逐页记录](../docs/change-records/2026-11-20-page-interactions.md)。工作台专项浏览器用例在 `e2e/workspace-interactions.spec.ts`，对应手机和桌面两个视口。

Vue 基线 `codex/vue3-frontend` 和首页改版 `codex/vue3-homepage-redesign` 使用 Vue 3 + Vite + TypeScript + Vue Router + Pinia。React 版保存在 `codex/agent-rag-evaluation`（`bf1415c`）。

## 启动与验证

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Node >=22.12，推荐 Node 22 最新 LTS 补丁。默认地址 `http://127.0.0.1:3000`，API 同源，由 Vite 代理到 `http://127.0.0.1:8080`。`API_PROXY_TARGET` 只影响本地开发/预览；`VITE_API_URL` 构建期写入客户端，不得放密钥。镜像中 API 由 Nginx/Caddy 转发。

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run start
npm run test:e2e
```

`start` 是 Vite 构建预览；生产使用 Docker/Nginx。Playwright 首次需 `npx playwright install chromium`。浏览器测试默认自己启动 Vite。真实后端测试仅在提供隔离环境 `E2E_USERNAME`、`E2E_PASSWORD` 时执行；其它 fixtures 不依赖外部模型或数据库。

如果本机 npm 旧代理不可达，先核对自己的代理配置。本轮安装使用仅当前命令的 `--proxy=null --https-proxy=null` 直连，没有更改用户或全局 npm 配置。

## 昼夜外观与注册欢迎

页面按北京时间运行。06:00 至 18:59 默认浅色，其余时刻默认深色。导航栏右侧的主题按钮点击一次就切换配色，站内换页保留选择，刷新恢复自动。首页「星空设置」可预览全天或重新跟随北京时间，深浅配色都能看到太阳、夜空与固定视角的星环。

天空以三小时为主要时段，在相邻时段间逐分钟过渡。午夜 23:00 至次日 03:00，每 15 秒桌面 13 颗流星，宽度小于 600 像素的手机 7 颗。22:00–23:00 间额外流星渐亮，03:00–04:00 间渐隐，平时分别为 7 颗与 4 颗。

首页内容区和公开栏目在浅色下显示山湖晨光，在深色下显示银河，雾色随北京时间或首页预览时段变化。贡献者页的九片镜面从左至右依次亮起再熄灭。竞赛页保留五道金环和云涡。分三次飞来的流星依次为一颗、一颗、三颗。尾焰沿各自的飞行轨迹逐渐冷却，前环会遮住岩石并短暂反光。关于页从远方的星点发出信号，经主碟、馈源和两台远景天线接力，再返回银河。

资源页把舷窗外的星球和室内巡检员分开计时。点击舷窗或聚焦重播按钮后按 Enter 可再次观看撞击和重组，人物会继续沿玻璃长廊行走。没有 WebGL2 时，碎片使用同一组运动坐标和 Canvas 绘制。滚出标题区后动效暂停，系统选择「减少动态」时显示静态画面。

在本目录执行 `npm run test:e2e -- e2e/meteor-flight.spec.ts e2e/archive-breakup.spec.ts e2e/archive-walk.spec.ts e2e/dish-reception.spec.ts e2e/illustrated-scenes.spec.ts` 复核这些场景。详见[取景、分层和恢复](../docs/scene-rendering.md)。

注册接口确认成功后，四位角色用一段短动画欢迎新成员，可点「前往登录」或等待约四秒自动继续。验证码错误等失败会留在表单，用户可修正后重试。

登录和注册的四个角色会跟随指针，对账号、密码和密码可见状态作出反应。首页可以暂停星空、聚成 CSA，点按星空或在星空获得焦点时按回车或空格可触发星波。

数据星图使用现有 Vue Router 入口，活动、介绍、排名和成员来自公开 API。项目提供同源 WebP 和 Canvas 动效，系统减少动态效果设置会停止自动播放。见 [公开页说明](../docs/vue-public-auth.md)。

```powershell
npm run test:e2e -- e2e/vue-home-design.spec.ts
```

## 页面与权限

### 成员主页

`/members` 显示公开账号和协会维护的 12 份介绍，可按姓名、部门、开场白和预置兴趣查找。`/members/:slug` 使用稳定的个人地址。`/members/studio` 仍可预览和编辑自己的模板、自写页面或博客入口。

预置文案集中在 `src/views/members/collection.ts`，按名录原有的负数 ID 关联。个人账号使用数值 ID，保留本人发布的内容。插画文件位于 `src/assets/portraits`，目录使用 720 像素宽的预览图，个人页按屏幕加载 720 或 1680 像素宽的封面。王煜炜沿用原来的全屏插画与技术秘籍。

跑 `npm run test:e2e -- e2e/portrait-stories.spec.ts e2e/member-pages.spec.ts` 可检查互动、同名账号、分享入口和编辑流程。详见[成员物件操作说明](../docs/change-records/2026-12-28-gesture-qa.md)。

工作台在桌面使用角色侧栏，在窄屏使用「工作台导航」选择器。运行 `npm run test:e2e -- e2e/site-wide-layout.spec.ts` 可检查 27 个页面在三种宽度与两种主题下的布局、权限跳转和会话恢复。

| 路径 | 最低角色 |
| --- | --- |
| /、/about、/contributors、/privacy、/competitions、/members、/members/:slug | 公开 |
| /resources | 页面公开，资源内容要求会员 1 |
| /login、/register、/forgot-password、/reset-password | 公开 |
| /dashboard、/dashboard/profile、/dashboard/settings | 已登录 0 |
| /dashboard/resources、/dashboard/ai | 会员 1 |
| /dashboard/resume | 核心成员 2 |
| /dashboard/resume-reviews、/dashboard/competitions、/dashboard/vote | 部长 3 |
| /dashboard/departments、/dashboard/audit、/dashboard/contributions、/dashboard/member-export、/dashboard/carousels | 会长 4 |

AI 知识写入和评测另外要求部长 3；公开介绍写入要求会长 4。直接输入受限 URL 同样经过 `sessionGuard`，菜单隐藏不代替后端权限。

## 会话与安全

- `src/store/useAuthStore.ts` 使用内存 Pinia 状态；不读旧 Zustand 缓存做授权。
- 受保护导航先调用 `/api/sys/user/info`；401 跳登录，角色不足进入403页面，网络故障显示重试页面。
- axios 保留 `withCredentials`、CSRF token 内存缓存、统一错误封装和401处理。
- 公开介绍与比赛 HTML 经 DOMPurify 允许列表清洗，答案和文档文本使用 Vue 插值。
- 生产静态资源不含内联执行脚本；Nginx 设置 CSP、禁止嵌入和其它安全响应头。

服务 URL、参数和接口返回类型保留在 `src/services/`，业务后端无需迁移。完整模块说明见 [公开与认证](../docs/vue-public-auth.md)、[业务](../docs/vue-business.md)、[管理和AI](../docs/vue-admin-ai.md)。

## 与 React 的区别

使用 Vue SFC、ref/computed/watch/onMounted 和 Pinia；页面由 Vue Router 懒加载。采用原生控件与响应式 CSS，视觉重新组织，业务操作继续调用原接口。无 SSR/Next proxy，认证守卫在浏览器执行，数据保护仍由 Spring Security 执行。Nginx `try_files` 保证刷新深层链接可用。

教学先按 [Vue 学习指南](../docs/study-and-demo-guide.md)跑通一个请求，再选择 [Agent 四节核心课](../docs/agent-learning-plan.md)。无需同时掌握两套前端。

若 npm10 修改依赖时报内部 edgesOut 错误，可使用 npm11 生成锁文件；正常使用已提交锁文件执行 npm ci。本轮完整依赖审计无high/critical、保留12项开发工具moderate；生产依赖审计为0。详见集成记录。

## 公开活动与报名

`/competitions` 由 `PublicCompetitionsView.vue` 提供海报、时间表和往期筛选，`?event=<ID>` 打开对应详情。登录跳转沿用站内重定向，报名按钮按服务端状态呈现。工作台比赛管理仍通过 `CompetitionsView.vue`。
