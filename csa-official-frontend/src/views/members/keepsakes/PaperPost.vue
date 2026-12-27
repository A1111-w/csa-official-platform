<script>
// This studio retains the association’s original Vue render function.
import {
  openBlock,
  withDirectives,
  watch,
  renderList,
  createElementVNode,
  createElementBlock,
  createTextVNode,
  computed,
  defineComponent,
  createCommentVNode,
  Fragment,
} from 'vue'
import { ref, toDisplayString, unref, normalizeStyle } from 'vue'
import { withKeys, vModelText } from 'vue'
import { useKeepsake } from './context'
import { splitLines } from './rules'
import { useDownload, saveDrawing } from './souvenir'
var attrs_desk_C = {
    class: 'desk',
  },
  attrs_letter_w = {
    class: 'letter',
  },
  attrs_paints_T = {
    class: 'paints',
  },
  fields_E = ['aria-pressed', 'onClick'],
  attrs_send_D = {
    class: 'send',
  },
  fields_O = ['disabled'],
  fields_k = ['disabled'],
  setting_A = {
    role: 'status',
  },
  attrs_airmail_j = {
    class: 'airmail',
  },
  fields_M = ['fill'],
  fields_N = ['fill'],
  fields_P = ['fill'],
  fields_F = ['fill'],
  fields_I = ['y'],
  setting_L = {
    x: '44',
    y: '322',
    'font-size': '13',
    'letter-spacing': '2',
    fill: '#7d5744',
  },
  setting_R = {
    key: 0,
    transform: 'translate(442 271) rotate(-14)',
    stroke: '#b03b25',
    fill: 'none',
    'stroke-width': '2',
  },
  setting_z = {
    key: 1,
    x: '400',
    y: '228',
    width: '84',
    height: '84',
    fill: 'none',
    stroke: '#bd9073',
    'stroke-dasharray': '4 2',
  },
  PaperPost = defineComponent({
    __name: 'PaperPost',
    setup() {
      let { collect } = useKeepsake(),
        { notice, saving, download } = useDownload(),
        U = [
          {
            name: '橘子海',
            sky: '#ffcab3',
            sun: '#fff0a5',
            sea: '#397d8d',
            shade: '#25536a',
          },
          {
            name: '青梅雨',
            sky: '#aad6cb',
            sun: '#fff9d2',
            sea: '#41887e',
            shade: '#195960',
          },
          {
            name: '紫苏夜',
            sky: '#71699f',
            sun: '#fbe8d6',
            sea: '#433f73',
            shade: '#252852',
          },
        ],
        W = ref('下次下雨，分你一半屋檐。'),
        G = ref(0),
        K = computed(() => U[G.value]),
        q = ref(false),
        J = ref(),
        Y = computed(() => splitLines(W.value))
      watch([W, G], () => {
        q.value = false
        notice.value = ''
      })
      function X() {
        if (W.value.trim()) {
          q.value = true
          collect()
        }
      }
      return (ctx, cache) => (
        openBlock(),
        createElementBlock('div', attrs_desk_C, [
          createElementVNode('div', attrs_letter_w, [
            (cache[2] ||= createElementVNode(
              'header',
              null,
              [
                createElementVNode('span', null, '祎珊收发室'),
                createElementVNode('span', null, '寄往 · 下一次见面'),
              ],
              -1,
            )),
            (cache[3] ||= createElementVNode('h2', null, '纸鹤邮局', -1)),
            (cache[4] ||= createElementVNode(
              'p',
              null,
              '一张纸，折两下是只小鸟，摊平了还能写字。给未来的自己捎句话吧。嫌肉麻的话，就写「记得带伞」。',
              -1,
            )),
            createElementVNode('div', attrs_paints_T, [
              (openBlock(),
              createElementBlock(
                Fragment,
                null,
                renderList(U, (e, t) =>
                  createElementVNode(
                    'button',
                    {
                      key: e.name,
                      type: 'button',
                      'aria-pressed': t === G.value,
                      onClick: () => (G.value = t),
                    },
                    [
                      createElementVNode(
                        'i',
                        {
                          style: normalizeStyle({
                            background: e.sea,
                          }),
                        },
                        null,
                        4,
                      ),
                      createTextVNode(toDisplayString(e.name), 1),
                    ],
                    8,
                    fields_E,
                  ),
                ),
                64,
              )),
            ]),
            (cache[5] ||= createElementVNode(
              'label',
              {
                for: 'note-line',
              },
              '卡片上的话',
              -1,
            )),
            withDirectives(
              createElementVNode(
                'input',
                {
                  id: 'note-line',
                  'onUpdate:modelValue': (cache[0] ||= e => (W.value = e)),
                  maxlength: '26',
                  type: 'text',
                  placeholder: '比如，记得带伞。',
                  autocomplete: 'off',
                  onKeyup: withKeys(X, ['enter']),
                },
                null,
                544,
              ),
              [[vModelText, W.value]],
            ),
            createElementVNode('div', attrs_send_D, [
              createElementVNode(
                'button',
                {
                  type: 'button',
                  class: 'stamp',
                  disabled: !W.value.trim(),
                  onClick: X,
                },
                '盖邮戳',
                8,
                fields_O,
              ),
              q.value
                ? (openBlock(),
                  createElementBlock(
                    'button',
                    {
                      key: 0,
                      type: 'button',
                      disabled: unref(saving),
                      onClick: (cache[1] ||= () =>
                        unref(download)(() => unref(saveDrawing)(J.value, '纸鹤邮局-' + K.value.name))),
                    },
                    '保存明信片 ↓',
                    8,
                    fields_k,
                  ))
                : createCommentVNode('', true),
            ]),
            createElementVNode(
              'small',
              setting_A,
              toDisplayString(
                unref(notice) ||
                  (q.value ? '盖好啦。可以存成图片，自己转交给想念的人。' : '只在这里做卡片，不联网寄送。'),
              ),
              1,
            ),
          ]),
          createElementVNode('div', attrs_airmail_j, [
            (openBlock(),
            createElementBlock(
              'svg',
              {
                ref_key: 'art',
                ref: J,
                class: 'postcard-art',
                viewBox: '0 0 540 350',
                xmlns: 'http://www.w3.org/2000/svg',
                role: 'img',
                'aria-label': '明信片预览',
              },
              [
                (cache[7] ||= createElementVNode(Fragment, null, [
                  createElementVNode('defs', null, [
                    createElementVNode(
                      'pattern',
                      {
                        id: 'post-edges',
                        width: '44',
                        height: '44',
                        patternTransform: 'rotate(35)',
                        patternUnits: 'userSpaceOnUse',
                      },
                      [
                        createElementVNode(
                          'rect',
                          {
                            width: '44',
                            height: '44',
                            fill: '#fcf3dc',
                          },
                          null,
                        ),
                        createElementVNode(
                          'rect',
                          {
                            width: '12',
                            height: '44',
                            fill: '#cc5946',
                          },
                          null,
                        ),
                        createElementVNode(
                          'rect',
                          {
                            x: '22',
                            width: '12',
                            height: '44',
                            fill: '#286475',
                          },
                          null,
                        ),
                      ],
                    ),
                  ]),
                  createElementVNode(
                    'rect',
                    {
                      width: '540',
                      height: '350',
                      fill: 'url(#post-edges)',
                    },
                    null,
                  ),
                  createElementVNode(
                    'rect',
                    {
                      x: '8',
                      y: '8',
                      width: '524',
                      height: '334',
                      fill: '#fff7e2',
                    },
                    null,
                  ),
                ])),
                createElementVNode(
                  'rect',
                  {
                    x: '22',
                    y: '22',
                    width: '496',
                    height: '183',
                    fill: K.value.sky,
                  },
                  null,
                  8,
                  fields_M,
                ),
                createElementVNode(
                  'circle',
                  {
                    cx: '373',
                    cy: '108',
                    r: '55',
                    fill: K.value.sun,
                  },
                  null,
                  8,
                  fields_N,
                ),
                (cache[8] ||= createElementVNode(
                  'g',
                  {
                    fill: '#fff9e9',
                    opacity: '.74',
                  },
                  [
                    createElementVNode('path', {
                      d: 'M52 70q0-13 19-12 11-34 45-11 19-7 27 11 22 0 25 12Z',
                    }),
                    createElementVNode('path', {
                      d: 'M338 121q20-24 48-12 8-24 37-14 8-23 23-15 22 3 25 20 17-5 33 21Z',
                    }),
                    createElementVNode('path', {
                      d: 'm273 46 2 8 8 2-8 2-2 8-2-8-8-2 8-2zM221 82l2-6 2 6 6 2-6 2-2 6-2-6-6-2z',
                    }),
                  ],
                  -1,
                )),
                createElementVNode(
                  'path',
                  {
                    fill: K.value.shade,
                    d: 'M22 145 88 110l38 14 58-20 76 32 26 5 14 8 157-15 61-8v74H22Z',
                  },
                  null,
                  8,
                  fields_P,
                ),
                createElementVNode(
                  'path',
                  {
                    fill: K.value.sea,
                    d: 'M22 152q133-6 240-1t256-5v59H22Z',
                  },
                  null,
                  8,
                  fields_F,
                ),
                (cache[9] ||= createElementVNode(Fragment, null, [
                  createElementVNode(
                    'g',
                    {
                      stroke: '#fff1c3',
                      'stroke-linecap': 'round',
                      'stroke-width': '2.4',
                      opacity: '.76',
                    },
                    [
                      createElementVNode(
                        'path',
                        {
                          d: 'M329 157h78m-42 5h54m-97 7h72m-40 5h78m-73 6h24m-43 6h99m-74 6h44M47 183h34m-6-12h27m193-9h19',
                        },
                        null,
                      ),
                    ],
                  ),
                  createElementVNode(
                    'g',
                    {
                      stroke: '#ac5c42',
                      'stroke-width': '1.4',
                      'stroke-linejoin': 'round',
                    },
                    [
                      createElementVNode(
                        'path',
                        {
                          d: 'M91 144 207 170 154 83 166 131 121 101Z',
                          fill: '#ffcd83',
                        },
                        null,
                      ),
                      createElementVNode(
                        'path',
                        {
                          d: 'm91 144 26-16 85 23 41-37 24 12-24-1-28 49-87-3Z',
                          fill: '#fff8df',
                        },
                        null,
                      ),
                      createElementVNode(
                        'path',
                        {
                          d: 'M128 171 80 88l94 55 70-61-29 92Z',
                          fill: '#fff2c6',
                        },
                        null,
                      ),
                      createElementVNode(
                        'path',
                        {
                          d: 'm128 171 46-28 41 31Z',
                          fill: '#e3955a',
                        },
                        null,
                      ),
                      createElementVNode(
                        'path',
                        {
                          d: 'm80 88 94 55-46 28z',
                          fill: '#f1ba89',
                        },
                        null,
                      ),
                    ],
                  ),
                  createElementVNode(
                    'path',
                    {
                      d: 'M43 266h311m-311 30h311',
                      stroke: '#e1c8a3',
                      fill: 'none',
                      'stroke-dasharray': '4 3',
                    },
                    null,
                  ),
                ])),
                (openBlock(true),
                createElementBlock(
                  Fragment,
                  null,
                  renderList(
                    Y.value,
                    (t, n) => (
                      openBlock(),
                      createElementBlock(
                        'text',
                        {
                          key: n,
                          x: '45',
                          y: 258 + n * 30,
                          fill: '#482f28',
                          'font-family': 'KaiTi, STKaiti, serif',
                          'font-size': '20',
                        },
                        toDisplayString(t),
                        9,
                        fields_I,
                      )
                    ),
                  ),
                  128,
                )),
                createElementVNode('text', setting_L, '纸鹤邮局 / ' + toDisplayString(K.value.name), 1),
                q.value
                  ? (openBlock(),
                    createElementBlock('g', setting_R, [
                      ...(cache[6] ||= [
                        createElementVNode(
                          'circle',
                          {
                            r: '49',
                          },
                          null,
                          -1,
                        ),
                        createElementVNode(
                          'circle',
                          {
                            r: '43',
                            'stroke-dasharray': '2 2',
                          },
                          null,
                          -1,
                        ),
                        createElementVNode(
                          'path',
                          {
                            d: 'M-25-8 25-21 0 10l-5-11ZM-5-1 25-21M-28 17h56',
                          },
                          null,
                          -1,
                        ),
                        createElementVNode(
                          'text',
                          {
                            y: '31',
                            stroke: 'none',
                            fill: '#b03b25',
                            'font-size': '12',
                            'text-anchor': 'middle',
                          },
                          '纸鹤邮局',
                          -1,
                        ),
                      ]),
                    ]))
                  : (openBlock(), createElementBlock('rect', setting_z)),
              ],
              512,
            )),
          ]),
        ])
      )
    },
  })
export default PaperPost
</script>

<style scoped>
.desk {
  padding: clamp(2.3rem, 4.5cqw, 4rem) var(--side);
  color: #59311f;
  background:
    repeating-linear-gradient(116deg, #eeaf760e 0 2px, #0000 2px 6px),
    linear-gradient(145deg, #ffedcc, #edbd93);
  grid-template-columns: 1fr 1.32fr;
  align-items: center;
  gap: 7%;
  display: grid;
}
.letter header {
  border-bottom: 1px solid #b46845;
  justify-content: space-between;
  gap: 0.5rem;
  padding-bottom: 0.75rem;
  font-size: 0.85rem;
  font-weight: 650;
  display: flex;
}
h2 {
  font: 400 clamp(2.45rem, 4.35cqw, 4.66rem) / 1.15 var(--signature);
  color: #9c301e;
  letter-spacing: 0.1em;
  margin: 1rem 0;
}
.paints,
.send {
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 1rem 0;
  display: flex;
}
.paints button {
  border: 1px solid #b88767;
  border-radius: 2rem;
  gap: 0.38rem;
  padding: 0.47rem 0.73rem;
  font-size: 0.9rem;
}
.paints button[aria-pressed="true"] {
  color: #762819;
  background: #fff8ea;
  border-color: currentColor;
}
.paints i {
  border-radius: 50%;
  width: 0.86rem;
  height: 0.86rem;
}
label {
  font-size: 0.9rem;
  font-weight: 700;
}
.letter input[type="text"] {
  font: 500 1rem var(--serif);
  color: #3c2a1b;
  background: #fff6e2;
  border: 1px solid #966346;
  border-radius: 0.2rem;
  margin-top: 0.35rem;
}
.send {
  margin-bottom: 0.5rem;
}
.send button {
  border-radius: 0.2rem;
}
.send .stamp {
  color: #fff6e2;
  background: #9f3221;
  border: 1px solid #882917;
  padding-inline: 1.6rem;
  box-shadow: 0 3px #68180b;
}
.airmail {
  position: relative;
  rotate: 4deg;
  box-shadow:
    0 19px 25px #80341342,
    2px 4px #ba6849;
}
.airmail:after {
  content: "";
  background: #f7eacdcc;
  border-inline: 1px dashed #d5b58a;
  width: 28%;
  height: 8%;
  position: absolute;
  top: -3.7%;
  left: 35%;
  rotate: -7deg;
}
.postcard-art {
  width: 100%;
  display: block;
}
@container atelier (width<=48rem) {
  .desk {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
    display: flex;
  }
  .letter {
    display: contents;
  }
  header,
  h2,
  .letter p {
    order: -2;
    margin: 0;
  }
  .airmail {
    order: -1;
    align-self: center;
    width: min(96%, 31rem);
    margin: 1rem 0;
    rotate: 2deg;
  }
  .paints,
  .send {
    margin: 0;
  }
  .paints button {
    padding: 0.42rem 0.6rem;
    font-size: 0.83rem;
  }
  .letter input[type="text"] {
    margin-top: -0.5rem;
  }
}
</style>
