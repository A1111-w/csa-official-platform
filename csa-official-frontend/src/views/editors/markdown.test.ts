import { expect, it } from 'vitest'
import { formatBlock } from './markdown'

it('只修改选中行，保留上下文并支持再次按下恢复普通文本', () => {
  const body = '前言\n项目\n比赛\n尾注'
  const result = formatBlock(body, 3, 9, 'list')
  expect(result.value).toBe('前言\n- 项目\n- 比赛\n尾注')
  expect(formatBlock(result.value, result.start, result.end, 'list').value).toBe(body)
})
it('空白行和空编辑器插入标题、代码后正确定位光标', () => {
  expect(formatBlock('', 0, 0, 'heading')).toEqual({ value: '## ', start: 3, end: 3 })
  expect(formatBlock('开头\n', 3, 3, 'code')).toEqual({value:'开头\n\x60\x60\x60\n\n\x60\x60\x60',start:7,end:7})
})
it('替换行首格式并隔行编号，不改变正文中的列表符号', () => {
  const body = '# 作品\n\n- Git - 项目'
  expect(formatBlock(body,0,body.length,'number').value).toBe('1. 作品\n\n2. Git - 项目')
})
