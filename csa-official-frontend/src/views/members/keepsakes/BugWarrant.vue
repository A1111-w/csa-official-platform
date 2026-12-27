<script>
// This studio retains the association’s original Vue render function.
import {
  openBlock,
  renderList,
  createElementVNode,
  createElementBlock,
  computed,
  defineComponent,
  createCommentVNode,
  Fragment,
} from 'vue'
import { ref, normalizeClass, toDisplayString } from 'vue'
import { useKeepsake } from './context'
var attrs_court_m = {
    class: 'court',
  },
  attrs_decree_h = {
    class: 'decree',
  },
  attrs_scroll_g = {
    class: 'scroll',
  },
  attrs_edging__ = {
    class: 'edging',
  },
  setting_v = {
    viewBox: '0 0 240 157',
    'aria-hidden': 'true',
  },
  setting_y = {
    x: '120',
    y: '117',
    'text-anchor': 'middle',
    fill: '#ffe9b2',
    stroke: 'none',
    'font-weight': '800',
    'font-size': '26',
  },
  attrs_verdict_b = {
    key: 0,
    class: 'verdict',
  },
  attrs_case_file_x = {
    class: 'case-file',
  },
  attrs_tabs_S = {
    class: 'tabs',
    'aria-label': '选择案卷',
  },
  fields_C = ['aria-pressed', 'onClick'],
  attrs_choices_w = {
    class: 'choices',
  },
  fields_T = ['aria-pressed', 'onClick'],
  setting_E = {
    role: 'status',
  },
  BugWarrant = defineComponent({
    __name: 'BugWarrant',
    setup() {
      let { collect } = useKeepsake(),
        D = [
          {
            title: '一指四响',
            file: '壹',
            mark: '四',
            suspect: '分身怪',
            story: '同学说他只点了一下，我差点把锅扣到他鼠标上。你替我审审这几行记录。',
            trace: [
              '第 1 次进场，点一次，收到 1 条',
              '退出再进，点一次，收到 2 条',
              '进到第 4 回，点一次，收到 4 条',
            ],
            options: [
              ['换一只鼠标', '我换了两只。回回重新进场，它都能多送一条。'],
              [
                '检查重复绑定',
                '每次进场都加了一个点击监听，离开时忘了拆。把旧监听清掉，再进十次也只响一声。',
              ],
              ['延长请求超时', '四条请求已经同时出发了。给它们多一点时间，四条都能到。'],
            ],
            answer: 1,
          },
          {
            title: '旧信先声',
            file: '贰',
            mark: '迟',
            suspect: '倒序鬼',
            story: '我刚搜完「算法」，列表里刷出一排「算命」。旁边的人看我的眼神开始不对了。',
            trace: [
              '先搜「算」，后搜「算法」',
              '新请求用时 80 毫秒，先到了',
              '旧请求用时 900 毫秒，最后刷新了列表',
            ],
            options: [
              ['只认最后一次搜索', '每次查找领个新号码。旧号码带着结果回来，门口就拦下。'],
              ['清空输入框', '清了也没用。那封旧信还在路上，待会儿照样能送到。'],
              ['把结果倒过来排', '这份名单本身就拿错了，翻个面也没有用。'],
            ],
            answer: 0,
          },
          {
            title: '隐身的零',
            file: '叁',
            mark: '零',
            suspect: '吞零兽',
            story: '最后一个名额刚让人领走，页面就客客气气地写了个「未知」。我服了，零也有这么难认吗？',
            trace: ['剩余 1 个，显示「1」', '剩余 0 个，显示「未知」', '前端写着  名额 || “未知”'],
            options: [
              ['多刷新几次', '刷新回来还是 0。我已经替你按到手酸了。'],
              ['改掉报名人数', '名额算对了。咱可不能为了显示好看就多塞一个座位。'],
              ['用 ?? 区分空值', '没错，零是确切的答案。用 ??，只在数据缺失时才写「未知」。'],
            ],
            answer: 2,
          },
        ],
        O = ref(0),
        k = ref(-1),
        A = ref(new Set()),
        j = computed(() => D[O.value]),
        M = computed(() => k.value === j.value.answer)
      function N(e) {
        O.value = e
        k.value = -1
      }
      function P(e) {
        k.value = e
        if (M.value) {
          A.value.add(O.value)
          collect()
        }
      }
      return (ctx, cache) => (
        openBlock(),
        createElementBlock('div', attrs_court_m, [
          createElementVNode('div', attrs_decree_h, [
            createElementVNode('div', attrs_scroll_g, [
              createElementVNode('div', attrs_edging__, [
                (cache[4] ||= createElementVNode('strong', null, '江 湖 悬 赏 令', -1)),
                (openBlock(),
                createElementBlock('svg', setting_v, [
                  (cache[2] ||= createElementVNode(
                    'circle',
                    {
                      cx: '120',
                      cy: '79',
                      r: '67',
                      fill: '#c48a45',
                      opacity: '.33',
                    },
                    null,
                    -1,
                  )),
                  (cache[3] ||= createElementVNode(
                    'g',
                    {
                      stroke: '#703021',
                      fill: 'none',
                      'stroke-width': '2',
                      opacity: '.7',
                    },
                    [
                      createElementVNode('path', {
                        d: 'M15 5 128 87l-4 10zM225 5 112 87l4 10zM13 143l98-65 9 9zM227 143l-98-65-9 9z',
                        fill: '#7b3c24',
                      }),
                      createElementVNode('path', {
                        d: 'M3 94q15-15 32-10t18-6q-18-18-30-6m168 0q0-14 18-10t28-9m-35 37q16-9 30-4',
                      }),
                    ],
                    -1,
                  )),
                  createElementVNode(
                    'g',
                    {
                      class: normalizeClass([
                        'beetle',
                        {
                          caught: M.value,
                        },
                      ]),
                      stroke: '#42271e',
                      'stroke-width': '5',
                      fill: 'none',
                      'stroke-linecap': 'round',
                    },
                    [
                      (cache[1] ||= createElementVNode(Fragment, null, [
                        createElementVNode(
                          'path',
                          {
                            d: 'M88 60 65 45l-6-17m93 32 23-15 6-17m-92 56-30-1-11 12m104-11 29-1 11 12M87 108l-20 10-8 20m94-30 20 10 8 20M104 39Q98 19 86 18m50 21q6-20 18-21',
                          },
                          null,
                        ),
                        createElementVNode(
                          'path',
                          {
                            d: 'M97 50c0-29 46-29 46 0',
                            fill: '#67311f',
                          },
                          null,
                        ),
                        createElementVNode(
                          'path',
                          {
                            d: 'M83 61q37-35 74 0 20 68-37 72-57-4-37-72Z',
                            fill: '#9c3822',
                          },
                          null,
                        ),
                        createElementVNode(
                          'path',
                          {
                            d: 'M86 63h68v23H86z',
                            fill: '#42271e',
                          },
                          null,
                        ),
                        createElementVNode(
                          'path',
                          {
                            stroke: '#ffe4a1',
                            d: 'm97 70 10 5m36-5-10 5',
                          },
                          null,
                        ),
                      ])),
                      createElementVNode('text', setting_y, toDisplayString(j.value.mark), 1),
                    ],
                    2,
                  ),
                ])),
                createElementVNode('b', null, '缉拿 · ' + toDisplayString(j.value.suspect), 1),
                M.value
                  ? (openBlock(), createElementBlock('span', attrs_verdict_b, '已破'))
                  : createCommentVNode('', true),
              ]),
            ]),
          ]),
          createElementVNode('div', attrs_case_file_x, [
            createElementVNode('div', attrs_tabs_S, [
              (openBlock(),
              createElementBlock(
                Fragment,
                null,
                renderList(D, (e, t) =>
                  createElementVNode(
                    'button',
                    {
                      key: t,
                      type: 'button',
                      'aria-pressed': O.value === t,
                      onClick: () => N(t),
                    },
                    ' 卷' + toDisplayString(e.file) + ' ' + toDisplayString(A.value.has(t) ? '✓' : ''),
                    9,
                    fields_C,
                  ),
                ),
                64,
              )),
              createElementVNode('span', null, '已破 ' + toDisplayString(A.value.size) + ' / 3', 1),
            ]),
            createElementVNode('h2', null, toDisplayString(j.value.title), 1),
            createElementVNode('p', null, toDisplayString(j.value.story), 1),
            createElementVNode('ol', null, [
              (openBlock(true),
              createElementBlock(
                Fragment,
                null,
                renderList(
                  j.value.trace,
                  t => (
                    openBlock(),
                    createElementBlock(
                      'li',
                      {
                        key: t,
                      },
                      toDisplayString(t),
                      1,
                    )
                  ),
                ),
                128,
              )),
            ]),
            createElementVNode('div', attrs_choices_w, [
              (openBlock(true),
              createElementBlock(
                Fragment,
                null,
                renderList(
                  j.value.options,
                  ([t], n) => (
                    openBlock(),
                    createElementBlock(
                      'button',
                      {
                        key: t,
                        type: 'button',
                        'aria-pressed': k.value === n,
                        onClick: () => P(n),
                      },
                      toDisplayString(t),
                      9,
                      fields_T,
                    )
                  ),
                ),
                128,
              )),
            ]),
            createElementVNode('div', setting_E, [
              createElementVNode(
                'p',
                null,
                toDisplayString(k.value < 0 ? '这一案，你打算从哪儿下手？' : j.value.options[k.value][1]),
                1,
              ),
              M.value
                ? (openBlock(),
                  createElementBlock(
                    'button',
                    {
                      key: 0,
                      type: 'button',
                      onClick: (cache[0] ||= () => N((O.value + 1) % D.length)),
                    },
                    toDisplayString(O.value === 2 ? '重看首案' : '下一案') + ' →',
                    1,
                  ))
                : createCommentVNode('', true),
            ]),
          ]),
        ])
      )
    },
  })
export default BugWarrant
</script>

<style scoped>
.court {
  padding: clamp(2.4rem, 5cqw, 5rem) var(--side);
  background:
    radial-gradient(at 22%, #7c39196e, #0000 47%),
    repeating-linear-gradient(92deg, #e29f5004 0 2px, #0000 3px 6px),
    linear-gradient(#100e0b, #251812 62%, #130f0c);
  border-bottom: 1px solid #81522b;
  grid-template-columns: 0.83fr 1.33fr;
  align-items: center;
  gap: 7%;
  display: grid;
}
.decree {
  filter: drop-shadow(10px 18px 11px #0007);
  width: min(100%, 23rem);
  margin: auto;
  rotate: -4deg;
}
.scroll {
  color: #512114;
  background:
    repeating-linear-gradient(1deg, #0000 0 2px, #c8924d12 3px 4px),
    radial-gradient(#ffecc2, #d7a866 78%, #965323);
  padding: 1rem;
  position: relative;
}
.scroll:before,
.scroll:after {
  content: "";
  background: linear-gradient(#3a1e13, #b78546 26%, #73421f 48%, #321507);
  border-inline: 1.6rem double #bf8d4b;
  border-radius: 0.2rem;
  height: 1.1rem;
  position: absolute;
  inset: -0.55rem -6% auto;
}
.scroll:after {
  inset: auto -6% -0.55rem;
}
.edging {
  border: 4px double;
  justify-items: center;
  gap: 0.5rem;
  padding: 1rem;
  display: grid;
}
.edging strong,
.case-file h2 {
  font: 400 clamp(2rem, 3.8cqw, 3.6rem) / 1.25 var(--brush);
  color: #ffdc92;
}
.edging strong {
  color: inherit;
  font-size: clamp(1.2rem, 2.5cqw, 2.35rem);
}
.edging b {
  letter-spacing: 0.25em;
}
.edging svg {
  width: 90%;
}
.beetle {
  animation: 3.25s ease-in-out infinite plot-2c0af884;
}
.beetle.caught {
  animation: none;
}
@keyframes plot-2c0af884 {
  50% {
    translate: 0 -6px;
  }
}
.verdict {
  color: #961f0b;
  font: 400 clamp(1.8rem, 3cqw, 3.5rem) var(--brush);
  background: #f7d598dc;
  border: 0.33rem double;
  padding: 0.12em;
  position: absolute;
  bottom: 21%;
  right: 7%;
  rotate: 17deg;
}
.tabs,
.choices,
[role="status"] {
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  display: flex;
}
.tabs {
  color: #deb277;
  border-bottom: 1px solid #ca904857;
  margin-bottom: 1.25rem;
  padding-bottom: 0.8rem;
}
.tabs span {
  margin-left: auto;
  font-size: 0.9rem;
}
.tabs button {
  font: 700 1rem var(--serif);
  border: 0;
  border-bottom: 2px solid #0000;
  border-radius: 0;
  padding: 0.5rem;
}
.tabs button[aria-pressed="true"] {
  color: #fff0b5;
  border-color: currentColor;
}
.case-file h2 {
  margin-bottom: 0.6rem;
}
.case-file ol {
  color: #ebcb9f;
  font: 500 0.94rem/1.9 var(--serif);
  border-left: 2px solid #c0823b;
  margin: 1.1rem 0 1.35rem;
  padding: 0.4rem 0 0.4rem 1.6rem;
  list-style-type: "◇  ";
}
.choices button,
[role="status"] button {
  color: #ffde9f;
  font: 700 0.94rem var(--serif);
  background: #542310;
  border: 1px solid #cb8e43;
}
.choices button:is([aria-pressed="true"], :hover),
[role="status"] button {
  color: #421909;
  background: linear-gradient(#fbe3a5, #dc9a4d);
}
[role="status"] {
  color: #ffdb8f;
  margin-top: 0.9rem;
}
[role="status"] p {
  flex: 16rem;
  font-size: 0.94rem;
}
@container atelier (width<=48rem) {
  .court {
    grid-template-columns: 1fr;
    gap: 1.8rem;
  }
  .decree {
    width: min(93%, 24rem);
    rotate: -1.5deg;
  }
  .edging {
    grid-template-columns: 43% 1fr;
    gap: 0.38rem;
    padding: 0.45rem;
  }
  .edging svg {
    grid-area: 1/1/3;
  }
  .edging strong {
    align-self: end;
    font-size: clamp(1rem, 4.8cqw, 1.35rem);
  }
  .edging b {
    align-self: start;
    font-size: 0.85rem;
  }
  .verdict {
    left: 8%;
    right: auto;
  }
  .tabs {
    gap: 0.16rem;
  }
  .choices button {
    flex: auto;
  }
}
</style>
