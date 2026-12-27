// No member IDs or application IDs. The example viewer is independent of the review service.
export interface Portfolio {
  name: string
  group: string
  role: string
  alias: string
  status: 1 | 2 | 3
  date: string
  tone: string
  skills: string[]
  project: string
  profile: string
  work: string[]
  contribution: string
  repo: string
  note: string
}

export const portfolios: Portfolio[] = [
  {
    name: '林知夏', group: '前端组', role: '前端开发', alias: 'linxia', status: 1, date: '2026-12-26', tone: 'blue',
    skills: ['Vue 3', 'TypeScript', 'ECharts'], project: '校园活动报名看板',
    profile: '我喜欢做让人一眼就能看懂的数据页面，最近在跟社团同学一起改进活动报名流程。',
    work: ['把零散的报名记录整理成按周切换的活动日历，用不同颜色区分余位和候补。','为手机端设计单列报名表，断网重试时保留已经填写的内容。'],
    contribution: '负责交互设计与前端开发，和后端同学一起验证满员、取消及重复报名的处理。', repo: 'campus-events',
    note: '可核对报名表单的异常处理和图表在小屏上的表现。'
  },
  {
    name: '陈一舟', group: '后端组', role: '后端开发', alias: 'yizhou', status: 1, date: '2026-12-25', tone: 'teal',
    skills: ['Java', 'Spring Boot', 'MySQL'], project: '实验室工位预约系统',
    profile: '我在学习如何设计可靠的预约流程，关注同一时间段的重复预约和取消后的名额回收。',
    work: ['设计工位、时段和预约记录的数据结构，为预约、取消和查询提供统一接口。','用并发测试复现多人同时选座的情况，增加冲突提示和重复请求处理。'],
    contribution: '负责接口与数据库实现，编写场景测试，并与前端核对空闲时段。', repo: 'lab-seat',
    note: '可核对并发预约的测试过程，以及取消和超时场景。'
  },
  {
    name: '周予安', group: '算法组', role: '算法与数据', alias: 'yuan', status: 1, date: '2026-12-24', tone: 'violet',
    skills: ['C++', 'Python', '图论'], project: '校园路径规划与可视化',
    profile: '我在算法周练中负责图论专题，也希望把最短路算法用在日常出行中。',
    work: ['将教学楼、食堂与宿舍的路口建成带权图，对比不同起点和终点间的路线。','用步行距离和楼梯数量作为不同权重，展示普通路线与无障碍路线的差异。'],
    contribution: '负责图数据建模、算法实现和测试用例设计，和设计组一起制作路径动画。', repo: 'campus-path',
    note: '可核对无路可达、等长路径等边界情况。'
  },
  {
    name: '许南星', group: '设计组', role: '产品与交互', alias: 'nanxing', status: 1, date: '2026-12-23', tone: 'gold',
    skills: ['Figma', 'CSS', 'SVG'], project: '协会活动视觉组件库',
    profile: '我负责把活动海报、网站封面和社交媒体分享图整理成一套可复用的设计文件。',
    work: ['制作活动标题、报名状态和日期组件，整理深浅色主题下的对比度规范。','为宽屏和手机端标出安全裁切范围，邀请两位同学完成模板试用并记录反馈。'],
    contribution: '完成视觉设计、组件文档和图标导出，将模板交付给负责官网的同学。', repo: 'club-visuals',
    note: '可核对组件的复用方式和不同主题下的可读性。'
  },
  {
    name: '沈嘉言', group: '智能应用组', role: '应用开发', alias: 'jiayan', status: 1, date: '2026-12-22', tone: 'rose',
    skills: ['Python', 'FastAPI', '检索评测'], project: '课程资料检索助手',
    profile: '我想让新成员通过自然语言找到合适的入门资料，并能快速查看原文。',
    work: ['为课程笔记补充主题、难度和章节标签，把回答中的引用关联到具体章节。','收集新成员常见问题，整理未命中样例，改进同义词匹配和无结果提示。'],
    contribution: '负责索引与检索接口，跟学习小组一起标注问题并评价推荐结果。', repo: 'study-finder',
    note: '可核对引用准确性和未命中时的处理。'
  },
  {
    name: '苏晴', group: '前端组', role: '前端开发', alias: 'suqing', status: 2, date: '2026-12-21', tone: 'teal',
    skills: ['JavaScript', 'Canvas', 'Playwright'], project: '算法训练回放工具',
    profile: '我喜欢用可视化讲算法，参与了学习小组的排序演示工具开发。',
    work: ['记录每次元素交换的位置，通过进度条回放关键步骤。','增加暂停和键盘逐帧操作，给重复元素、空数组和逆序数组编写回归测试。'],
    contribution: '负责动画渲染、交互控制和自动化测试，在分享会上讲解主要实现。', repo: 'sort-replay',
    note: '项目分工清楚，回放和键盘操作均有可复现的示例。'
  },
  {
    name: '江远', group: '硬件组', role: '嵌入式开发', alias: 'jiangyuan', status: 2, date: '2026-12-20', tone: 'blue',
    skills: ['ESP32', 'C', 'MQTT'], project: '自习室环境监测终端',
    profile: '我在硬件小组负责采集和上报温湿度数据，希望让学习环境的变化更直观。',
    work: ['为温湿度传感器实现定时采样，对短时间波动做平滑处理。','设计断线重连和本地补传逻辑，记录一周的运行情况。'],
    contribution: '负责硬件连接和采集程序，向展示端提供统一格式的测量数据。', repo: 'room-sensor',
    note: '采样记录和断网恢复测试完整，说明了本人负责的模块。'
  },
  {
    name: '梁可', group: '数据组', role: '数据分析', alias: 'liangke', status: 3, date: '2026-12-19', tone: 'rose',
    skills: ['Python', 'Pandas', 'SQL'], project: '学习小组出勤分析',
    profile: '我正在练习用数据分析学习小组活动的参与情况。',
    work: ['整理签到表中的日期与组别，按月汇总参与次数。','为每个小组制作出勤趋势图，在例会上分享结果。'],
    contribution: '与两位同学合作完成数据清洗和结果展示。', repo: 'study-report',
    note: '请补充本人负责的代码和图表，并说明如何处理重复签到与缺失数据。'
  }
]
