import type { Component } from 'vue'
import type { StageName } from '../theatre/cast'
import MountainScroll from './MountainScroll.vue'
import StickerBook from './StickerBook.vue'
import Expedition from './Expedition.vue'
import RadioDesk from './RadioDesk.vue'
import AirMail from './AirMail.vue'
import Observatory from './Observatory.vue'
import RainWindow from './RainWindow.vue'
import RecordSleeve from './RecordSleeve.vue'
import Matinee from './Matinee.vue'
import PaperCoffee from './PaperCoffee.vue'
import Arcade from './Arcade.vue'

// A member owns the composition of the cover and the reading order below it.
// Shared slots keep every edition on the same real interactions and data.
export const editions = {
  'lin-zhiyuan': MountainScroll,
  'chen-yingxue': StickerBook,
  'zhou-baichuan': Expedition,
  'xu-peining': RadioDesk,
  'he-yishan': AirMail,
  'luo-yuhang': Observatory,
  'gu-mingche': RainWindow,
  'shen-jiahe': RecordSleeve,
  'tang-yuqing': Matinee,
  'jiang-shuning': PaperCoffee,
  'cheng-siyuan': Arcade,
} satisfies Record<StageName,Component>
