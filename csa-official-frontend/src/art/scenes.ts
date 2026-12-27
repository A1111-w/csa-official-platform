import { atlas } from './sky'
import { workshop, poster } from './workshop'
import { forge } from './forge'
import { phone,letters,cafe } from './paper'
import { mountain, grove, courtyard } from './landscapes'
import type { Pen } from './pen'
import { arcade, keyboard, radio, telescope, hourglass } from './instruments'

const painters:Record<string,(p:Pen,detail:boolean)=>void>={
  'xu-peining':radio, 'luo-yuhang':telescope, 'tang-yuqing':hourglass,
  'zhou-baichuan':mountain,'lin-zhiyuan':grove,'gu-mingche':courtyard,
  'chen-yingxue':phone, 'he-yishan':letters, 'jiang-shuning':cafe,
  'project-lab':workshop, 'wang-yuwei':forge,
  'shen-jiahe': keyboard,
  'cheng-siyuan': arcade,
}

export const registrations=Object.keys(painters)

export function illustration(p:Pen,name:string,detail=false) {
  if(Object.hasOwn(painters,name))painters[name](p,detail)
  else if(['overview','resources','ai','resume','profile'].includes(name))p.at(0,-132,2.2,()=>atlas(p,name))
  else if(['api-workshop','git-collaboration','project-showcase','responsive-workshop','winter-team-up'].includes(name))poster(p,name)
  else atlas(p,name)
}
