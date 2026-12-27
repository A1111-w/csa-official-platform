<script>
// This studio retains the association’s original Vue render function.
import {
  openBlock,
  withDirectives,
  watch,
  renderList,
  onBeforeUnmount,
  createElementVNode,
  createElementBlock,
  createTextVNode,
  computed,
  defineComponent,
  createCommentVNode,
  Fragment,
} from 'vue'
import { ref, normalizeClass, toDisplayString } from 'vue'
import { vShow } from 'vue'
import { useKeepsake } from './context'
var attrs_cinema_v = {
    class: 'cinema',
  },
  attrs_reel_y = {
    class: 'reel',
  },
  fields_b = ['aria-label', 'onClick'],
  fields_x = ['fill'],
  fields_S = ['cx', 'fill'],
  setting_C = {
    fill: '#20192b',
    stroke: '#20192b',
    'stroke-width': '3',
    'stroke-linejoin': 'round',
  },
  setting_w = {
    key: 0,
  },
  fields_T = ['transform'],
  setting_E = {
    key: 1,
  },
  setting_D = {
    key: 2,
  },
  fields_O = ['transform'],
  setting_k = {
    key: 0,
  },
  setting_A = {
    key: 1,
    transform: 'rotate(12 120 65)',
  },
  setting_j = {
    key: 2,
  },
  setting_M = {
    key: 0,
  },
  setting_N = {
    key: 1,
    d: 'm62 64 57-36v72Zm58 0 57-36v72Z',
  },
  setting_P = {
    key: 2,
  },
  attrs_projection_F = {
    class: 'projection',
  },
  attrs_subtitles_I = {
    key: 0,
    class: 'subtitles',
    'aria-live': 'polite',
  },
  setting_L = {
    key: 0,
  },
  setting_R = {
    key: 1,
  },
  MiniTheatre = defineComponent({
    __name: 'MiniTheatre',
    setup() {
      let { collect, still } = useKeepsake(),
        B = [
          {
            chapter: '开场',
            choices: [
              ['散场后', '剧场里的灯一盏盏灭了，最后一排还有个人。'],
              ['晚自习', '晚自习的铃响了，教室里只剩我和一张白纸。'],
              ['末班车', '夜班车过了第三个路口，我摸到口袋里藏着一张纸。'],
            ],
          },
          {
            chapter: '转折',
            choices: [
              ['纸飞机', '一架纸飞机偏了航，落在我膝盖上。上面写着，'],
              ['来电', '手机突然亮起来。三天前给自己定的提醒说，'],
              ['黑猫', '窗边的黑猫打了个哈欠。它居然开口了，'],
            ],
          },
          {
            chapter: '收尾',
            choices: [
              ['灯又亮了', '「先写一句试试。」我写了两个字，故事居然就接上了。'],
              ['倒带', '「刚才那段挺好，再来一遍。」我翻回第一页，这回没那么慌了。'],
              ['去吃夜宵', '「走啊，吃面去。」行吧，那道题的最后一步，是在面馆的餐巾纸上写完的。'],
            ],
          },
        ],
        V = ref([0, 0, 0]),
        H = computed(() => B.map((e, t) => e.choices[V.value[t]])),
        U = ref(-1),
        W = ref(false),
        G = 0
      function K() {
        clearInterval(G)
        U.value = -1
      }
      function q(e) {
        K()
        W.value = false
        V.value[e] = (V.value[e] + 1) % 3
      }
      function J() {
        K()
        W.value = true
        collect()
        if (!still.value) {
          U.value = 0
          G = window.setInterval(() => {
            if (U.value === 2) {
              K()
            } else {
              U.value++
            }
          }, 2350)
        }
      }
      return (
        watch(still, e => {
          if (e) {
            K()
          }
        }),
        onBeforeUnmount(K),
        (n, i) => (
          openBlock(),
          createElementBlock('div', attrs_cinema_v, [
            (i[16] ||= createElementVNode(
              'header',
              null,
              [
                createElementVNode('span', null, '予晴的口袋影院'),
                createElementVNode('h2', null, '三幕小剧场'),
                createElementVNode(
                  'p',
                  null,
                  '开头和结尾我都想好了，中间嘛……请你救个场。点每格换镜头，再放给我看。',
                ),
              ],
              -1,
            )),
            createElementVNode('div', attrs_reel_y, [
              (openBlock(true),
              createElementBlock(
                Fragment,
                null,
                renderList(
                  H.value,
                  (t, n) => (
                    openBlock(),
                    createElementBlock(
                      'button',
                      {
                        key: n,
                        class: normalizeClass([
                          'shot',
                          {
                            on: U.value === n,
                          },
                        ]),
                        type: 'button',
                        'aria-label': B[n].chapter + '，' + t[0] + '，切换镜头',
                        onClick: () => q(n),
                      },
                      [
                        (openBlock(),
                        createElementBlock(
                          'svg',
                          {
                            key: V.value[n],
                            viewBox: '0 0 240 127',
                            'aria-hidden': 'true',
                          },
                          [
                            createElementVNode(
                              'rect',
                              {
                                width: '240',
                                height: '127',
                                fill: ['#482536', '#162945', '#573653'][V.value[n]],
                              },
                              null,
                              8,
                              fields_x,
                            ),
                            createElementVNode(
                              'circle',
                              {
                                cx: [70, 160, 94][n],
                                cy: '68',
                                r: '55',
                                fill: ['#ed975e', '#a3ceec', '#eba5a9'][V.value[n]],
                              },
                              null,
                              8,
                              fields_S,
                            ),
                            (i[13] ||= createElementVNode(
                              'path',
                              {
                                d: 'M20 104h204M24 111h186M18 118h192',
                                stroke: '#fff6b454',
                              },
                              null,
                              -1,
                            )),
                            createElementVNode('g', setting_C, [
                              n === 0
                                ? (openBlock(),
                                  createElementBlock(
                                    Fragment,
                                    {
                                      key: 0,
                                    },
                                    [
                                      V.value[n] === 0
                                        ? (openBlock(),
                                          createElementBlock('g', setting_w, [
                                            (i[1] ||= createElementVNode(
                                              'path',
                                              {
                                                d: 'M0 0h89Q52 78 0 68Zm240 0h-88q59 75 88 69Z',
                                                fill: '#991f34',
                                              },
                                              null,
                                              -1,
                                            )),
                                            (openBlock(),
                                            createElementBlock(
                                              Fragment,
                                              null,
                                              renderList(6, e =>
                                                createElementVNode(
                                                  'path',
                                                  {
                                                    key: e,
                                                    transform: 'translate(' + (e * 38 - 40) + ' 0)',
                                                    d: 'M8 127v-18a15 14 0 0 1 30 0v18',
                                                  },
                                                  null,
                                                  8,
                                                  fields_T,
                                                ),
                                              ),
                                              64,
                                            )),
                                            (i[2] ||= createElementVNode(
                                              'circle',
                                              {
                                                cx: '98',
                                                cy: '72',
                                                r: '10',
                                              },
                                              null,
                                              -1,
                                            )),
                                            (i[3] ||= createElementVNode(
                                              'path',
                                              {
                                                d: 'M81 98q2-29 34 0Z',
                                              },
                                              null,
                                              -1,
                                            )),
                                          ]))
                                        : V.value[n] === 1
                                          ? (openBlock(),
                                            createElementBlock('g', setting_E, [
                                              ...(i[4] ||= [
                                                createElementVNode(
                                                  'path',
                                                  {
                                                    d: 'M25 103h190v9H25ZM40 110v17m160-17v17M133 102l27-41 12 4-19 37M46 85l27-50h36',
                                                    fill: 'none',
                                                    'stroke-width': '6',
                                                  },
                                                  null,
                                                  -1,
                                                ),
                                                createElementVNode(
                                                  'path',
                                                  {
                                                    d: 'm82 49 16-22 19 24Zm-44 50v-9h34v9z',
                                                  },
                                                  null,
                                                  -1,
                                                ),
                                              ]),
                                            ]))
                                          : (openBlock(),
                                            createElementBlock('g', setting_D, [
                                              (i[5] ||= createElementVNode(
                                                'rect',
                                                {
                                                  x: '39',
                                                  y: '42',
                                                  width: '166',
                                                  height: '60',
                                                  rx: '10',
                                                },
                                                null,
                                                -1,
                                              )),
                                              (openBlock(),
                                              createElementBlock(
                                                Fragment,
                                                null,
                                                renderList(5, e =>
                                                  createElementVNode(
                                                    'path',
                                                    {
                                                      key: e,
                                                      transform: 'translate(' + (45 + 31 * (e - 1)) + ' 0)',
                                                      d: 'M0 51h28v27H0Z',
                                                      fill: '#ffda94',
                                                    },
                                                    null,
                                                    8,
                                                    fields_O,
                                                  ),
                                                ),
                                                64,
                                              )),
                                              (i[6] ||= createElementVNode(
                                                'circle',
                                                {
                                                  cx: '76',
                                                  cy: '102',
                                                  r: '12',
                                                },
                                                null,
                                                -1,
                                              )),
                                              (i[7] ||= createElementVNode(
                                                'circle',
                                                {
                                                  cx: '172',
                                                  cy: '102',
                                                  r: '12',
                                                },
                                                null,
                                                -1,
                                              )),
                                            ])),
                                    ],
                                    64,
                                  ))
                                : n === 1
                                  ? (openBlock(),
                                    createElementBlock(
                                      Fragment,
                                      {
                                        key: 1,
                                      },
                                      [
                                        V.value[n] === 0
                                          ? (openBlock(),
                                            createElementBlock('g', setting_k, [
                                              ...(i[8] ||= [
                                                createElementVNode(
                                                  'path',
                                                  {
                                                    fill: '#fff2c7',
                                                    d: 'm41 55 159-27-66 79-26-31-19 18-5-27Z',
                                                  },
                                                  null,
                                                  -1,
                                                ),
                                                createElementVNode(
                                                  'path',
                                                  {
                                                    d: 'm84 67 116-39-92 48-19 18Z',
                                                    fill: '#e99855',
                                                  },
                                                  null,
                                                  -1,
                                                ),
                                              ]),
                                            ]))
                                          : V.value[n] === 1
                                            ? (openBlock(),
                                              createElementBlock('g', setting_A, [
                                                ...(i[9] ||= [
                                                  createElementVNode(
                                                    'rect',
                                                    {
                                                      x: '90',
                                                      y: '14',
                                                      width: '60',
                                                      height: '99',
                                                      rx: '8',
                                                    },
                                                    null,
                                                    -1,
                                                  ),
                                                  createElementVNode(
                                                    'rect',
                                                    {
                                                      x: '96',
                                                      y: '23',
                                                      width: '48',
                                                      height: '76',
                                                      fill: '#f8deb7',
                                                    },
                                                    null,
                                                    -1,
                                                  ),
                                                  createElementVNode(
                                                    'path',
                                                    {
                                                      d: 'M106 45h27m-27 9h21m-21 9h12M80 33l-9-8m-1 25H57m103-19 10-9m-6 25h14',
                                                      fill: 'none',
                                                    },
                                                    null,
                                                    -1,
                                                  ),
                                                ]),
                                              ]))
                                            : (openBlock(),
                                              createElementBlock('g', setting_j, [
                                                ...(i[10] ||= [
                                                  createElementVNode(
                                                    'path',
                                                    {
                                                      d: 'm85 76-7-47 25 16q18-6 31 0l26-16-6 49q-14 29-69-2Z',
                                                    },
                                                    null,
                                                    -1,
                                                  ),
                                                  createElementVNode(
                                                    'path',
                                                    {
                                                      d: 'M92 67q14-14 20 4Zm36 4q8-18 20-4Z',
                                                      fill: '#ffe999',
                                                    },
                                                    null,
                                                    -1,
                                                  ),
                                                  createElementVNode(
                                                    'path',
                                                    {
                                                      d: 'm97 76-40-6m36 12-35 8m86-14 37-6m-35 12 31 8',
                                                    },
                                                    null,
                                                    -1,
                                                  ),
                                                ]),
                                              ])),
                                      ],
                                      64,
                                    ))
                                  : (openBlock(),
                                    createElementBlock(
                                      Fragment,
                                      {
                                        key: 2,
                                      },
                                      [
                                        V.value[n] === 0
                                          ? (openBlock(),
                                            createElementBlock('g', setting_M, [
                                              ...(i[11] ||= [
                                                createElementVNode(
                                                  'circle',
                                                  {
                                                    cx: '120',
                                                    cy: '55',
                                                    r: '29',
                                                    fill: '#fff1a5',
                                                  },
                                                  null,
                                                  -1,
                                                ),
                                                createElementVNode(
                                                  'path',
                                                  {
                                                    d: 'M109 84h22v11h-22zm4 15h14M95 26l-9-10m68 0-9 10M80 54H63m96 0h17',
                                                  },
                                                  null,
                                                  -1,
                                                ),
                                              ]),
                                            ]))
                                          : V.value[n] === 1
                                            ? (openBlock(), createElementBlock('path', setting_N))
                                            : (openBlock(),
                                              createElementBlock('g', setting_P, [
                                                ...(i[12] ||= [
                                                  createElementVNode(
                                                    'path',
                                                    {
                                                      d: 'M61 59h118q-9 55-59 55T61 59Z',
                                                    },
                                                    null,
                                                    -1,
                                                  ),
                                                  createElementVNode(
                                                    'path',
                                                    {
                                                      d: 'M97 49c-17-10 9-17 0-29m25 29c-17-10 9-17 0-29m25 29 33-41m-23 42 37-36',
                                                      fill: 'none',
                                                      'stroke-linecap': 'round',
                                                    },
                                                    null,
                                                    -1,
                                                  ),
                                                  createElementVNode(
                                                    'path',
                                                    {
                                                      d: 'M75 77h90',
                                                      stroke: '#f1ac86',
                                                    },
                                                    null,
                                                    -1,
                                                  ),
                                                ]),
                                              ])),
                                      ],
                                      64,
                                    )),
                            ]),
                          ],
                        )),
                        createElementVNode('span', null, [
                          createElementVNode(
                            'small',
                            null,
                            '0' + toDisplayString(n + 1) + ' · ' + toDisplayString(B[n].chapter),
                            1,
                          ),
                          createElementVNode('b', null, toDisplayString(t[0]), 1),
                          (i[14] ||= createElementVNode(
                            'i',
                            {
                              'aria-hidden': 'true',
                            },
                            '↻',
                            -1,
                          )),
                        ]),
                      ],
                      10,
                      fields_b,
                    )
                  ),
                ),
                128,
              )),
            ]),
            createElementVNode('div', attrs_projection_F, [
              createElementVNode(
                'button',
                {
                  type: 'button',
                  onClick: (i[0] ||= () => (U.value >= 0 ? K() : J())),
                },
                [
                  createTextVNode(
                    toDisplayString(U.value >= 0 ? '看完整剧本' : W.value ? '再放一遍' : '放映短片') + ' ',
                    1,
                  ),
                  (i[15] ||= createElementVNode(
                    'span',
                    {
                      'aria-hidden': 'true',
                    },
                    '▶',
                    -1,
                  )),
                ],
              ),
              W.value
                ? (openBlock(),
                  createElementBlock('div', attrs_subtitles_I, [
                    (openBlock(true),
                    createElementBlock(
                      Fragment,
                      null,
                      renderList(H.value, (n, r) =>
                        withDirectives(
                          (openBlock(),
                          createElementBlock(
                            'span',
                            {
                              key: r,
                            },
                            toDisplayString(n[1]),
                            1,
                          )),
                          [[vShow, U.value < 0 || U.value === r]],
                        ),
                      ),
                      128,
                    )),
                    U.value < 0
                      ? (openBlock(),
                        createElementBlock(
                          'small',
                          setting_L,
                          '片尾彩蛋 / 摄影、灯光、演那只猫的，都是我。',
                        ))
                      : createCommentVNode('', true),
                  ]))
                : (openBlock(),
                  createElementBlock('p', setting_R, '一共能剪出 27 个版本。我先占一张前排的票。')),
            ]),
          ])
        )
      )
    },
  })
export default MiniTheatre
</script>

<style scoped>
.cinema {
  padding: clamp(2rem, 4.6cqw, 4rem) var(--side);
  color: #fff0d4;
  background:
    radial-gradient(at top, #92323d88, #2f0f20 74%),
    repeating-linear-gradient(90deg, #470e24, #671529 3%, #480f22 6%);
}
header {
  text-align: center;
}
header > span {
  letter-spacing: 0.38em;
  color: #ffcb7b;
  font-size: 0.92rem;
}
h2 {
  color: #ffde9e;
  margin: 0.45rem auto 0.8rem;
}
.reel {
  background: #170f17;
  border-block: 1px solid #bd863e87;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  margin: 1.6rem auto;
  padding: 1.65rem 0.95rem;
  display: grid;
  position: relative;
  box-shadow: 0 10px 18px #13000959;
}
.reel:before,
.reel:after {
  content: "";
  opacity: 0.84;
  background: repeating-linear-gradient(90deg, #ffdc96 0 0.65rem, #0000 0.65rem 1.5rem);
  width: 97%;
  height: 0.5rem;
  position: absolute;
  top: 0.52rem;
  left: 1.5%;
}
.reel:after {
  top: auto;
  bottom: 0.52rem;
}
.shot {
  color: inherit;
  font-family: var(--serif);
  background: #311c2b;
  border: 1px solid #8f6453;
  border-radius: 0.2rem;
  grid-template-columns: 1fr;
  gap: 0;
  padding: 0;
  display: grid;
  overflow: hidden;
}
.shot:is(:hover, .on) {
  border-color: #ffdc95;
  box-shadow: 0 0 19px #ffaa4388;
}
.shot svg {
  width: 100%;
  animation: 0.24s cut-in-ded3af01;
  display: block;
}
@keyframes cut-in-ded3af01 {
  0% {
    opacity: 0.4;
    translate: 0 6px;
  }
}
.shot span {
  align-items: center;
  gap: 0.7rem;
  width: 100%;
  padding: 0.8rem 1rem;
  display: flex;
}
.shot small {
  color: #ffbd78;
  font-size: 0.84rem;
}
.shot i {
  margin-left: auto;
  font:
    500 1.2rem system-ui,
    sans-serif;
}
.shot b {
  font-size: clamp(0.93rem, 1.4cqw, 1.2rem);
}
.projection {
  align-items: center;
  gap: 1.6rem;
  display: flex;
}
.projection button {
  color: #571923;
  font: 700 1.04rem var(--serif);
  background: linear-gradient(#ffeba8, #e2a954);
  border: 3px double;
  flex: none;
  padding: 0.7rem 1.55rem;
  box-shadow: 0 0 0 1px #ffcc74;
}
.subtitles {
  font: 600 1.03rem/1.9 var(--serif);
}
.subtitles small {
  color: #ffc677;
  font-size: 0.85rem;
  font-weight: 500;
  display: block;
}
@container atelier (width<=52rem) {
  .reel {
    gap: 0.55rem;
  }
  .shot span {
    gap: 0.28rem;
    padding: 0.5rem;
  }
  .shot small {
    display: none;
  }
}
@container atelier (width<=35rem) {
  .reel {
    grid-template-columns: 1fr;
    margin-block: 1.25rem;
    padding-inline: 0.7rem;
  }
  .shot {
    grid-template-columns: 40% 1fr;
  }
  .shot span {
    text-align: left;
    grid-template-columns: 1fr auto;
    padding-inline: 0.9rem;
    display: grid;
  }
  .shot i {
    grid-area: 1/2/3;
  }
  .shot small {
    font-size: 0.77rem;
    display: inline;
  }
  .projection {
    flex-wrap: wrap;
    gap: 1rem;
  }
}
</style>
