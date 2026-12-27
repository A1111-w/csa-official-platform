import type { Component } from 'vue'
import type { EditorialSlug } from '../collection'
import brush from './fonts/mashanzheng.txt?url&no-inline'
import serif from './fonts/notoserifsc.txt?url&no-inline'
import display from './fonts/zcoolqingkehuangyou.txt?url&no-inline'
import round from './fonts/zcoolkuaile.txt?url&no-inline'

export type StageName = Exclude<EditorialSlug, 'wang-yuwei'>
export type Token = 'lantern' | 'map' | 'jade' | 'bloom' | 'paw' | 'phone' | 'compass' | 'mountain' |
  'mug' | 'tape' | 'bolt' | 'radio' | 'crane' | 'letter' | 'pencil' | 'moon' | 'lens' | 'star' |
  'rain' | 'leaf' | 'note' | 'key' | 'watch' | 'sand' | 'ticket' | 'beans' | 'beads' | 'chip'

type Souvenir = readonly [icon:Token, name:string, story:string]
type Lead = {
  figure: () => Promise<{ default:Component }>, companion:string, seal:string, collection:string, license:string,
  items: readonly [Souvenir,Souvenir,Souvenir]
}

// The fixed cast belongs to the association. Names from published pages are never component paths.
export const cast = {
  'lin-zhiyuan': {
    figure:() => import('./LampFox.vue'), companion:'提灯白狐', seal:'寻灯', collection:'松间锦囊', license:brush,
    items:[
      ['lantern','引路灯','上山点五盏灯，够找出三十一扇门里藏着的那一扇。秘诀是每次挑正中间。'],
      ['map','半卷图','纸太小，画不下整座山。我把确定走不通的半边折了起来，欸，刚刚好。'],
      ['jade','平安扣','这是我的精神存档点。比赛写到脑袋冒烟，摸一下，先拿空数组跑一遍。'],
    ],
  },
  'chen-yingxue': {
    figure:() => import('./StickerCat.vue'), companion:'贴纸猫', seal:'猫爪', collection:'猫猫口袋', license:round,
    items:[
      ['paw','猫爪印','我家这位一脚踩中三个按钮。验收结果出来了，得给按钮之间多留点空。'],
      ['phone','旧手机','碎了一角，屏幕还特别窄。这台能顺手报上名，我才敢把链接发群里。'],
      ['bloom','樱花贴','每改掉一个让我皱眉的小细节，给电脑贴一朵。现在快看不出电脑原来什么颜色了。'],
    ],
  },
  'zhou-baichuan': {
    figure:() => import('./SummitBear.vue'), companion:'登山熊', seal:'登峰', collection:'登山行囊', license:display,
    items:[
      ['compass','指北针','第一次上山就绕回了原地。现在做图论题，我先找一眼有没有自己指向自己的路。'],
      ['mountain','山顶旗','差一米也没到顶。小于和小于等于之间的距离，曾经值我两小时罚时。'],
      ['mug','热可可','下山才喝。为啥？因为比赛里那个五格包，塞了可可就真的装不下绒帽了。'],
    ],
  },
  'xu-peining': {
    figure:() => import('./ValveBot.vue'), companion:'电子管小台长', seal:'调频', collection:'夜班电台', license:display,
    items:[
      ['tape','空磁带','磁带在转，里面没歌。用这句话给同学讲「请求成功，列表为空」，他一下就懂了。'],
      ['radio','收音机','调到 96.0 听听。联调搭子说我等接口的时候，比等外卖还频繁地刷新。'],
      ['bolt','备用电','重试之前留一拍。上一条消息没收到回音，它可能已经发出去了。'],
    ],
  },
  'he-yishan': {
    figure:() => import('./PaperHeron.vue'), companion:'云间纸鹤', seal:'云笺', collection:'纸鹤邮局', license:brush,
    items:[
      ['crane','纸鹤','小时候折一百只许个大愿。现在一只就够，希望明天能一遍过编译。'],
      ['letter','回信','复盘隔天再写第二遍。有时一觉睡醒，昨天卡住的那行代码自己就跳出来了。'],
      ['pencil','短铅笔','写得只剩半个手指长了。我拿它在纸上画格子，一层一层走迷宫。'],
    ],
  },
  'luo-yuhang': {
    figure:() => import('./AstralOwl.vue'), companion:'观星鸮', seal:'星图', collection:'观星匣', license:serif,
    items:[
      ['lens','目镜','焦距没拧到位，星光就糊成一团。装项目也差不多，先确认工具版本。'],
      ['star','星图','北斗的七颗星我从来不怕认错。倒是七条启动命令，少写哪一条都能让我找一晚上。'],
      ['moon','月相牌','每次发版我都会在一个新目录里从头照着说明装。今晚月亮升起来之前，希望能装完。'],
    ],
  },
  'gu-mingche': {
    figure:() => import('./DrizzleFrog.vue'), companion:'撑伞小蛙', seal:'听雨', collection:'雨天失物处', license:brush,
    items:[
      ['rain','折叠伞','我的伞从教室到食堂只用了六分钟，我找它花了三天。失物招领真的有用。'],
      ['map','避雨图','下雨请走连廊，晴天就穿过广场。同一张地图，换个天气换条路。'],
      ['leaf','荷叶','朋友拿秒表测路线，我在池塘边数水珠。今天的最短路输给了最好看的路。'],
    ],
  },
  'shen-jiahe': {
    figure:() => import('./CloudBird.vue'), companion:'蓝羽乐手', seal:'轻音', collection:'云端乐谱', license:round,
    items:[
      ['note','音符','试着弹 1 1 5 5 4 4 3。我本来想弹小星星，弹到一半才发现少装了一颗琴键。'],
      ['key','键帽','键盘左边那颗 Tab 已经磨花了。开着网页一路按过去，哪个按钮被漏掉特别明显。'],
      ['star','小星星','我给键盘焦点画了圈蓝光。上次关灯演示，后排同学说终于知道我在点哪了。'],
    ],
  },
  'tang-yuqing': {
    figure:() => import('./DuskHare.vue'), companion:'怀表兔', seal:'暮光', collection:'黄昏当铺', license:serif,
    items:[
      ['watch','怀表','我的五秒大概是四秒半。遇上食堂抢最后一份糖醋里脊，它还能再快一点。'],
      ['sand','沙漏','限时十五分钟，先把题目翻译成自己的话。今天能走到这里也算开张了。'],
      ['ticket','夜宵券','再刷一道就睡？这话我不信了。写一行明天接着做的提示，走，早点收工。'],
    ],
  },
  'jiang-shuning': {
    figure:() => import('./CafePanda.vue'), companion:'小熊猫店长', seal:'店长', collection:'手作小铺', license:round,
    items:[
      ['mug','手作杯','杯套上的小房子，是上次有人拿废纸板搭的教室。窗户还能推开，离谱地精致。'],
      ['beans','咖啡豆','开会每人发三颗豆子，喜欢哪个点子就放在哪张草图上。散会前记得还给我。'],
      ['ticket','小票','背面写着「下次做个能自动还伞的伞架」。这个点子我先替你们留着。'],
    ],
  },
  'cheng-siyuan': {
    figure:() => import('./NeonKoi.vue'), companion:'霓虹锦鲤', seal:'指针', collection:'霓虹机匣', license:display,
    items:[
      ['beads','算珠','上排往右，下排往左。跟着两条鱼一起游，比盯着两个下标好记多了。'],
      ['chip','小芯片','写完先猜这段会跑几次，再加计数器。猜错最多的人请喝可乐，通常是我。'],
      ['bolt','闪电','一眼看出平方复杂度？当年我也是。直到有人让我数指针到底回了几次头。'],
    ],
  },
} as const satisfies Record<StageName,Lead>
