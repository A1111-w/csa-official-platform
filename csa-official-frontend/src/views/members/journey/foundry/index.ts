import { foundryCompanions } from './companions'
import { foundryRides } from './rides'
import { arcade } from './arcade'
import { lunar } from './lunar'
import { radio } from './radio'
import { sands } from './sands'

export const foundry = {
  'xu-peining': { ...radio, companion:foundryCompanions['xu-peining'], ride:foundryRides['xu-peining'] },
  'luo-yuhang': { ...lunar, companion:foundryCompanions['luo-yuhang'], ride:{ ...foundryRides['luo-yuhang'], wheel:14 } },
  'tang-yuqing': { ...sands, companion:foundryCompanions['tang-yuqing'], ride:foundryRides['tang-yuqing'] },
  'cheng-siyuan': { ...arcade, companion:foundryCompanions['cheng-siyuan'], ride:foundryRides['cheng-siyuan'] },
}
