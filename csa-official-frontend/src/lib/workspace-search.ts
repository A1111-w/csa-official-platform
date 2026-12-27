import { showInWorkspace, type MenuItem } from '@/config/menu'

interface DirectoryCopy { description?: string; actions: string }

/** Each searchable phrase describes one operation available on its destination page. */
const copy: Record<string, DirectoryCopy> = {
  '/dashboard/profile': {
    description: '查看联系方式、学籍和成员身份',
    actions: '查看个人资料 查看资料 查看成员信息 查看联系方式 查看邮箱 查看手机号 查看QQ 查看微信 查看学号 查看学院 查看班级 查看成员身份 查看学籍',
  },
  '/dashboard/resources': {
    description: '按分类查找和下载协会学习资料',
    actions: '查找学习资源 查找学习资料 下载资料 下载文件 文件下载 课程资料 比赛题解 项目模板 工具软件',
  },
  '/dashboard/ai': {
    description: '向协会提问，查看回答、引用来源和执行轨迹',
    actions: 'AI问答 人工智能问答 知识问答 对话聊天 发送问题 查看回答 查看参考来源 查看引用来源 查看执行轨迹 查看调用轨迹 检索知识库 查看知识库',
  },
  '/dashboard/resume': { actions: '写简历 编辑简历 写项目经历 追加项目提纲 保存简历草稿 提交审核 添加项目仓库链接 同步仓库 查看服务器版本' },
  '/dashboard/resume-reviews': { actions: '简历审批 简历评审 查看审核队列 通过简历 驳回简历' },
  '/dashboard/collaborations': { actions: '编辑比赛 协作比赛 维护授权比赛 编辑活动详情 修改比赛日程' },
  '/dashboard/competitions': { actions: '创建比赛 发布比赛 查看活动安排 查看比赛时间表 选择协作者 授权协作者' },
  '/dashboard/vote': { actions: '发起提案 提交议题 投赞成票 投反对票 提案投票 查看提案记录' },
  '/dashboard/departments': { actions: '查看部门负责人 查找候选成员 任命部门负责人 任命为部长' },
  '/dashboard/audit': { actions: '查询操作日志 查询审计日志 查看审计记录 查看日志详情' },
  '/dashboard/contributions': { actions: '搜索成员 记录贡献积分 补录成员贡献 查看贡献历史' },
  '/dashboard/member-export': { actions: '导出Excel 导出成员名单 导出学籍名单 核对学籍 导出联络名单' },
  '/dashboard/carousels': { actions: '管理首页轮播 新增轮播图 编辑轮播图 上传图片 调整轮播顺序 启用轮播图 停用轮播图' },
  '/dashboard/settings': {
    description: '修改密码、管理会话和导出个人数据',
    actions: '账号安全 账户安全 修改密码 改密码 管理会话 吊销全部会话 吊销会话 登出所有设备 导出个人数据 停用账号 申请删除账号 提交删除申请',
  },
}

function accessCopy(href: string, role: number): DirectoryCopy {
  const entry = copy[href] || { actions: '' }
  if (href === '/dashboard/resources' && role >= 3) {
    return { description: '查找、下载和发布协会学习资料', actions: entry.actions + ' 上传文件 发布资源 编辑自己发布的资源 删除自己发布的资源' + (role >= 4 ? ' 编辑资源 删除资源' : '') }
  }
  if (href === '/dashboard/ai' && role >= 3) {
    return { description: '提问、维护知识库和运行规则评测', actions: entry.actions + ' 导入文档 删除文档 维护知识库 运行规则评测 查看评测报告' }
  }
  if (href === '/dashboard/settings' && role >= 4) {
    return { description: '管理账号安全、个人数据和协会介绍', actions: entry.actions + ' 公开设置 维护协会介绍 编辑协会介绍 预览协会介绍 保存协会介绍' }
  }
  return entry
}

function normalize(value: string) {
  return value.normalize('NFKC').toLowerCase().trim()
}

/** Preserve menu order and the original route metadata; resolve display copy for the caller's role. */
export function availableEntries(menu: MenuItem[], role: number) {
  return menu.filter(item => item.section && showInWorkspace(item, role)).map(item => {
    const entry = accessCopy(item.href, role)
    return { ...item, description: entry.description || item.description, actions: entry.actions || '' }
  })
}

/** Separate words can occur in either order, but must refer to the same action. */
export function findEntries(entries: (MenuItem & { actions: string })[], query: string) {
  const normalized = normalize(query)
  if (!normalized) return entries
  const words = normalized.split(/\s+/u)
  return entries.filter(item => [item.title, ...item.actions.split(' '), ...item.description.split(/[、，。与和并]/u)].some(phrase => {
    const text = normalize(phrase)
    return words.every(word => text.includes(word))
  }))
}
