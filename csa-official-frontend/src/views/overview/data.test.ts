import { describe, expect, it } from 'vitest'
import type { ActivityItem } from '@/services/competition'
import type { ProposalItem } from '@/services/vote'
import { activeProposals,timeline } from './data'

describe('概览数据', () => {
  it('保持日程顺序与计数的对应关系，未返回的计数不填零', () => {
    const input = [
      {id:3, capacity:20,startTime:'2026-12-27 08:00:00'},
      {id:1, capacity:30,startTime:'2026-12-26T23:30:00Z'},
      {id:2, capacity:25,startTime:'2026-12-28T02:00:00Z'},
      {id:4, capacity:25,startTime:null},
      {id:5, startTime:'2026-12-29 12:00:00'},
    ] as ActivityItem[]
    expect(timeline(input,{1:0,3:12}).map(({id,count}) => [id,count])).toEqual([[1,0],[3,12],[2,null]])
    expect(input[0]?.id).toBe(3)
  })
  it('按北京时间判断截止时间，过滤已结束的提案并置后长期提案', () => {
    const list = [
      {id:1,status:0,expireTime:'2026-12-27 08:00:00'},
      {id:2,status:0,expireTime:null},
      {id:3,status:0,expireTime:'2026-12-27 08:30:00'},
      {id:4,status:2,expireTime:'2026-12-28 09:00:00'},
      {id:5,status:0,expireTime:'bad date'},
    ] as ProposalItem[]
    expect(activeProposals(list,Date.parse('2026-12-27T00:00:00Z')).map(item=>item.id)).toEqual([3,2])
  })
})
