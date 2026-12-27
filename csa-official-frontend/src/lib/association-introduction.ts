import { sanitizeIntroductionHtml } from './sanitize-html'

const defaultIntroduction = [
  'CSA（计算机协会）面向对计算机技术感兴趣的同学。协会以项目协作和算法训练为主，成员一起练习、组队做项目，再把能跑起来的成果带到交流和展示中。',
  '项目工坊会围绕 Git 协作、页面开发和接口联调走完一轮。算法周练从读题和独立解题开始，再一起走读代码、核对边界条件。',
  '第一次参与可以先报名一场活动，或从资源库的入门课程开始。活动详情可以查看时间和名额，往期也可以回看题单与复盘。',
].map(paragraph => '<p>' + paragraph + '</p>').join('\n')

export function introductionSource(value: string) {
  if (sanitizeIntroductionHtml(value)) return value
  // Preserve the original editor source even when a legacy image cannot be displayed.
  const template = document.createElement('template')
  template.innerHTML = value
  return template.content.querySelector('img') ? value : defaultIntroduction
}

export function renderIntroduction(value: string) {
  return sanitizeIntroductionHtml(value) || defaultIntroduction
}
