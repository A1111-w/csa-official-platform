import plates from './surface-index.json'

// Scene registration follows the set of complete, matched portrait pairs.
export const registrations = Object.keys(plates)
  .filter(key=>key.startsWith('portraits/') && key.endsWith('-720'))
  .map(key=>key.slice('portraits/'.length,-4))
  .filter(name=>Object.hasOwn(plates,name==='dragon-swordsman'?'forge/dragon-swordsman':'portraits/'+name+'-1680'))
  .map(name=>name==='dragon-swordsman'?'wang-yuwei':name)
