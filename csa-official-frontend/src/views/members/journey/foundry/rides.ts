import type { Ride } from '../transport'
import { carpetRide } from './ride-carpet'
import { lunarRide } from './ride-lunar'
import { neonRide } from './ride-neon'
import { steamRide } from './ride-steam'

export const foundryRides = {
  'xu-peining': steamRide,
  'luo-yuhang': lunarRide,
  'tang-yuqing': carpetRide,
  'cheng-siyuan': neonRide,
} satisfies Record<string, Ride>
