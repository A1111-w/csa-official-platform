// Old database entries may still point at bundled covers. Match only the
// built-in, same-origin names; never rewrite an uploaded file or external URL.
export const coverNames=[
  'ring-horizon-midnight','ring-horizon-dawn','observatory-sky','magnetic-veil','comet-circuit',
  'horizon-landscape','orbital-port','compute-bridge','signal-array','mirror-constellation',
  'sunrise-light','optical-archive','project-lab',
] as const
const themes=new Set<string>(coverNames)
const events=new Set(['winter-team-up','api-workshop','project-showcase','git-collaboration','responsive-workshop'])
export function preset(src?:string|null){
  const found=src?.trim().match(/^\/?(?:csa\/)?brand\/(events\/|csa-)([a-z0-9-]+)\.webp(?:[?#].*)?$/)
  if(!found)return
  return (found[1]==='events/'?events:themes).has(found[2])?found[2]:undefined
}
