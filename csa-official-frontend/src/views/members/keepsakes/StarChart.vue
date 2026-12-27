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
import { vModelText } from 'vue'
import { useKeepsake } from './context'
import { chartName } from './rules'
import { useDownload, saveDrawing } from './souvenir'
var attrs_orbit_b = {
    class: 'orbit',
  },
  attrs_map_x = {
    class: 'map',
  },
  fields_S = ['aria-label'],
  setting_C = {
    fill: 'none',
    stroke: '#a5cbfb',
    'stroke-opacity': '.27',
  },
  fields_w = ['r'],
  fields_T = ['transform'],
  setting_E = {
    fill: '#c5e0ff',
  },
  fields_D = ['cx', 'cy', 'r', 'opacity'],
  fields_O = ['points'],
  fields_k = ['points'],
  fields_A = ['transform'],
  setting_j = {
    key: 0,
    r: '17',
    fill: '#332f4e',
    stroke: '#f9cd6e',
    'stroke-width': '2',
  },
  fields_M = ['fill'],
  setting_N = {
    key: 1,
    x: '17',
    y: '-16',
    fill: '#fff3b7',
    'font-family': 'monospace',
    'font-size': '15',
  },
  setting_P = {
    x: '310',
    y: '343',
    'font-family': 'serif',
    'font-size': '22',
    'text-anchor': 'middle',
    'letter-spacing': '3',
    fill: '#ffe098',
  },
  fields_F = ['aria-label', 'aria-pressed', 'onClick'],
  attrs_notebook_ne = {
    class: 'notebook',
  },
  attrs_heading_I = {
    class: 'heading',
  },
  attrs_legend_L = {
    class: 'legend',
    'aria-live': 'polite',
  },
  attrs_rename_R = {
    key: 0,
    class: 'rename',
  },
  fields_z = ['placeholder'],
  attrs_tools_B = {
    class: 'tools',
  },
  fields_V = ['disabled'],
  fields_H = ['disabled'],
  fields_U = ['disabled'],
  setting_W = {
    role: 'status',
  },
  StarChart = defineComponent({
    __name: 'StarChart',
    setup() {
      let { collect } = useKeepsake(),
        { notice, saving, download } = useDownload(),
        J = ref(),
        Y = [
          [108, 194],
          [186, 104],
          [197, 271],
          [282, 165],
          [353, 68],
          [342, 255],
          [455, 165],
          [485, 267],
          [536, 86],
        ],
        X = ref([]),
        Z = ref(''),
        Q = computed(() => (X.value.length < 3 ? '' : Z.value.trim() || chartName(X.value))),
        $ = computed(() => X.value.map(e => Y[e].join(',')).join(' ')),
        re = Array.from(
          {
            length: 154,
          },
          (e, t) => [(t * 317 + Math.sin(t) * 48 + 620) % 620, (t * 383 + Math.cos(t) * 87 + 378) % 378],
        )
      function ie(e) {
        let t = X.value.indexOf(e)
        if (t === -1) {
          X.value.push(e)
        } else {
          X.value.splice(t, 1)
        }
        if (X.value.length >= 3) {
          collect()
        }
      }
      return (
        watch([$, Z], () => {
          notice.value = ''
        }),
        (n, s) => (
          openBlock(),
          createElementBlock('div', attrs_orbit_b, [
            createElementVNode('div', attrs_map_x, [
              (openBlock(),
              createElementBlock(
                'svg',
                {
                  ref_key: 'sky',
                  ref: J,
                  viewBox: '0 0 620 378',
                  class: 'sky-chart',
                  xmlns: 'http://www.w3.org/2000/svg',
                  role: 'img',
                  'aria-label': Q.value || '尚未命名的星图',
                },
                [
                  (s[6] ||= createElementVNode(Fragment, null, [
                    createElementVNode('defs', null, [
                      createElementVNode(
                        'radialGradient',
                        {
                          id: 'deep-sky',
                          cx: '.44',
                          cy: '.36',
                          r: '.7',
                        },
                        [
                          createElementVNode(
                            'stop',
                            {
                              'stop-color': '#344fa0',
                            },
                            null,
                          ),
                          createElementVNode(
                            'stop',
                            {
                              offset: '.45',
                              'stop-color': '#112f66',
                            },
                            null,
                          ),
                          createElementVNode(
                            'stop',
                            {
                              offset: '1',
                              'stop-color': '#050f28',
                            },
                            null,
                          ),
                        ],
                      ),
                      createElementVNode(
                        'radialGradient',
                        {
                          id: 'star-aura',
                        },
                        [
                          createElementVNode(
                            'stop',
                            {
                              'stop-color': '#fff9db',
                            },
                            null,
                          ),
                          createElementVNode(
                            'stop',
                            {
                              offset: '.22',
                              'stop-color': '#8dceff',
                              'stop-opacity': '.72',
                            },
                            null,
                          ),
                          createElementVNode(
                            'stop',
                            {
                              offset: '1',
                              'stop-color': '#6eafff',
                              'stop-opacity': '0',
                            },
                            null,
                          ),
                        ],
                      ),
                    ]),
                    createElementVNode(
                      'rect',
                      {
                        width: '620',
                        height: '378',
                        fill: 'url(#deep-sky)',
                      },
                      null,
                    ),
                  ])),
                  createElementVNode('g', setting_C, [
                    (openBlock(),
                    createElementBlock(
                      Fragment,
                      null,
                      renderList([52, 103, 152, 194, 246], e =>
                        createElementVNode(
                          'circle',
                          {
                            key: e,
                            cx: '310',
                            cy: '180',
                            r: e,
                          },
                          null,
                          8,
                          fields_w,
                        ),
                      ),
                      64,
                    )),
                    (openBlock(),
                    createElementBlock(
                      Fragment,
                      null,
                      renderList(12, e =>
                        createElementVNode(
                          'path',
                          {
                            key: e,
                            d: 'M58 180H562',
                            transform: 'rotate(' + e * 15 + ' 310 180)',
                            'stroke-dasharray': '3 7',
                          },
                          null,
                          8,
                          fields_T,
                        ),
                      ),
                      64,
                    )),
                    (s[4] ||= createElementVNode(
                      'ellipse',
                      {
                        cx: '306',
                        cy: '176',
                        rx: '360',
                        ry: '98',
                        transform: 'rotate(-19 306 176)',
                      },
                      null,
                      -1,
                    )),
                  ]),
                  createElementVNode('g', setting_E, [
                    (openBlock(true),
                    createElementBlock(
                      Fragment,
                      null,
                      renderList(
                        unref(re),
                        ([t, n], r) => (
                          openBlock(),
                          createElementBlock(
                            'circle',
                            {
                              key: r,
                              cx: t,
                              cy: n,
                              r: (r % 4) * 0.4 + 0.5,
                              opacity: 0.35 + (r % 6) * 0.11,
                            },
                            null,
                            8,
                            fields_D,
                          )
                        ),
                      ),
                      128,
                    )),
                  ]),
                  (s[7] ||= createElementVNode(
                    'path',
                    {
                      d: 'M14 14H606V364H14Z',
                      stroke: '#eac778',
                      'stroke-opacity': '.66',
                      fill: 'none',
                    },
                    null,
                    -1,
                  )),
                  (s[8] ||= createElementVNode(
                    'path',
                    {
                      d: 'M8 35V8h27M585 8h27v27M8 343v27h27m550 0h27v-27',
                      stroke: '#ffe7a0',
                      'stroke-width': '2',
                      fill: 'none',
                    },
                    null,
                    -1,
                  )),
                  X.value.length > 1
                    ? (openBlock(),
                      createElementBlock(
                        'polyline',
                        {
                          key: 0,
                          points: $.value,
                          stroke: '#ffdf90',
                          'stroke-width': '8',
                          'stroke-linejoin': 'round',
                          opacity: '.16',
                          fill: 'none',
                        },
                        null,
                        8,
                        fields_O,
                      ))
                    : createCommentVNode('', true),
                  X.value.length > 1
                    ? (openBlock(),
                      createElementBlock(
                        'polyline',
                        {
                          key: 1,
                          points: $.value,
                          stroke: '#fff2bb',
                          'stroke-width': '2.7',
                          'stroke-linejoin': 'round',
                          fill: 'none',
                        },
                        null,
                        8,
                        fields_k,
                      ))
                    : createCommentVNode('', true),
                  (openBlock(),
                  createElementBlock(
                    Fragment,
                    null,
                    renderList(Y, ([t, n], r) =>
                      createElementVNode(
                        'g',
                        {
                          key: r,
                          transform: 'translate(' + t + ' ' + n + ')',
                        },
                        [
                          (s[5] ||= createElementVNode(
                            'circle',
                            {
                              r: '29',
                              fill: 'url(#star-aura)',
                            },
                            null,
                            -1,
                          )),
                          X.value.includes(r)
                            ? (openBlock(), createElementBlock('circle', setting_j))
                            : createCommentVNode('', true),
                          createElementVNode(
                            'path',
                            {
                              d: 'M0-15 3-3 14 0 3 3 0 15-3 3-14 0-3-3Z',
                              fill: X.value.includes(r) ? '#ffe08a' : '#fff',
                            },
                            null,
                            8,
                            fields_M,
                          ),
                          X.value.includes(r)
                            ? (openBlock(),
                              createElementBlock(
                                'text',
                                setting_N,
                                toDisplayString(X.value.indexOf(r) + 1),
                                1,
                              ))
                            : createCommentVNode('', true),
                        ],
                        8,
                        fields_A,
                      ),
                    ),
                    64,
                  )),
                  createElementVNode('text', setting_P, toDisplayString(Q.value || '✦ 无 名 星 图 ✦'), 1),
                  (s[9] ||= createElementVNode(
                    'text',
                    {
                      x: '30',
                      y: '42',
                      fill: '#ffe6a4',
                      'font-size': '13',
                      'font-family': 'monospace',
                      'letter-spacing': '2',
                    },
                    'CSA · 09',
                    -1,
                  )),
                ],
                8,
                fields_S,
              )),
              (openBlock(),
              createElementBlock(
                Fragment,
                null,
                renderList(Y, ([e, t], n) =>
                  createElementVNode(
                    'button',
                    {
                      key: n,
                      type: 'button',
                      class: 'star',
                      'aria-label': '星点 ' + (n + 1),
                      'aria-pressed': X.value.includes(n),
                      style: normalizeStyle({
                        left: e / 6.2 + '%',
                        top: t / 3.78 + '%',
                      }),
                      onClick: () => ie(n),
                    },
                    null,
                    12,
                    fields_F,
                  ),
                ),
                64,
              )),
            ]),
            createElementVNode('div', attrs_notebook_ne, [
              createElementVNode('div', attrs_heading_I, [
                (s[10] ||= createElementVNode('span', null, '罗昱航的观测日志', -1)),
                createElementVNode('span', null, '★ ' + toDisplayString(X.value.length) + ' / 9', 1),
              ]),
              (s[12] ||= createElementVNode('h2', null, '私人星座', -1)),
              (s[13] ||= createElementVNode(
                'p',
                null,
                '我妈看我拍的星空，说这儿有把汤勺。我对着照片转了三圈，怎么看都像学校门口那把坏掉的伞。',
                -1,
              )),
              (s[14] ||= createElementVNode(
                'p',
                null,
                '挑三颗以上的亮星，按你的顺序连起来。第一颗和最后一颗决定名字。再点一次能摘掉。',
                -1,
              )),
              createElementVNode('div', attrs_legend_L, [
                createElementVNode(
                  'strong',
                  null,
                  toDisplayString(Q.value || '还差 ' + (3 - X.value.length) + ' 颗星'),
                  1,
                ),
                createElementVNode(
                  'span',
                  null,
                  toDisplayString(X.value.length ? X.value.map(e => e + 1).join(' → ') : '从任意一颗开始'),
                  1,
                ),
              ]),
              X.value.length >= 3
                ? (openBlock(),
                  createElementBlock('label', attrs_rename_R, [
                    (s[11] ||= createTextVNode(' 自己命名 ', -1)),
                    withDirectives(
                      createElementVNode(
                        'input',
                        {
                          type: 'text',
                          'onUpdate:modelValue': (s[0] ||= e => (Z.value = e)),
                          autocomplete: 'off',
                          maxlength: '12',
                          placeholder: unref(chartName)(X.value),
                        },
                        null,
                        8,
                        fields_z,
                      ),
                      [[vModelText, Z.value]],
                    ),
                  ]))
                : createCommentVNode('', true),
              createElementVNode('div', attrs_tools_B, [
                createElementVNode(
                  'button',
                  {
                    type: 'button',
                    disabled: !X.value.length,
                    onClick: (s[1] ||= () => X.value.pop()),
                  },
                  '撤一步',
                  8,
                  fields_V,
                ),
                createElementVNode(
                  'button',
                  {
                    type: 'button',
                    disabled: !X.value.length,
                    onClick: (s[2] ||= () => {
                      X.value = []
                      Z.value = ''
                    }),
                  },
                  '重连',
                  8,
                  fields_H,
                ),
                createElementVNode(
                  'button',
                  {
                    type: 'button',
                    disabled: !Q.value || unref(saving),
                    onClick: (s[3] ||= () =>
                      unref(download)(() => unref(saveDrawing)(J.value, '我的私人星图'))),
                  },
                  '存下星图 ↓',
                  8,
                  fields_U,
                ),
              ]),
              createElementVNode('small', setting_W, toDisplayString(unref(notice)), 1),
            ]),
          ])
        )
      )
    },
  })
export default StarChart
</script>

<style scoped>
.orbit {
  padding: clamp(2.5rem, 5cqw, 5rem) var(--side);
  color: #f4f7ff;
  background: radial-gradient(at 19% 52%, #174478, #0000 59%), #061e49;
  grid-template-columns: 1.48fr 1fr;
  align-items: center;
  gap: 6%;
  display: grid;
}
.map {
  position: relative;
  box-shadow:
    0 0 0 1px #a18e5e,
    0 18px 46px #020a27a1;
}
.sky-chart {
  width: 100%;
  display: block;
}
.map .star {
  aspect-ratio: 1;
  border: 0;
  border-radius: 50%;
  width: 8%;
  min-width: 38px;
  height: auto;
  min-height: 38px;
  padding: 0;
  position: absolute;
  transform: translate(-50%, -50%);
}
.star:is(:hover, :focus-visible) {
  background: #8bdfff26;
  border: 1px solid #ffe2a1;
}
.heading,
.tools,
.legend {
  flex-wrap: wrap;
  align-items: center;
  gap: 0.62rem;
  display: flex;
}
.heading {
  letter-spacing: 0.08em;
  color: #fbd883;
  justify-content: space-between;
  font-size: 0.88rem;
}
h2 {
  margin: 0.7rem 0 1rem;
}
p + p {
  color: #bfdafa;
  margin-top: 0.75rem;
  font-size: 0.92rem;
}
.legend {
  border-block: 1px solid #f8e1a23d;
  margin: 1rem 0;
  padding-block: 1rem;
}
.legend strong {
  color: #ffdf90;
  font: 600 1.15rem var(--serif);
}
.legend span {
  color: #cde6ff;
  font: 500 0.9rem/1.5 monospace;
}
.rename {
  white-space: nowrap;
  align-items: center;
  gap: 0.9rem;
  margin-bottom: 0.8rem;
  font-size: 0.92rem;
  display: flex;
}
.rename input[type="text"] {
  color: #fff;
  background: #0a2854;
  border: 1px solid #b0d6ff91;
  border-radius: 0.25rem;
  min-width: 0;
  font-size: 1rem;
}
.rename input::placeholder {
  color: #c9dfff;
}
.tools button {
  border: 1px solid #b0d6ff8f;
  border-radius: 2px;
  font-size: 0.88rem;
}
.tools button:last-child {
  color: #071c40;
  background: #ffdf90;
}
.tools button:not(:disabled):hover {
  box-shadow: 0 0 16px #ffda7e44;
}
@container atelier (width<=54rem) {
  .orbit {
    padding: 2rem var(--side);
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  .notebook {
    display: contents;
  }
  .notebook :is(.heading, h2, p) {
    order: -1;
    margin: 0;
  }
  .legend {
    margin: 0;
    padding-block: 0.65rem;
  }
  .map {
    width: 100%;
    max-width: 40rem;
    margin: auto;
  }
}
@container atelier (width<=25rem) {
  .tools {
    gap: 0.36rem;
  }
  .tools button {
    padding: 0.38rem 0.72rem;
  }
}
</style>
