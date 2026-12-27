import type { ActivityItem } from '@/services/competition'

const zone = 'Asia/Shanghai'
const fullDate = new Intl.DateTimeFormat('zh-CN', {
  timeZone: zone, dateStyle: 'medium', timeStyle: 'short',
})
const shortDate = new Intl.DateTimeFormat('zh-CN', {
  timeZone: zone, month: 'short', day: 'numeric', weekday: 'short',
})
const timeOnly = new Intl.DateTimeFormat('zh-CN', {
  timeZone: zone, hour: '2-digit', minute: '2-digit', hour12: false,
})

export function activityTime(value?: string | null) {
  if (!value) return NaN
  const time = value.replace(' ', 'T')
  return Date.parse(/(Z|[+-]\d{2}:\d{2})$/i.test(time) ? time : time + '+08:00')
}

export function activityDate(value?: string | null, style: 'full' | 'short' | 'time' = 'full') {
  const date = activityTime(value)
  if (!Number.isFinite(date)) return '时间待定'
  return (style === 'time' ? timeOnly : style === 'short' ? shortDate : fullDate).format(date)
}

export function activityPhase(item: Pick<ActivityItem, 'startTime' | 'endTime' | 'closesAt' | 'status'>, now: number) {
  const start = activityTime(item.startTime)
  const end = activityTime(item.endTime)
  const cutoff = activityTime(item.closesAt || item.startTime)
  if (Number(item.status) === 2 || end <= now) return 'past'
  if (!Number.isFinite(start)) return 'pending'
  if (start <= now) return 'live'
  return cutoff <= now ? 'closed' : 'upcoming'
}

export function cardPhase(item: ActivityItem, now: number, registeredCount?: number) {
  const phase = activityPhase(item, now)
  if (phase !== 'upcoming' || item.capacity == null) return phase
  if (registeredCount == null) return 'unconfirmed'
  return registeredCount >= item.capacity ? 'full' : phase
}

export const activityPhaseLabels = {
  upcoming: '报名中',
  full: '名额已满',
  unconfirmed: '查看名额',
  closed: '报名截止',
  live: '进行中',
  past: '已结束',
  pending: '时间待定',
} as const
