# 20261228-stack-guide | 恢复全站小栈助手

2026-12-28（北京时间），Codex（stack_guide）。[007 绘制场景](../../specs/007-drawn-scenes/spec.md) 的 US3 与 US4，对应 [T004 和 T005](../../specs/007-drawn-scenes/tasks.md)。前端恢复与隔离浏览器验证已完成，发布状态以主任务的交付记录为准。

## 使用方式

- 点击「问问小栈」打开对话。拖动像素猫可以换位置，也可在入口获得焦点后按 Alt 加方向键，每次移动 32 像素。Alt 加 Home 恢复自动停靠。减号将小栈收成迷你按钮，加号恢复，收起后仍能提问。
- 自动停靠会避开正文、标题、表单和成员互动。空间不足时小栈会暂时缩成圆形头像或靠边的小标签，点击仍可打开对话。有足够空间后恢复原尺寸。手动拖动后优先采用你选的位置。
- 对话支持 Enter 发送、Escape 关闭。触屏首次打开先展示问题选项，点输入框后再输入。关闭后如果收到回复，入口会显示「有新回复」。
- 工作台概览和部分编辑页通过自己的按钮打开同一对话。手机上的完整 Agent 实验室、工作台导览和若干成员互动会让浮动入口暂时让位。系统选择减少动态效果或暂停首页星空时，小栈同步暂停动画。
- 访客和已登录的 0 级账号使用站内导览，能查比赛组队、学习资源、个人主页和加入协会等入口。会员及以上通过现有 `aiService.run` 查询协会知识库。请求失败或答案为空时展示站内导览和「重新提问」按钮。
- 每次提问只发送本次问题。面板在当前标签页的内存中保留最近十二轮和未发草稿，换页时关闭面板。刷新页面、退出登录或账号、角色变化会清空这份记录，迟到的回答不会出现在新会话。服务端已有的运行记录规则不变。

## 维护说明

发布版本 `20261227T122752Z-b7dcc1bc` 的入口包含全站小栈，归档 Vue 源码仅保留首页问答卡片。本次按该发布包还原 Vue 模板、SVG 和交互，不依赖历史构建产物。

- `csa-official-frontend/src/App.vue` 只挂载一个 `HomeAskAi.vue`。从 `src/views/public/HomeView.vue` 移除旧卡片和对应栅格占位。
- `src/views/public/HomeAskAi.vue` 从 Pinia 获取会话，保留 `.stack-guide button[aria-controls="stack-chat"]` 和 `#home-ask-question`，供工作台与编辑器的 `useDeskChat` 复用。回答内容按文本渲染，导航目标固定在前端导览列表中。
- `src/views/public/stack/` 中的 `StackCat.vue` 和 `guide.css` 负责像素猫与面板。`guides.ts` 提供站内导览。`layout.ts` 与 `useStackLayout.ts` 处理屏幕边界、键盘、拖动和浮层避让。保留 7 像素的拖动阈值，触屏对静止单指松手单独处理，避免拖动后的首次点击被浏览器忽略。
- 复核发现窄屏滚动后小栈可能盖住「协会动态」、协会介绍正文、「完成标志」或注册方式下拉箭头。现用 `Range.getClientRects()` 读取边缘文字的实际行框，与可见控件、画面、印章和小图预览一起计算可停靠的空位。连续滚动时等待 64 毫秒停顿再测量，位置不变时不更新坐标。空间紧张时依次尝试 46×46 的头像和 28×46 的边缘标签。
- `src/views/public/stack/layout.test.ts` 与 `e2e/stack-guide.spec.ts` 覆盖布局和对话。`e2e/agent-lab.spec.ts` 使用真实小栈入口检查手机遮挡，不再向页面插入测试按钮。
- 请求继续经过现有 Axios、Cookie 与 CSRF 处理，由后端执行权限检查。无接口、依赖、配置或数据库变更。

## 本地验证

在 `csa-official-frontend/` 执行以下检查。浏览器分别使用根路径及 `/csa/` 的独立输出目录和本地预览服务，所有 API 由测试替身响应。

- `node node_modules/eslint/bin/eslint.js` 定向检查上述 Vue、TS 文件与测试通过。全量 `npm run typecheck` 初次发现其他场景的 Playwright 配置错误，修正后重新执行通过。
- `node node_modules/vitest/vitest.mjs run src/views/public/stack src/views/public/PublicViews.test.ts src/views/admin/AgentView.test.ts --maxWorkers=1 --pool=threads` 最终通过 3 个文件的 24 项测试。首次使用默认进程池时有两个工作进程启动超时，切换为单线程池后完整通过。
- `node node_modules/vite/bin/vite.js build --base /` 与设置 `VITE_API_URL=/csa` 后的 `node node_modules/vite/bin/vite.js build --base /csa/` 均成功，实际运行时另传 `--outDir` 隔离输出。
- 将 `E2E_BASE_URL` 指向对应本地预览地址后，可执行 `node node_modules/@playwright/test/cli.js test e2e/stack-guide.spec.ts e2e/agent-lab.spec.ts e2e/vue-home-design.spec.ts --workers=1`。初版两个构建各通过 22 项 Chromium 用例。增加避让检查后，最终 `/csa/` 构建通过 23 项。覆盖访客和 0 级账号不发起知识库请求、会员重试、迟到回复、工作台入口和焦点、触屏拖动、窄屏及首页动效。初次测试发现的触屏拖动后首次点击失效已修复并复测。
- 对 320、390、820 横屏、1024、1280、1440 与 1920 像素宽的页面截图检查。另在 320、390、1280 三档用发布包本地副本与候选包逐项对照，移除 Vue 作用域标识后的 SVG、欢迎文字、资源导览和对话框位置尺寸一致。手机入口相较发布包上移 2 像素，统一保留 8 像素操作间距。
- 仓库根目录执行 `./tools/check-study-guide-drift.ps1`，52 项通过。
- 避让修正后，用本地访客与工作台数据替身重新检查 26 个位置，没有发现文字被小栈命中。另以 390×844、320×640 分别检查首页下滚 500 像素、关于页首屏、资源页下滚 150 像素和注册页下滚 500 像素。四处均可点击小栈，未挡住被测文字、按钮、链接或下拉框。这八个场景已纳入 `e2e/stack-guide.spec.ts`，该文件 7 项浏览器用例和 `layout.test.ts` 的 4 项单元测试均通过。
- 最终包另在上述两档检查像素小铺预览、八拍鼓机的军鼓按键和拇指实验室的右侧按钮，与前述四页合计 14 个位置。检查文本行框、目标矩形及实际点击命中，均无重叠且小栈入口可操作。

## 限制与回退

验证范围是 Chromium 的桌面与手机模拟，未连接线上账号、真实模型或执行部署。实际软键盘行为仍受浏览器和设备影响。屏幕两侧都没有足够空间时，小栈优先避开悬浮导航，仍可手动移开或收起。

若要撤销本次源码恢复，用后续提交反向应用上列小栈文件及对应测试改动，保留首页其他插画修改。若要恢复原有全站助手，请切回包含小栈的已验证发布包。仅从恢复前的 Vue 归档重新构建会回到首页卡片。
