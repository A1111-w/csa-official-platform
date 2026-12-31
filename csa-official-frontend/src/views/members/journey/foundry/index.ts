import { foundryRides } from './rides'
import { arcade } from './arcade'
import { lunar } from './lunar'
import { radio } from './radio'
import { sands } from './sands'

export const foundry = {
  'xu-peining': { ...radio, ride:foundryRides['xu-peining'] },
  'luo-yuhang': { ...lunar, ride:{ ...foundryRides['luo-yuhang'], wheel:14 } },
  'tang-yuqing': { ...sands, ride:foundryRides['tang-yuqing'] },
  'cheng-siyuan': { ...arcade, ride:foundryRides['cheng-siyuan'] },
}
