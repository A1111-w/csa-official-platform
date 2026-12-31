import type { Ride } from '../transport'
import type { Realm } from '../world'
import { blossomCar } from './ride-car'
import { letterCrane } from './ride-crane'
import { ribbonPlane } from './ride-plane'
import { harbourSteamer } from './ride-steamer'

export const atelierRides = {
  'chen-yingxue': blossomCar,
  'shen-jiahe': ribbonPlane,
  'he-yishan': letterCrane,
  'jiang-shuning': harbourSteamer,
} satisfies Partial<Record<Realm, Ride>>
