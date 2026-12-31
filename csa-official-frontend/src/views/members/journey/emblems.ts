import type { Realm } from './world'

// The same two pictograms are used by the route legend, action buttons and
// the record of a completed scene. They remain legible at 20 CSS pixels.
const wheel = 'M12 3a9 9 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0M12 1v8m0 6v8M1 12h8m6 0h8M4 4l6 6m4 4 6 6M4 20l6-6m4-4 6-6'
const bell = 'M12 4V2m-3 2h6m-3 0c-5 0-6 4-6 9l-3 4h18l-3-4c0-5-1-9-6-9Zm-6 9h12m-9 7q3 3 6 0M2 7l1-2m19 2-1-2'
const drum = 'M3 11c1-5 17-5 18 0-1 5-17 5-18 0ZM3 11v7c1 5 17 5 18 0v-7M3 2l6 8M21 2l-6 8M7 14l3 6 4-6 3 6'
const boat = 'M2 15h20l-4 5H6ZM11 15V3L4 12h7m3-7 5 7h-5ZM2 22l4-1 5 1 6-1 5 1'
const cat = 'M5 4 10 7h4l5-3 1 7c4 13-20 13-16 0ZM9 12v1m6-1v1m-5 3 2-1 2 1M1 13h4m14 0h4M1 17l4-1m14 0 4 1'
const mill = 'M12 12 5 7l2-5 5 10Zm0 0 5-7 5 2-10 5Zm0 0 7 5-2 5-5-10Zm0 0-5 7-5-2 10-5Zm0 2v8'
const lift = 'M2 8 22 2M9 6v3l3 2m-6 0h12l3 6-2 4H5l-2-4ZM4 17h16m-8-6v6M14 5l-1 3'
const flag = 'M4 22V4q5-4 10 0t7-1v10q-3 3-8 0t-9 0M1 22h8m1-13 2 1 4-4'
const bird = 'M21 5c-5-2-7 4-8 5L4 7l4 6-6 5 9-1q8 0 10-9l2-1Zm-8 5L6 2l1 5m10 .2v.1'
const fish = 'M2 12q9-12 15 0-6 12-15 0Zm15 0 5-6v12l-5-6ZM6 8q4 4 0 8m0-5v.1M9 6l3-3 3 5m-6 10 3 3 3-5'
const flower = 'M12 17Q4 10 12 2q8 8 0 15ZM9 17Q3 16 3 7l5 2m8 0 5-2q0 8-6 10M1 15q4 10 11 4 7 6 11-4l-6 2m-10 0-6-2'
const satellite = 'm7 11 6-6 6 6-6 6Zm2 4-5 5m-2-5q-2 8 7 7M10 8 4 2 1 5l6 6m8 4 5 6 3-3-5-6M17 3l4 4M6 5 4 7m13 10 2-2'
const rocket = 'M5 14Q9 3 21 2q0 12-11 16Zm5-8-5 1-3 5 4 1m11 2-1 5-5 2-1-4M14 7a2 2 0 1 0 0 4 2 2 0 1 0 0-4M2 21l4-4m1 5 2-3'
const bus = 'M5 20V4q7-3 14 0v16ZM5 12h14M5 6h14M7 16h2m6 0h2M7 21v1m10-1v1M2 8v3m20-3v3'
const bike = 'M5 14a4 4 0 1 0 .1 0M19 14a4 4 0 1 0 .1 0M5 18l5-8h6l-5 8H5Zm6 0L8 7M6 7h4m9 11L15 4h4l1 2'
const harp = 'M5 21h15L16 4c-4 0-3 6-8 5Q5 9 4 4l1 17Zm4-8v4m4-7v7m3-9v9'
const beetle = 'M8 7q4-8 8 0Zm4 0Q4 8 5 21q6-1 7-14 1 13 7 14 1-13-7-14ZM7 10 2 6m15 4 5-4M6 14l-4 1m16-1 4 1m-14 4 4 3 4-3'
const clock = 'M6 2h12m0 20H6M7 3v4l5 5-5 5v4m10-18v4l-5 5 5 5v4M8 18h8M9 7h6'
const light = 'M5 21h14M8 21l2-11h4l2 11M8 10h8v-5l-4-3-4 3Zm-5 2 2-2m14 0 2 2M2 5l3 1m14 0 3-1M10 15h4'
const horn = 'M3 9v6h4q7 0 11 4V5Q12 9 7 9ZM6 15l2 6h4l-2-6M21 8q3 4 0 8M7 9v6'
const jelly = 'M3 13C2-1 22-1 21 13q-3-2-5 0-3 2-5 0-2-2-4 0-2 2-4 0ZM6 16q-2 2 0 5m4-5q-2 2 1 6m4-6q-2 3 0 5m4-5q-2 2 0 4M8 9l.1-.3m7 0 .1.3'
const rail = 'M5 2v20m4-20v20M3 5h8M3 19h8M9 15Q13 7 21 6l-2-4Q13 4 9 9M14 3l3 7M3 12h5'

interface Seal {
  title: string
  caption: string
  icons: readonly [string, string]
  form: 'scroll' | 'stamp' | 'pulse' | 'compass'
  tint: string
}
export const emblems = {
  'wang-yuwei': { title:'Dragon Ridge', caption:'风过剑崖，山门初开。', icons:[wheel,bell], form:'scroll', tint:'#a84a23' },
  'lin-zhiyuan': { title:'Lantern Lake', caption:'听鼓声，顺着灯影去找船。', icons:[drum,boat], form:'scroll', tint:'#117065' },
  'chen-yingxue': { title:'Sakura Express', caption:'站长正等一张新的合影。', icons:[cat,mill], form:'stamp', tint:'#ae315d' },
  'zhou-baichuan': { title:'Alpine Run', caption:'沿着山脊，看看谁先到谷底。', icons:[lift,flag], form:'compass', tint:'#c24b22' },
  'xu-peining': { title:'Midnight Radio', caption:'把今晚的信送上天。', icons:[wheel,bird], form:'pulse', tint:'#946239' },
  'he-yishan': { title:'Paper Moon', caption:'翻过纸页，听湖里的动静。', icons:[fish,flower], form:'stamp', tint:'#ab5033' },
  'luo-yuhang': { title:'Lunar Passage', caption:'舱门将启，等待升空。', icons:[satellite,rocket], form:'compass', tint:'#236098' },
  'gu-mingche': { title:'After the Rain', caption:'雨要停了，一起绕湖走走。', icons:[bus,bike], form:'compass', tint:'#177874' },
  'shen-jiahe': { title:'Cloud Parade', caption:'听云朵唱歌，看飞行表演。', icons:[wheel,harp], form:'stamp', tint:'#324caf' },
  'tang-yuqing': { title:'Sands of Time', caption:'试着让古城里的水重新流动。', icons:[beetle,clock], form:'scroll', tint:'#9f4726' },
  'jiang-shuning': { title:'Amber Harbor', caption:'最后一班船就要离港。', icons:[light,horn], form:'stamp', tint:'#8c492a' },
  'cheng-siyuan': { title:'Neon Line', caption:'下一班夜车会开去哪儿？', icons:[jelly,rail], form:'pulse', tint:'#8240ca' },
} as const satisfies Record<Realm, Seal>
