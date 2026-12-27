export interface Starter {
  icon: 'code' | 'trophy' | 'person' | 'document' | 'image' | 'notes' | 'git' | 'lock' | 'screen'
  label: string
  title: string
  summary: string
  text?: string
  key?: string
}

export const events = [
  { icon: 'trophy', label: '算法周练', title: '二分查找与边界处理', summary: '个人限时练习，配套题目讲解和集中答疑。',
    text: '面向掌握基础循环和数组的同学。请自备电脑，提前配置编程环境。\n\n活动安排\n1. 用一组有序数组推导左右边界。\n2. 独立完成三道练习题。\n3. 对比解法，复盘空数组和重复元素的处理。' },
  { icon: 'git', label: '项目工坊', title: 'Git 协作与代码评审', summary: '两人一组，练习从分支开发到合并请求的完整流程。',
    text: '每两人组成一组，在练习仓库中分别担任开发者和评审者。\n\n练习任务\n1. 创建功能分支并完善项目说明。\n2. 提交变更，邀请搭档评审。\n3. 根据反馈修订，完成合并并讲解改动。' },
  { icon: 'screen', label: '成果交流', title: '校园创意项目展示日', summary: '邀请项目小组演示作品，分享设计决策与开发经验。',
    text: '每组准备一份可运行的作品和简短介绍。\n\n展示内容\n1. 项目要解决的问题和使用场景。\n2. 团队分工与核心功能演示。\n3. 邀请现场同学试用，整理下一版的改进建议。' },
] satisfies Starter[]

export const proposals = [
  { icon: 'person', key: 'ACTIVITY', label: '活动决策', title: '开设每周项目答疑时段', summary: '安排轮值同学帮助新成员解决环境配置和入门问题。',
    text: '新成员的开发环境和工具问题较集中。建议试行四周，每周安排一次集中答疑，由项目组轮值并整理常见问题。试行结束后根据参与人数和反馈决定是否保留。' },
  { icon: 'code', key: 'CODE_DEPLOY', label: '代码发布', title: '更新资源库检索体验', summary: '安排小范围试用，核查手机适配并准备回退方案。',
    text: '建议先邀请各部门代表试用新版资源检索。通过关键词、分类和手机端验收后，再安排低峰时段发布。若出现无法下载或搜索结果异常，恢复上一个稳定版本。' },
  { icon: 'notes', key: 'RULE_UPDATE', label: '规则调整', title: '统一项目归档要求', summary: '明确项目交付清单，方便后续成员复用和维护。',
    text: '建议结项时统一提交项目说明、运行方法、成员分工和演示材料。由项目负责人检查内容是否完整。归档前移除个人隐私及本地配置，由后续维护者确认可以复现。' },
] satisfies Starter[]

export const auditShortcuts = [
  { icon:'lock', key:'LOGIN_SUCCESS', label:'LOGIN_SUCCESS', title:'登录成功', summary:'按时间和操作人查看已成功的登录记录。' },
  { icon:'person', key:'ROLE_CHANGE', label:'ROLE_CHANGE', title:'角色变更', summary:'核对角色发生变化的账号、操作人和请求详情。' },
  { icon:'image', key:'CAROUSEL_SAVE', label:'CAROUSEL_SAVE', title:'轮播图保存', summary:'查看谁新增或更新了首页的轮播内容。' },
] satisfies Starter[]

export const groups = [
  { icon:'code', label:'方向示例', title:'项目开发部', summary:'协作维护官网和校园工具，组织代码评审、测试与发布。' },
  { icon:'trophy', label:'方向示例', title:'算法研究部', summary:'整理每周题单，开展组队训练、比赛复盘和题解分享。' },
  { icon:'image', label:'方向示例', title:'视觉设计部', summary:'设计活动海报和页面组件，提供不同尺寸的视觉素材。' },
] satisfies Starter[]

export const collaboration = [
  { icon:'person', label:'01', title:'获得授权', summary:'请主办人在比赛看板选中对应活动，添加你的协会账号。' },
  { icon:'document', label:'02', title:'核对内容', summary:'从协作列表打开比赛，核对时间、封面、地点及活动详情。' },
  { icon:'screen', label:'03', title:'预览与保存', summary:'确认草稿无误再保存，已发布的比赛会同步更新公开页面。' },
] satisfies Starter[]

export const contributions = [
  { icon:'code', label:'官网建设', title:'完善报名页面', summary:'说明负责的模块和交付结果，例如完成手机端表单校验并补充测试。' },
  { icon:'document', label:'资源贡献', title:'整理算法周练题解', summary:'写明所整理的题目、题解链接及负责复核的同学。' },
  { icon:'trophy', label:'发布比赛', title:'筹备新生编程挑战赛', summary:'说明承担的工作，例如编写赛程、核对报名信息和安排现场答疑。' },
] satisfies Starter[]
