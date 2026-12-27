import type {Ref} from 'vue'
export function useDownload():{notice:Ref<string>,saving:Ref<boolean>,download:(prepare:()=>Promise<void>)=>Promise<void>}
