# Vue 版部署说明

## 015 旅伴位置调整

只有 Vue 代码和随构建输出的分包变化，不需要迁移或添加系统配置。整体验证 `/csa/` 静态包。抽查五只地面旅伴的站位、特写和天色选择，再检查其他七个场景与目录入口。回退时匹配 `v2027.01.01.3` 的源码与构建文件，恢复整套静态目录。无需重启 API。

## 014 旅伴和目录

仍只构建 `csa-official-frontend` 的 `/csa/` 静态站点。保留三组场景动态分包、所有原有音轨与字体。入口和静态包校验后打开 `/csa/members?view=journey&sky=glow`，选至少一张位于首屏以外的卡片，再确认目标成员的旅伴及天气出现。完整验证覆盖所有 12 位策划成员、两种天色和取景器。另在本地隔离环境做工作台与审核检查。

回退时恢复完整的 `v2027.01.01.2` 源码、静态站和构建目录。无需变更后端、数据库、反向代理、会话或用户状态。

## 013 角色载具静态资源

只切换挂载在 `/csa/` 的前端。保持音轨、栏目字体、原有景图、API 和会话配置。对照源文件清单和完整包，验证入口、延迟加载的三组场景及其静态文件。按[演示步骤](study-and-demo-guide.md)核验特写、换乘、招式、巡游和取景器。再从工作台测试环境核对草稿与审核入口。线上回退时恢复整套 `v2027.01.01.1` 前端及匹配的源码和构建目录，不要混用新旧文件，无需回退数据库。

## 012 场景与取景器

仍然只发布挂载到 `/csa/` 的 Vue 静态包，原有代理、会话和后端接口保持不变。核对 `members?view=journey` 和任一成员的场景深链，检查两处景物、重现、沉浸与关闭，确认手机不横向溢出、取景器生成本地 PNG。部署无需添加图片接口、存储桶或上传权限。完整的静态版本和回退点见 [012 记录](change-records/2027-01-01-living-worlds.md)。

## 011 场景简历静态资源

本次只更新 CSA 的 Vue 构建。保留现网的 `brand/column-type.css` 和 `brand/noto-serif-sc-columns-700.woff2`。核对六个公开栏目标题、三个场景模块、34 条已有音轨与分层画面清单。新包中的成员简历和目录缩略画由浏览器绘制。无需迁移、修改生产数据、切换根站或重启 API。

静态服务器继续为 `/csa/members/:slug?view=journey` 返回 Vue 入口。分包使用本次构建产出的哈希文件名，按需重试时请求可带 `retry` 参数。应保留旧版资源以兼容尚未刷新的浏览器。验证时打开[目录](http://103.236.84.90:18080/csa/members?view=journey)并从每组至少选一位。静态包哈希、上线状态和原版本回退点以 [011 交付记录](change-records/2027-01-01-resume-worlds.md)为准。

## 010 CSA 单站静态发布

[本次发布](https://github.com/A1111-w/csa-official-platform/releases/tag/v2026.12.29.2)仅包含 CSA 前端压缩包和校验文件。使用 `csa-official-frontend` 的锁定依赖运行 `npm run build:csa`。遵循下方原有子路径、静态缓存、SPA 回退与 API 代理配置。个人轨道站沿用 009。切换后核对三个公开页的画幅、重播及减少动效。见[版本与验证](change-records/2026-12-29-sky-scenes.md)。

## 009 根站与计协的两个前端

[009 发布页](https://github.com/A1111-w/csa-official-platform/releases/tag/v2026.12.29.1)分别提供根站压缩包、含 `web/` 目录的 CSA 包和 SHA-256 清单。重新构建时在 `csa-official-frontend` 使用锁定依赖，运行 `npm run build:csa` 与 `npm run build:orbit -- ../orbit-release`。根站发布目录须为新目录。只有更新引擎时才运行 `npm run build:three` 并复核同级 `orbit-home/vendor`。

1. 记录当前两个入口、CSA 版本、后端摘要和求职入口。校验新包摘要，备份旧入口、构建源文件与静态输出。
2. 根站先安装 `assets/orbit-station/` 的版本化资源。保留原有播放器路径、项目代理、求职站及助手接口。CSA 发布包挂在 `/csa/`，保留 API、上传代理与深层链接回退，保持可回退的上一版。新构建的图像位于 `/csa/assets/plates/`。
3. 静态模块需返回 JavaScript MIME 类型，WebP 以 `image/webp` 交付。脚本和图像缺失时不得用 SPA 入口冒充成功的静态响应。确认两个入口及异步依赖可读后检查三维操作、昼夜、成员输入与音乐。无需发布或重启 Java。
4. 回退时成套恢复对应入口与所引用的资源，复核版本、摘要和健康状态。暂时保留新旧两套不可变资源，便于已打开的页面完成后续请求。旧版网格相关规则只适用于 008。

[运行与验收](scene-rendering.md) · [009 交付记录](change-records/2026-12-29-hybrid-scenes.md)

## 008 资源发布（历史）

[发布页](https://github.com/A1111-w/csa-official-platform/releases/tag/v2026.12.29)提供根站静态文件和含 `web/` 的 CSA 包。服务器须给 `/csa/material/*.json`、`/csa/assets/*` 及根站的版本化资源返回真实内容。先放置材质和脚本再切换 HTML，保留上一版供已打开的页面继续请求。基础层与细节层共用一份分段响应，请勿在 CDN 对 JSON 重新序列化或删除换行。仅发布前端，无需重启 API。核对方法见[维护说明](scene-rendering.md)。

## 007 静态前端版本（历史）

根站与 CSA 独立发布。将 `orbit-home` 作为根站静态内容，保留原有 `/api/guide`、求职、项目、工具反向代理。CSA 工程运行 `npm ci` 和 `npm run build:csa` 后把 `dist` 的内容放在 `/csa/`，将 SPA 深层链接回退到该目录的 index.html，保留 `/csa/api/` 与上传文件代理。旧站内封面地址作为数据读取，不再依赖位图响应。先发布静态资源再切入口，验证后保留可回退的前一版。不要把增量源码和生成目录混在一起，不需要导入数据或重启 API。

发布包的目录约定见[验收记录](change-records/2026-12-28-drawn-scenes.md)。根站 ZIP 从根目录解开，包含入口及版本化文件。CSA ZIP 只有 `web/`，更新该目录内的静态文件时请保留 API 转发规则。不要用根站包覆盖其他项目目录。

两个站点都依赖宿主提供的业务服务。独立部署全部功能需要与当前前端相匹配的服务端版本。例如成员分页依赖 `GET /api/public/member-pages`，赛事依赖 `GET /api/public/competitions/program` 和 `GET /api/public/competitions/availability`。挂载在 `/csa/` 时按该前缀访问。三项在本次部署环境返回成功。当前分支保留的早期 Java 工程不含全部接口，具体部署请使用已配套的服务。测试账号和测试数据不得用于生产。

本分支前端为 Vue 3 + Vite SPA，后端与数据库沿用原方案。React/Next.js 部署资料在 `codex/agent-rag-evaluation` 分支；不要把 next start 或 .next 产物用于本分支。

## 服务与构建

| 服务 | 实现 | 端口 / 状态 |
| --- | --- | --- |
| mysql | MySQL 8，Flyway V1–V8 | 3306，生产仅data网络 |
| redis | Redis 7 | 6379，生产仅data网络 |
| backend | Spring Boot / Java17 | 8080 |
| frontend | Vite build → Nginx 静态 dist | 3000 |
| caddy（生产） | HTTPS入口、同源反向代理 | 80/443 |

前端 Dockerfile 用 Node22构建，最终使用 unprivileged Nginx。生产不需要 Node运行时、React、Next服务或 npm。`nginx.conf` 设置 history fallback、静态文件服务、CSP与安全头。

## 本地容器

```powershell
docker compose config
docker compose up --build
```

默认不导入演示数据；只在隔离开发环境按现有 seed 文档启用 DEMO_SEED_ENABLED 并设置临时口令。不能通过重置卷解决应用升级问题。MySQL/Redis健康后启动后端，再提供前端页面。

浏览器访问 http://localhost:3000。开发容器的 Nginx 将 /api 和 /files 转发到 backend:8080；本地 Vite开发服务则使用 API_PROXY_TARGET。

## 生产

使用 `compose.production.yml` 与 `.env.production.example`，按 [生产就绪资料](production-readiness/runbook.md) 准备隔离staging、密钥、邮件、数据库、备份和恢复验证。Compose对缺少的生产变量会快速失败。

Caddy按以下路径路由：

```text
/api/*、/files/* → backend:8080
其它路径        → frontend:3000 → index.html / assets
```

生产 TLS、HSTS 由 Caddy提供；静态 Nginx提供 CSP、frame-ancestors none、X-Frame-Options DENY等。Spring Security仍负责 API授权、HttpOnly Cookie、CSRF、实时账号和文件访问，不依赖浏览器路由保护数据。

AI评测最多多次执行，Nginx开发同源API代理的读取超时为620秒，与前端600秒评测请求上限匹配；单次Agent后端仍有自己的调用预算。

## 构建期变量

`VITE_API_URL=/` 是默认和推荐容器配置，构建时内联进浏览器bundle。运行期改变同名变量不会改变已生成页面。镜像构建参数：

```powershell
docker build --build-arg VITE_API_URL=/ -t csa-frontend:vue ./csa-official-frontend
```

默认 CSP connect-src 只允许同源。若另行设计跨域部署，必须同时调整构建API地址、Nginx/Caddy CSP和后端CORS；不能只填外部地址就认为部署完成。不要把AI key、数据库密码等放进任何VITE_变量。

`API_PROXY_TARGET` 只被Vite开发/预览使用，不是生产Nginx配置；生产由Compose服务名和Caddy路由决定。

## 验收与回退

1. 构建与单元测试通过后，先在staging检查公开页、登录、角色隔离、Cookie/CSRF。
2. 直接访问并刷新 /dashboard/ai、/privacy，验证history fallback。
3. 验证资源上传/访问、简历审核、轮播保存与公开回读、AI评测。
4. 验证健康探针、日志、备份恢复与生产CSP；不要以本地fixture替代真实集成。
5. 回退时切换已保留的React前端镜像/分支；保留已应用V7/V8和业务数据，不删卷或重写migration。

本轮未执行生产部署。Docker镜像和真实环境验证是否执行，以 [Vue集成记录](change-records/2026-11-08-vue-integration.md) 为准。
