import { mountainsRides } from './rides'
import { dragon } from './dragon'
import { festival } from './festival'
import { summit } from './summit'
import { campus } from './campus'

export const mountains = {
  'wang-yuwei': { ...dragon, ride:mountainsRides['wang-yuwei'] },
  'lin-zhiyuan': { ...festival, ride:mountainsRides['lin-zhiyuan'] },
  'zhou-baichuan': { ...summit, ride:mountainsRides['zhou-baichuan'] },
  'gu-mingche': { ...campus, ride:mountainsRides['gu-mingche'] },
}