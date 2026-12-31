import { mountainsCompanions } from './companions'
import { mountainsRides } from './rides'
import { dragon } from './dragon'
import { festival } from './festival'
import { summit } from './summit'
import { campus } from './campus'

export const mountains = {
  'wang-yuwei': { ...dragon, companion:mountainsCompanions['wang-yuwei'], ride:mountainsRides['wang-yuwei'] },
  'lin-zhiyuan': { ...festival, companion:mountainsCompanions['lin-zhiyuan'], ride:mountainsRides['lin-zhiyuan'] },
  'zhou-baichuan': { ...summit, companion:mountainsCompanions['zhou-baichuan'], ride:mountainsRides['zhou-baichuan'] },
  'gu-mingche': { ...campus, companion:mountainsCompanions['gu-mingche'], ride:mountainsRides['gu-mingche'] },
}