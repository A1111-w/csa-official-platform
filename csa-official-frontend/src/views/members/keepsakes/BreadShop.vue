<script>
// This studio retains the association’s original Vue render function.
import {
  openBlock,
  renderList,
  createElementVNode,
  createElementBlock,
  createTextVNode,
  computed,
  defineComponent,
  createCommentVNode,
  Fragment,
} from 'vue'
import { ref, normalizeClass, toDisplayString } from 'vue'
import { useKeepsake } from './context'
var attrs_bakery_h = {
    class: 'bakery',
  },
  attrs_counter_g = {
    class: 'counter',
  },
  attrs_tray__ = {
    class: 'tray',
  },
  setting_v = {
    viewBox: '0 0 172 120',
    'aria-hidden': 'true',
  },
  setting_y = {
    key: 0,
    transform: 'rotate(-9 86 60)',
    stroke: '#884720',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'stroke-width': '3',
  },
  setting_b = {
    key: 1,
    stroke: '#68492b',
    'stroke-width': '2.7',
  },
  fields_x = ['transform'],
  fields_S = ['fill'],
  setting_C = {
    key: 2,
    transform: 'rotate(7 86 61)',
    'stroke-width': '3.1',
    stroke: '#864725',
    'stroke-linejoin': 'round',
  },
  attrs_stepper_w = {
    class: 'stepper',
  },
  fields_T = ['aria-label', 'disabled', 'onClick'],
  fields_E = ['aria-label', 'disabled', 'onClick'],
  attrs_printer_D = {
    class: 'printer',
  },
  attrs_sum_O = {
    class: 'sum',
    'aria-live': 'polite',
  },
  attrs_back_note_k = {
    key: 0,
    class: 'back-note',
    role: 'status',
  },
  fields_A = ['disabled'],
  BreadShop = defineComponent({
    __name: 'BreadShop',
    setup() {
      let { collect } = useKeepsake(),
        j = [
          {
            name: '海盐卷',
            cost: 6,
            line: '最好趁热撕开。里面那个洞是黄油留下的，没偷工减料，真的。',
          },
          {
            name: '抹茶曲奇',
            cost: 4,
            line: '我把形状最圆的挑给你了。剩下那一盘刚好够我边改稿边吃。',
          },
          {
            name: '草莓吐司',
            cost: 9,
            line: '今天这颗草莓有点歪。放在靠左一点的位置，刚好像一颗心。',
          },
        ],
        M = ref([0, 0, 0]),
        N = ref(false),
        P = computed(() => j.reduce((e, t, n) => e + t.cost * M.value[n], 0)),
        F = computed(() => M.value.reduce((e, t) => e + t)),
        I = computed(() =>
          M.value.every(Boolean)
            ? '居然每样都拿了。纸袋里多塞了一张餐巾纸，开工坊时可别把草莓蹭到图纸上。'
            : F.value > 4
              ? '我猜一整桌的人都等着呢。我给你分了两个袋子，免得最底下那块被压扁。'
              : j[M.value.indexOf(Math.max(...M.value))].line,
        )
      function L(e, t) {
        M.value[e] = Math.max(0, Math.min(9, M.value[e] + t))
        N.value = false
      }
      function R() {
        if (P.value) {
          N.value = true
          collect()
        }
      }
      return (ctx, cache) => (
        openBlock(),
        createElementBlock('div', attrs_bakery_h, [
          createElementVNode('div', attrs_counter_g, [
            (cache[7] ||= createElementVNode(
              'div',
              {
                class: 'hello',
              },
              [
                createElementVNode('span', null, '书宁的纸上面包房'),
                createElementVNode('h2', null, '今天烤了什么？'),
                createElementVNode(
                  'p',
                  null,
                  '我画菜单画到一半，室友突然问能不能送到宿舍。好消息，楼下真的有店。坏消息，我这家只能给你打张小票。',
                ),
              ],
              -1,
            )),
            createElementVNode('div', attrs_tray__, [
              (openBlock(),
              createElementBlock(
                Fragment,
                null,
                renderList(j, (i, a) =>
                  createElementVNode(
                    'article',
                    {
                      key: i.name,
                    },
                    [
                      (openBlock(),
                      createElementBlock('svg', setting_v, [
                        (cache[6] ||= createElementVNode(
                          'ellipse',
                          {
                            cx: '86',
                            cy: '95',
                            rx: '72',
                            ry: '15',
                            fill: '#c98f53',
                            opacity: '.28',
                          },
                          null,
                          -1,
                        )),
                        a === 0
                          ? (openBlock(),
                            createElementBlock('g', setting_y, [
                              ...(cache[1] ||= [
                                createElementVNode(Fragment, null, [
                                  createElementVNode(
                                    'path',
                                    {
                                      d: 'M30 58Q11 68 19 102l41-18 50 5 41 8q2-37-20-44Z',
                                      fill: '#e29a3e',
                                    },
                                    null,
                                  ),
                                  createElementVNode(
                                    'path',
                                    {
                                      d: 'M37 80Q22 37 68 39l30-3q38-10 41 38l-26 16q-27-17-53 1Z',
                                      fill: '#f8b64e',
                                    },
                                    null,
                                  ),
                                  createElementVNode(
                                    'path',
                                    {
                                      d: 'M56 41Q68 12 107 28l13 16-15 47q-19 12-40-4Z',
                                      fill: '#e38a35',
                                    },
                                    null,
                                  ),
                                  createElementVNode(
                                    'path',
                                    {
                                      d: 'M41 56q4-9 11-8m18-4q9-12 26-7m23 4 9 10',
                                      stroke: '#ffdd89',
                                      'stroke-width': '6',
                                      fill: 'none',
                                    },
                                    null,
                                  ),
                                  createElementVNode(
                                    'path',
                                    {
                                      d: 'M89 52h3m-15 7 3-2m12 12 3 2m-16 5 4-2m33-11 3 1m-70 1 3-1',
                                      stroke: '#fffacf',
                                      'stroke-width': '4',
                                    },
                                    null,
                                  ),
                                ]),
                              ]),
                            ]))
                          : a === 1
                            ? (openBlock(),
                              createElementBlock('g', setting_b, [
                                (openBlock(),
                                createElementBlock(
                                  Fragment,
                                  null,
                                  renderList(
                                    [
                                      'translate(43 68) rotate(-12)',
                                      'translate(121 66) rotate(22)',
                                      'translate(78 47)',
                                    ],
                                    (e, t) =>
                                      createElementVNode(
                                        'g',
                                        {
                                          key: e,
                                          transform: e,
                                        },
                                        [
                                          (cache[2] ||= createElementVNode(
                                            'circle',
                                            {
                                              cy: '6',
                                              r: '36',
                                              fill: '#757637',
                                            },
                                            null,
                                            -1,
                                          )),
                                          createElementVNode(
                                            'circle',
                                            {
                                              r: '36',
                                              fill: t === 2 ? '#b4bd54' : '#a1ae45',
                                            },
                                            null,
                                            8,
                                            fields_S,
                                          ),
                                          (cache[3] ||= createElementVNode(
                                            'circle',
                                            {
                                              r: '29',
                                              fill: 'none',
                                              stroke: '#dfe588',
                                              'stroke-dasharray': '4 4',
                                            },
                                            null,
                                            -1,
                                          )),
                                          (cache[4] ||= createElementVNode(
                                            'path',
                                            {
                                              d: 'm-17-17 8-1 3 6-9 3Zm20 6 11-4 4 8-10 2Zm-14 20 7-2 4 7-9 2Zm18 5 6-4 3 6-7 3Z',
                                              fill: '#724324',
                                            },
                                            null,
                                            -1,
                                          )),
                                        ],
                                        8,
                                        fields_x,
                                      ),
                                  ),
                                  64,
                                )),
                              ]))
                            : (openBlock(),
                              createElementBlock('g', setting_C, [
                                ...(cache[5] ||= [
                                  createElementVNode(Fragment, null, [
                                    createElementVNode(
                                      'path',
                                      {
                                        d: 'M32 50q-8-44 54-41t52 39l1 43q-49 22-105 13Z',
                                        fill: '#d18a40',
                                      },
                                      null,
                                    ),
                                    createElementVNode(
                                      'path',
                                      {
                                        d: 'M24 53Q11 14 68 14q64 0 52 37l1 55H25Z',
                                        fill: '#ffca7a',
                                      },
                                      null,
                                    ),
                                    createElementVNode(
                                      'path',
                                      {
                                        d: 'M36 57q-13-32 31-33 48 0 44 40v31H35Z',
                                        fill: '#fff2c9',
                                        stroke: '#be6e36',
                                      },
                                      null,
                                    ),
                                    createElementVNode(
                                      'path',
                                      {
                                        d: 'M47 55q5-18 26-10 37-13 26 21-10 17-25 21-24-8-27-32Z',
                                        fill: '#ef6451',
                                        stroke: '#a23639',
                                      },
                                      null,
                                    ),
                                    createElementVNode(
                                      'path',
                                      {
                                        d: 'm53 36 16 4 4-13 4 13 16-5-9 12 8 7-18-5-11 7 1-8Z',
                                        fill: '#74a361',
                                        stroke: '#366742',
                                      },
                                      null,
                                    ),
                                    createElementVNode(
                                      'path',
                                      {
                                        d: 'M59 56v4m14 0v3m13-6v4m-18 9v4m12-5v4',
                                        stroke: '#fff4a8',
                                      },
                                      null,
                                    ),
                                  ]),
                                ]),
                              ])),
                      ])),
                      createElementVNode('h3', null, toDisplayString(i.name), 1),
                      createElementVNode('span', null, '¥ ' + toDisplayString(i.cost), 1),
                      createElementVNode('div', attrs_stepper_w, [
                        createElementVNode(
                          'button',
                          {
                            type: 'button',
                            'aria-label': '减一份' + i.name,
                            disabled: !M.value[a],
                            onClick: () => L(a, -1),
                          },
                          '−',
                          8,
                          fields_T,
                        ),
                        createElementVNode('b', null, toDisplayString(M.value[a]), 1),
                        createElementVNode(
                          'button',
                          {
                            type: 'button',
                            'aria-label': '加一份' + i.name,
                            disabled: M.value[a] === 9,
                            onClick: () => L(a, 1),
                          },
                          '＋',
                          8,
                          fields_E,
                        ),
                      ]),
                    ],
                  ),
                ),
                64,
              )),
            ]),
          ]),
          createElementVNode('div', attrs_printer_D, [
            createElementVNode(
              'div',
              {
                class: normalizeClass([
                  'receipt',
                  {
                    printed: N.value,
                  },
                ]),
              },
              [
                (cache[10] ||= createElementVNode('h3', null, '烘焙小票', -1)),
                (cache[11] ||= createElementVNode('span', null, '纸上营业 · 无需付款', -1)),
                createElementVNode('ul', null, [
                  (openBlock(),
                  createElementBlock(
                    Fragment,
                    null,
                    renderList(j, (e, t) =>
                      createElementVNode(
                        'li',
                        {
                          key: t,
                        },
                        [
                          createElementVNode(
                            'span',
                            null,
                            toDisplayString(e.name) + ' × ' + toDisplayString(M.value[t]),
                            1,
                          ),
                          createElementVNode(
                            'b',
                            null,
                            '¥ ' + toDisplayString(M.value[t] * e.cost) + '.00',
                            1,
                          ),
                        ],
                      ),
                    ),
                    64,
                  )),
                ]),
                createElementVNode('div', attrs_sum_O, [
                  createElementVNode('span', null, toDisplayString(F.value) + ' 件', 1),
                  createElementVNode('strong', null, '¥ ' + toDisplayString(P.value) + '.00', 1),
                ]),
                N.value
                  ? (openBlock(),
                    createElementBlock('p', attrs_back_note_k, [
                      createTextVNode(toDisplayString(I.value), 1),
                      (cache[8] ||= createElementVNode('br', null, null, -1)),
                      (cache[9] ||= createTextVNode('— 书宁', -1)),
                    ]))
                  : createCommentVNode('', true),
                N.value
                  ? (openBlock(),
                    createElementBlock(
                      'button',
                      {
                        key: 2,
                        type: 'button',
                        class: 'again',
                        onClick: (cache[0] ||= () => {
                          M.value = [0, 0, 0]
                          N.value = false
                        }),
                      },
                      '重新装袋 ↻',
                    ))
                  : (openBlock(),
                    createElementBlock(
                      'button',
                      {
                        key: 1,
                        type: 'button',
                        class: 'print',
                        disabled: !F.value,
                        onClick: R,
                      },
                      '打出小票',
                      8,
                      fields_A,
                    )),
              ],
              2,
            ),
          ]),
        ])
      )
    },
  })
export default BreadShop
</script>

<style scoped>
.bakery {
  padding: clamp(3rem, 5.5cqw, 5rem) var(--side) 3rem;
  color: #fff7dd;
  background:
    repeating-linear-gradient(0deg, #ffefc40d 0 1rem, #0000 1rem 2rem),
    repeating-linear-gradient(90deg, #ffefc40d 0 1rem, #0000 1rem 2rem), #154539;
  grid-template-columns: 1.95fr 1fr;
  align-items: center;
  gap: 6%;
  display: grid;
  position: relative;
}
.bakery:before {
  content: "";
  background: repeating-linear-gradient(90deg, #da724e 0 2rem, #ffedc2 2rem 4rem);
  height: 1.55rem;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  -webkit-mask: radial-gradient(1rem at 50% calc(100% - 1rem), #000 98%, #0000) bottom/2rem 100% repeat-x;
  mask: radial-gradient(1rem at 50% calc(100% - 1rem), #000 98%, #0000) bottom/2rem 100% repeat-x;
}
.hello span {
  color: #ffdd8f;
  letter-spacing: 0.17em;
  font-weight: 700;
}
h2 {
  margin: 0.58rem 0 0.9rem;
}
.tray {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.8rem;
  margin-top: 1.45rem;
  display: grid;
}
.tray article {
  color: #512d17;
  background: #ffebc1;
  border-radius: 4.6rem 4.6rem 0.75rem 0.75rem;
  flex-direction: column;
  align-items: center;
  padding: 1rem 0.5rem;
  display: flex;
  box-shadow: 0 4px #b47e3d;
}
.tray svg {
  width: min(92%, 10rem);
  margin-bottom: 0.5rem;
  transition: rotate 0.22s;
}
.tray article:hover svg {
  rotate: -6deg;
}
.tray h3 {
  font-size: 1.03rem;
}
.tray article > span {
  color: #904526;
  margin-top: 0.22rem;
  font-weight: 700;
}
.stepper,
.sum,
.receipt li {
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  display: flex;
}
.stepper {
  gap: 0.4rem;
  margin-top: 0.7rem;
}
.stepper button {
  color: #23402b;
  background: #fff9e8;
  border-radius: 50%;
  min-width: 40px;
  min-height: 40px;
  padding: 0;
  font-size: 1.1rem;
}
.stepper b {
  text-align: center;
  min-width: 1rem;
}
.printer {
  align-self: center;
  padding: 1.2rem 1rem 0;
  position: relative;
}
.printer:before {
  content: "";
  background: #14271f;
  border: 2px solid #7d9c7b;
  border-radius: 1.5rem;
  height: 2rem;
  position: absolute;
  inset: 0 0 auto;
  box-shadow:
    inset 0 0 0 0.55rem #426b58,
    0 5px 6px #0119107a;
}
.receipt {
  color: #342e22;
  text-align: center;
  filter: drop-shadow(5px 10px 7px #0117104d);
  background: #fff8e8;
  padding: 2rem clamp(1.1rem, 2cqw, 2.2rem);
  font: 500 0.94rem/1.6 monospace;
  position: relative;
}
.receipt:after {
  content: "";
  background-color: #0000;
  background-image:
    linear-gradient(135deg, #fff8e8 6px, #0000 6px), linear-gradient(-135deg, #fff8e8 6px, #0000 6px);
  background-position:
    0 0,
    0 0;
  background-repeat: repeat, repeat;
  background-size: 12px;
  background-attachment: scroll, scroll;
  background-origin: padding-box, padding-box;
  background-clip: border-box, border-box;
  height: 10px;
  position: absolute;
  top: calc(100% - 1px);
  left: 0;
  right: 0;
}
.receipt.printed {
  animation: 0.45s ease-out print-out-f9918bea;
}
@keyframes print-out-f9918bea {
  0% {
    clip-path: inset(0 0 46%);
  }
  to {
    clip-path: inset(0 0 -5%);
  }
}
.receipt h3 {
  letter-spacing: 0.18em;
  font-size: 1.4rem;
}
.receipt > span {
  font-size: 0.82rem;
}
.receipt ul {
  border-block: 1px dashed;
  margin: 0.95rem 0;
  padding: 0.8rem 0;
}
.receipt li {
  padding: 0.28rem 0;
}
.sum {
  font-size: 1.1rem;
}
.back-note {
  text-align: left;
  color: #8a3b23;
  font: 600 1rem/1.8 var(--serif);
  margin-top: 1rem;
}
.receipt button {
  width: 100%;
  margin-top: 1rem;
}
.print {
  color: #fff3ce;
  background: #175345;
}
@container atelier (width<=58rem) {
  .bakery {
    grid-template-columns: 1fr;
    gap: 2.4rem;
  }
  .printer {
    justify-self: center;
    width: min(100%, 27rem);
  }
}
@container atelier (width<=31rem) {
  .tray {
    flex-direction: column;
    display: flex;
  }
  .tray article {
    border-radius: 1rem;
    grid-template-columns: 24% 1fr auto;
    gap: 0 0.5rem;
    padding: 0.6rem;
    display: grid;
  }
  .tray svg {
    grid-row: 1/3;
    margin: 0;
  }
  .tray h3 {
    font-size: 0.94rem;
  }
  .stepper {
    grid-area: 1/3/3;
    gap: 0.16rem;
    margin: 0;
  }
}
</style>
