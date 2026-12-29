<script>
// This studio retains the association’s original Vue render function.
import {
  openBlock,
  renderList,
  createElementVNode,
  createElementBlock,
  createTextVNode,
  defineComponent,
  Fragment,
} from 'vue'
import { ref, normalizeClass, toDisplayString, normalizeStyle } from 'vue'
import { useKeepsake } from './context'
var attrs_hill_m = {
    class: 'hill',
  },
  attrs_shaker_h = {
    class: 'shaker',
  },
  attrs_reeds_g = {
    class: 'reeds',
  },
  fields__ = ['aria-label', 'onClick'],
  attrs_answer_v = {
    class: 'answer',
  },
  attrs_waiting_y = {
    key: 1,
    class: 'waiting',
  },
  BambooOracle = defineComponent({
    __name: 'BambooOracle',
    setup() {
      let { collect } = useKeepsake(),
        b = [
          ['边角签', '往两头瞧瞧', '只剩一个数的时候，你的程序能停下来吗？我在这儿丢过两次分。'],
          [
            '留白签',
            '先空上一行',
            '把那句很聪明的写法挡住，跟同桌讲一遍你想做的事。讲到一半卡住的地方，圈一下。',
          ],
          ['回头签', '留着旧答案', '别急着删。把错的那份和新的并在一起，找一组让它俩吵起来的输入。'],
          [
            '松风签',
            '给脑子透点气',
            '沿走廊走一圈。回来先读题目最后一行。真的，我有一回连输出要求都看反了。',
          ],
          ['小石签', '拆到刚好能算', '把十万换成五，拿五枚硬币走一遍流程。还能再少一枚吗？'],
          [
            '结伴签',
            '换个人来问',
            '把笔递给最安静的那个人。上次他只说了句「可它们一样大啊」，整组都醒了。',
          ],
          [
            '月下签',
            '慢一点也算数',
            '关掉倒计时，先写个慢得离谱、你很确定它算得对的版本。等会儿就能拿它当裁判。',
          ],
          ['听雨签', '先听完再说', '今天忍住不报答案。等别人把思路讲完，记下一处跟你走得不同的岔口。'],
          ['收灯签', '合上本子之前', '给明天的自己留句话。别只写「再看看」，你明天也不知道要看哪。'],
        ],
        x = ref(-1),
        S = ref(-1),
        C = [0, 0, 0]
      function w(e) {
        S.value = e
        x.value = e + (C[e]++ % 3) * 3
        collect()
      }
      return (ctx, cache) => (
        openBlock(),
        createElementBlock('div', attrs_hill_m, [
          (cache[3] ||= createElementVNode(Fragment, null, [
            createElementVNode(
              'svg',
              {
                class: 'ranges',
                viewBox: '0 0 1400 440',
                preserveAspectRatio: 'none',
                'aria-hidden': 'true',
              },
              [
                createElementVNode(
                  'path',
                  {
                    fill: '#234e56',
                    d: 'm0 196 183 106 142-12 133-49 109 38 90-25 144 19 151-50 93 13 152-108 50 20 81-56 72 10v338H0Z',
                  },
                  null,
                ),
                createElementVNode(
                  'path',
                  {
                    fill: '#153d47',
                    d: 'm0 196 156 39 115 70 97 8 80-16 139 40 138-21 20-27 35-9 81-63 63 27 204 40 201-124 71 21v259H0Z',
                  },
                  null,
                ),
                createElementVNode(
                  'path',
                  {
                    fill: '#0c303f',
                    d: 'm0 251 162 84 258 61 265-30 103-33 180-7 170-98 69 8 193-77v281H0Z',
                  },
                  null,
                ),
                createElementVNode(
                  'path',
                  {
                    fill: '#042431',
                    d: 'M0 300q124 24 271 84t443 24q350-26 441-71t245-74v177H0Z',
                  },
                  null,
                ),
                createElementVNode(
                  'g',
                  {
                    stroke: '#ddc07a',
                    'stroke-width': '1.2',
                    opacity: '.48',
                    fill: 'none',
                  },
                  [
                    createElementVNode(
                      'path',
                      {
                        d: 'M0 305q153 41 296 90t418 19m292-61 132-112 56 7 205-81M955 407q210-37 268-86t190-48M0 212l169 99 76-12',
                      },
                      null,
                    ),
                  ],
                ),
              ],
            ),
            createElementVNode(
              'div',
              {
                class: 'copy',
              },
              [
                createElementVNode('span', null, '周练散场后 · 山亭'),
                createElementVNode('h2', null, '松风签筒'),
                createElementVNode(
                  'p',
                  null,
                  '投影仪关了，还有人盯着屏幕一动不动。我把常说的几句话写到了签上。卡住了？摸一根。',
                ),
              ],
            ),
          ])),
          createElementVNode('div', attrs_shaker_h, [
            createElementVNode('div', attrs_reeds_g, [
              (openBlock(),
              createElementBlock(
                Fragment,
                null,
                renderList(['一', '二', '三'], (e, t) =>
                  createElementVNode(
                    'button',
                    {
                      key: e,
                      type: 'button',
                      'aria-label': '抽第' + e + '支签',
                      class: normalizeClass({
                        lift: S.value === t,
                      }),
                      style: normalizeStyle({
                        '--slant': (t - 1) * 18 + 'deg',
                      }),
                      onClick: () => w(t),
                    },
                    [createElementVNode('span', null, toDisplayString(['松', '竹', '月'][t]), 1)],
                    14,
                    fields__,
                  ),
                ),
                64,
              )),
            ]),
            (cache[1] ||= createElementVNode(
              'svg',
              {
                viewBox: '0 0 200 175',
                class: 'pot',
                'aria-hidden': 'true',
              },
              [
                createElementVNode('defs', null, [
                  createElementVNode(
                    'linearGradient',
                    {
                      id: 'lacquer',
                    },
                    [
                      createElementVNode(
                        'stop',
                        {
                          'stop-color': '#371a16',
                        },
                        null,
                      ),
                      createElementVNode(
                        'stop',
                        {
                          offset: '.27',
                          'stop-color': '#b74323',
                        },
                        null,
                      ),
                      createElementVNode(
                        'stop',
                        {
                          offset: '.56',
                          'stop-color': '#902914',
                        },
                        null,
                      ),
                      createElementVNode(
                        'stop',
                        {
                          offset: '1',
                          'stop-color': '#360f14',
                        },
                        null,
                      ),
                    ],
                  ),
                ]),
                createElementVNode(
                  'ellipse',
                  {
                    cx: '100',
                    cy: '157',
                    rx: '82',
                    ry: '9',
                    fill: '#0005',
                  },
                  null,
                ),
                createElementVNode(
                  'g',
                  {
                    stroke: '#e8b861',
                    'stroke-width': '1.7',
                    fill: 'url(#lacquer)',
                  },
                  [
                    createElementVNode(
                      'path',
                      {
                        d: 'M32 12q68 18 136 0l-12 132q-56 24-112 0Z',
                      },
                      null,
                    ),
                    createElementVNode(
                      'path',
                      {
                        d: 'M27 6q73 19 146 0l-2 14q-71 20-142 0ZM40 134q60 20 120 0l-1 13q-58 23-118 0Z',
                      },
                      null,
                    ),
                    createElementVNode(
                      'path',
                      {
                        d: 'm100 43 36 40-36 41-36-41z',
                        fill: '#581818',
                      },
                      null,
                    ),
                    createElementVNode(
                      'path',
                      {
                        d: 'M35 46q31 10 49 9m33 0q15 1 47-9M40 117l39 6m42 0 37-6',
                        fill: 'none',
                      },
                      null,
                    ),
                  ],
                ),
                createElementVNode(
                  'text',
                  {
                    x: '100',
                    y: '93',
                    'text-anchor': 'middle',
                    fill: '#ffdf96',
                    'font-family': 'KaiTi, serif',
                    'font-size': '31',
                  },
                  '签',
                ),
              ],
            )),
          ]),
          createElementVNode('div', attrs_answer_v, [
            x.value >= 0
              ? (openBlock(),
                createElementBlock(
                  'div',
                  {
                    key: x.value,
                    class: 'paper-strip',
                    role: 'status',
                  },
                  [
                    createElementVNode('b', null, toDisplayString(b[x.value][0]), 1),
                    createElementVNode('h3', null, toDisplayString(b[x.value][1]), 1),
                    createElementVNode('p', null, toDisplayString(b[x.value][2]), 1),
                    createElementVNode(
                      'button',
                      {
                        type: 'button',
                        onClick: (cache[0] ||= () => w(S.value)),
                      },
                      '再摇一支 ↻',
                    ),
                  ],
                ))
              : (openBlock(),
                createElementBlock('div', attrs_waiting_y, [
                  ...(cache[2] ||= [
                    createElementVNode(
                      'svg',
                      {
                        viewBox: '0 0 120 68',
                        fill: 'none',
                        stroke: 'currentColor',
                        'stroke-width': '1.2',
                        'aria-hidden': 'true',
                      },
                      [
                        createElementVNode('path', {
                          d: 'M5 60Q2 39 34 40T70 32t-4-7Q42 19 50 38t53 0m-89 8-9 15 20-2',
                        }),
                        createElementVNode('path', {
                          d: 'm91 7 2 7 7 2-7 2-2 7-2-7-7-2 7-2z',
                          fill: 'currentColor',
                        }),
                      ],
                      -1,
                    ),
                    createElementVNode('strong', null, '点一支竹签', -1),
                    createElementVNode(
                      'p',
                      null,
                      [
                        createTextVNode('三根签，各藏了三句。'),
                        createElementVNode('br'),
                        createTextVNode('抽到不合适的，扔回去再来。'),
                      ],
                      -1,
                    ),
                  ]),
                ])),
          ]),
        ])
      )
    },
  })
export default BambooOracle
</script>

<style scoped>
.hill {
  isolation: isolate;
  padding: clamp(2rem, 4cqw, 4rem) var(--side);
  color: #fff5ce;
  background: radial-gradient(at 51% 52%, #306061, #0b303d 50%, #041f2f);
  grid-template-columns: 1fr 1fr 1fr;
  align-items: center;
  gap: 3%;
  display: grid;
  position: relative;
}
.ranges {
  z-index: -1;
  opacity: 0.72;
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
}
.copy span {
  color: #f6ce82;
  letter-spacing: 0.24em;
  font: 500 0.88rem/1.5 var(--serif);
}
.copy h2 {
  font: 400 clamp(2.2rem, 4.1cqw, 4.5rem) / 1.3 var(--signature);
  margin: 0.66rem 0;
}
.copy p,
.answer p {
  font-family: var(--serif);
}
.shaker {
  width: 100%;
  height: 21rem;
  margin: auto;
  position: relative;
}
.reeds {
  justify-content: center;
  display: flex;
  position: absolute;
  inset: 2rem 0 auto;
}
.reeds button {
  width: 3.1rem;
  height: 11.8rem;
  rotate: var(--slant);
  transform-origin: 50% 85%;
  border: 0;
  padding: 0.15rem;
  position: relative;
}
.reeds button:active {
  translate: none;
}
/* The painted reed rises inside a stationary target, including the raised tip. */
.reeds button:is(:hover, :focus-visible, .lift)::before {
  content: '';
  position: absolute;
  inset: -1.55rem 0 0;
}
.reeds span {
  pointer-events: none;
  transition: translate 0.34s;
  color: #7e2514;
  width: 2.5rem;
  height: 100%;
  font: 700 1.25rem var(--serif);
  background: linear-gradient(90deg, #cc8238, #ffd392 18%, #f2b760 73%, #a75a26);
  border: 1px solid #ffca77;
  border-radius: 1.2rem 1.2rem 0.15rem 0.15rem;
  padding-top: 1.5rem;
  display: block;
  box-shadow:
    inset 0 0 0 4px #b3551c,
    inset 0 0 0 5px #e1a449;
}
.reeds button:is(:hover, :focus-visible, .lift) span {
  translate: 0 -1.55rem;
  box-shadow:
    0 0 18px #ffae4f85,
    inset 0 0 0 4px #c35e15;
}
.pot {
  pointer-events: none;
  width: 12.5rem;
  position: absolute;
  bottom: 0;
  left: 50%;
  translate: -50%;
}
.waiting {
  text-align: center;
}
.waiting svg {
  color: #f6ce82;
  width: 6.8rem;
  margin: 0 auto 0.6rem 8%;
  display: block;
}
.waiting strong {
  color: #ffdf94;
  font: 700 1.4rem var(--serif);
  letter-spacing: 0.12em;
  margin-bottom: 0.5rem;
  display: block;
}
.paper-strip {
  color: #3c2e1d;
  background: linear-gradient(97deg, #f5e4b4, #fff8df, #f2d79c);
  border-inline: 0.48rem double #ba8e4e;
  width: min(100%, 23rem);
  margin: auto;
  padding: 1.75rem 1.6rem 1rem;
  animation: 0.4s ease-out unroll-822aa093;
  rotate: 2deg;
  box-shadow: 0 1rem 2rem #0014196e;
}
.paper-strip b {
  float: right;
  writing-mode: vertical-rl;
  color: #fff9df;
  letter-spacing: 0.1em;
  background: #96351f;
  margin-left: 0.65rem;
  padding: 0.6rem 0.23rem;
  font-size: 0.83rem;
}
.paper-strip h3 {
  font: 700 1.4rem/1.6 var(--serif);
  margin-bottom: 0.7rem;
}
.paper-strip button {
  border: 0;
  color: #8a391e;
  border-bottom: 1px solid;
  border-radius: 0;
  margin-top: 0.5rem;
  padding-inline: 0;
}
@keyframes unroll-822aa093 {
  0% {
    translate: -2rem 0.5rem;
    rotate: -6deg;
  }
}
@container atelier (width<=50rem) {
  .hill {
    grid-template-columns: 0.85fr 1fr;
    gap: 1.5rem;
  }
  .copy {
    grid-column: 1/-1;
  }
  .copy h2 {
    margin: 0.3rem 0;
  }
}
@container atelier (width<=37rem) {
  .hill {
    flex-direction: column;
    align-items: stretch;
    gap: 0.8rem;
    display: flex;
  }
  .shaker {
    height: 15rem;
  }
  .reeds button {
    height: 8.1rem;
  }
  .reeds span {
    padding-top: 0.95rem;
  }
  .pot {
    width: 9.5rem;
  }
  .answer {
    min-height: 10rem;
  }
  .waiting svg {
    width: 4.5rem;
    margin: -1rem auto 0;
    rotate: 121deg;
  }
  .paper-strip {
    rotate: 0deg;
  }
}
</style>
