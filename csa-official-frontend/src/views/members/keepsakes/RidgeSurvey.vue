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
import { ref, toDisplayString, unref, normalizeStyle } from 'vue'
import { duration, summit } from './rules'
import { useKeepsake } from './context'
var attrs_survey_v = {
    class: 'survey',
  },
  attrs_kit_y = {
    class: 'kit',
    'aria-label': '装备',
  },
  fields_b = ['aria-pressed', 'onClick'],
  attrs_topo_x = {
    class: 'topo',
  },
  attrs_track_S = {
    class: 'track',
  },
  setting_C = {
    viewBox: '0 0 900 248',
    'aria-hidden': 'true',
  },
  fields_w = ['d'],
  fields_T = ['d'],
  fields_E = ['points'],
  fields_D = ['points'],
  fields_O = ['points'],
  fields_k = ['transform'],
  fields_A = ['d'],
  setting_j = {
    y: '-17',
    'text-anchor': 'middle',
    'font-size': '16',
    'font-weight': '800',
    fill: '#163751',
    stroke: '#f1f7f9',
    'stroke-width': '4',
    'paint-order': 'stroke',
  },
  fields_M = ['transform'],
  attrs_camps_N = {
    class: 'camps',
    'aria-label': '选择营地',
  },
  fields_P = ['aria-pressed', 'onClick'],
  setting_F = {
    role: 'status',
  },
  setting_I = {
    'aria-label': '分段用时',
  },
  RidgeSurvey = defineComponent({
    __name: 'RidgeSurvey',
    setup() {
      let { collect } = useKeepsake(),
        L = ['起步点', '乱石坡', '白桦林', '松林垭口', '观星台', '云海崖', '终点站'],
        R = [
          {
            name: '轻装',
            mins: [64, 85, 55, 71, 50, 90],
          },
          {
            name: '背上相机',
            mins: [66, 88, 60, 96, 126, 122],
          },
        ],
        z = ref(1),
        B = ref(0),
        V = computed(() => R[B.value].mins),
        H = computed(() => summit(V.value, z.value)),
        U = computed(() => Math.abs(H.value.first - H.value.second)),
        W = computed(() => H.value.best === z.value),
        G = [193, 129, 155, 89, 48, 111, 170],
        K = [820, 1210, 1050, 1450, 1705, 1320, 960],
        q = G.map((e, t) => [30 + t * 140, e]),
        J = q.map(([e, t]) => e + ',' + t).join(' ')
      function Y(e) {
        z.value = e
        if (W.value) {
          collect()
        }
      }
      return (ctx, cache) => (
        openBlock(),
        createElementBlock('div', attrs_survey_v, [
          createElementVNode('header', null, [
            (cache[0] ||= createElementVNode(
              'div',
              null,
              [
                createElementVNode('span', null, '柏川的折叠地图 \xA0 / \xA0 线路 07'),
                createElementVNode('h2', null, '山脊测绘台'),
              ],
              -1,
            )),
            (cache[1] ||= createElementVNode(
              'p',
              null,
              '上次我跟人说，沿途找个中点扎营呗。第二天多爬了两个钟头的坡，我嘴就闭上了。你来插旗，让两天走的时间尽量接近。',
              -1,
            )),
            createElementVNode('div', attrs_kit_y, [
              (openBlock(),
              createElementBlock(
                Fragment,
                null,
                renderList(R, (e, t) =>
                  createElementVNode(
                    'button',
                    {
                      key: e.name,
                      type: 'button',
                      'aria-pressed': t === B.value,
                      onClick: () => {
                        B.value = t
                        Y(z.value)
                      },
                    },
                    toDisplayString(e.name),
                    9,
                    fields_b,
                  ),
                ),
                64,
              )),
            ]),
          ]),
          createElementVNode('div', attrs_topo_x, [
            createElementVNode('div', attrs_track_S, [
              (openBlock(),
              createElementBlock('svg', setting_C, [
                (cache[4] ||= createElementVNode(Fragment, null, [
                  createElementVNode('defs', null, [
                    createElementVNode(
                      'pattern',
                      {
                        id: 'ridge-hatch',
                        width: '8',
                        height: '8',
                        patternUnits: 'userSpaceOnUse',
                      },
                      [
                        createElementVNode(
                          'path',
                          {
                            d: 'M0 8 8 0',
                            stroke: '#7594a3',
                            'stroke-width': '1.4',
                          },
                          null,
                        ),
                      ],
                    ),
                    createElementVNode(
                      'linearGradient',
                      {
                        id: 'altitude',
                        x1: '0',
                        x2: '0',
                        y1: '0',
                        y2: '1',
                      },
                      [
                        createElementVNode(
                          'stop',
                          {
                            'stop-color': '#17476a',
                          },
                          null,
                        ),
                        createElementVNode(
                          'stop',
                          {
                            offset: '1',
                            'stop-color': '#83adbc',
                          },
                          null,
                        ),
                      ],
                    ),
                  ]),
                  createElementVNode(
                    'circle',
                    {
                      cx: '725',
                      cy: '94',
                      r: '51',
                      fill: '#ffb260',
                    },
                    null,
                  ),
                  createElementVNode(
                    'path',
                    {
                      fill: '#a4c3d5',
                      d: 'm0 138 110-68 28 22 70-45 39 20 34-4 112 55 132-96 36 30 44-6 61 59 72-23 34 9 40-22 88 58v121H0Z',
                    },
                    null,
                  ),
                  createElementVNode(
                    'path',
                    {
                      fill: '#f8f6ed',
                      d: 'm463 67 62-45 36 30 44-6 22 22-36-10-23 8-28-18-9 15-10-20-19 16-1-6ZM164 75l44-28 39 20 34-4 28 18-45-10-22 9-29-20-11 11-7-6z',
                    },
                    null,
                  ),
                  createElementVNode(
                    'path',
                    {
                      fill: '#688ea6',
                      d: 'm0 131 127-23 149 76 111-135 26 53 83 7 117-43 54 44 123-5 110 45v98H0Z',
                    },
                    null,
                  ),
                ])),
                createElementVNode(
                  'path',
                  {
                    fill: 'url(#altitude)',
                    d: 'M0 210 L' + unref(J) + ' L900 169V248H0Z',
                  },
                  null,
                  8,
                  fields_w,
                ),
                createElementVNode(
                  'path',
                  {
                    fill: 'url(#ridge-hatch)',
                    d: 'M0 210 L' + unref(J) + ' L900 169V248H0Z',
                    opacity: '.48',
                  },
                  null,
                  8,
                  fields_T,
                ),
                createElementVNode(
                  'polyline',
                  {
                    points: unref(J),
                    fill: 'none',
                    stroke: '#fff',
                    'stroke-width': '9',
                    'stroke-linejoin': 'round',
                  },
                  null,
                  8,
                  fields_E,
                ),
                createElementVNode(
                  'polyline',
                  {
                    points: unref(J),
                    fill: 'none',
                    stroke: '#203e50',
                    'stroke-width': '3',
                    'stroke-dasharray': '10 6',
                  },
                  null,
                  8,
                  fields_D,
                ),
                createElementVNode(
                  'polyline',
                  {
                    points: unref(q)
                      .slice(0, z.value + 1)
                      .join(' '),
                    fill: 'none',
                    stroke: '#bb401a',
                    'stroke-width': '5',
                  },
                  null,
                  8,
                  fields_O,
                ),
                (openBlock(true),
                createElementBlock(
                  Fragment,
                  null,
                  renderList(
                    unref(q),
                    ([t, i], a) => (
                      openBlock(),
                      createElementBlock(
                        'g',
                        {
                          key: t,
                          transform: 'translate(' + t + ' ' + i + ')',
                        },
                        [
                          createElementVNode(
                            'path',
                            {
                              d: 'M0 0V' + (238 - i),
                              stroke: '#fff8',
                              'stroke-dasharray': '3 5',
                            },
                            null,
                            8,
                            fields_A,
                          ),
                          (cache[2] ||= createElementVNode(
                            'circle',
                            {
                              r: '6',
                              fill: '#fff',
                              stroke: '#1e354e',
                              'stroke-width': '2',
                            },
                            null,
                            -1,
                          )),
                          createElementVNode(
                            'text',
                            setting_j,
                            toDisplayString(a === z.value ? '' : K[a]),
                            1,
                          ),
                          a < 6
                            ? (openBlock(),
                              createElementBlock(
                                'text',
                                {
                                  key: 0,
                                  x: '70',
                                  y: '0',
                                  transform: 'translate(0 ' + (225 - i) + ')',
                                  'text-anchor': 'middle',
                                  'font-size': '19',
                                  'font-weight': '700',
                                  fill: '#102d43',
                                },
                                toDisplayString(V.value[a]) + '′',
                                9,
                                fields_M,
                              ))
                            : createCommentVNode('', true),
                        ],
                        8,
                        fields_k,
                      )
                    ),
                  ),
                  128,
                )),
                createElementVNode(
                  'g',
                  {
                    style: normalizeStyle({
                      translate: unref(q)[z.value][0] + 'px ' + unref(q)[z.value][1] + 'px',
                    }),
                    class: 'pin',
                  },
                  [
                    ...(cache[3] ||= [
                      createElementVNode(
                        'path',
                        {
                          d: 'M0 0v-43',
                          stroke: '#332818',
                          'stroke-width': '3.5',
                        },
                        null,
                        -1,
                      ),
                      createElementVNode(
                        'path',
                        {
                          d: 'M0-43 38-32 0-20Z',
                          fill: '#ed521c',
                          stroke: '#fff8e3',
                          'stroke-width': '2',
                        },
                        null,
                        -1,
                      ),
                      createElementVNode(
                        'circle',
                        {
                          r: '7',
                          fill: '#ee4c19',
                          stroke: '#fff',
                          'stroke-width': '2',
                        },
                        null,
                        -1,
                      ),
                    ]),
                  ],
                  4,
                ),
              ])),
              createElementVNode('div', attrs_camps_N, [
                (openBlock(true),
                createElementBlock(
                  Fragment,
                  null,
                  renderList(
                    L.slice(1, -1),
                    (t, n) => (
                      openBlock(),
                      createElementBlock(
                        'button',
                        {
                          key: t,
                          type: 'button',
                          'aria-pressed': z.value === n + 1,
                          onClick: () => Y(n + 1),
                        },
                        toDisplayString(t),
                        9,
                        fields_P,
                      )
                    ),
                  ),
                  128,
                )),
              ]),
            ]),
            createElementVNode('aside', null, [
              createElementVNode('span', null, '营地海拔 · ' + toDisplayString(K[z.value]) + ' 米', 1),
              createElementVNode('dl', null, [
                (openBlock(true),
                createElementBlock(
                  Fragment,
                  null,
                  renderList(
                    [H.value.first, H.value.second],
                    (t, i) => (
                      openBlock(),
                      createElementBlock(
                        'div',
                        {
                          key: i,
                        },
                        [
                          createElementVNode('dt', null, '第' + toDisplayString(i ? '二' : '一') + '天', 1),
                          createElementVNode('dd', null, toDisplayString(unref(duration)(t)), 1),
                          createElementVNode(
                            'i',
                            {
                              style: normalizeStyle({
                                width: (t * 100) / (H.value.first + H.value.second) + '%',
                              }),
                            },
                            null,
                            4,
                          ),
                        ],
                      )
                    ),
                  ),
                  128,
                )),
              ]),
              createElementVNode('div', setting_F, [
                createElementVNode('strong', null, '相差 ' + toDisplayString(U.value) + ' 分钟', 1),
                createElementVNode(
                  'p',
                  null,
                  toDisplayString(
                    W.value
                      ? '这儿最均衡。行，明天你挑路，我负责背锅。真锅，煮面那种。'
                      : H.value.first > H.value.second
                        ? '头一天太赶了。往左挪个营地试试？'
                        : '后半程有点长。第一天还能多走一段。',
                  ),
                  1,
                ),
              ]),
            ]),
          ]),
          createElementVNode('details', null, [
            createElementVNode('summary', null, [
              (cache[5] ||= createTextVNode('分段用时 ', -1)),
              createElementVNode('span', null, '· ' + toDisplayString(R[B.value].name), 1),
            ]),
            createElementVNode('ol', setting_I, [
              (openBlock(true),
              createElementBlock(
                Fragment,
                null,
                renderList(
                  V.value,
                  (t, i) => (
                    openBlock(),
                    createElementBlock(
                      'li',
                      {
                        key: L[i],
                      },
                      [
                        createElementVNode(
                          'span',
                          null,
                          toDisplayString(L[i]) + ' → ' + toDisplayString(L[i + 1]),
                          1,
                        ),
                        createElementVNode('b', null, toDisplayString(t) + ' 分钟', 1),
                      ],
                    )
                  ),
                ),
                128,
              )),
            ]),
          ]),
          (cache[6] ||= createElementVNode(
            'small',
            null,
            '图上每段标的是分钟数。背上相机，后半段要停下来拍云海。',
            -1,
          )),
        ])
      )
    },
  })
export default RidgeSurvey
</script>

<style scoped>
.survey {
  padding: clamp(2rem, 4cqw, 3.8rem) var(--side);
  color: #173751;
  background-color: #e8f0ef;
  background-image:
    linear-gradient(90deg, #2f5c7212 1px, #0000 1px), linear-gradient(#2f5c7212 1px, #0000 1px);
  background-position: 0 0;
  background-repeat: repeat;
  background-size: 23px 23px;
  background-attachment: scroll;
  background-origin: padding-box;
  background-clip: border-box;
}
header,
.topo,
.kit,
dl div {
  align-items: center;
  gap: 1rem;
  display: flex;
}
header {
  justify-content: space-between;
  gap: 3%;
}
header span,
aside span {
  color: #8d381f;
  font-size: 0.86rem;
  font-weight: 750;
}
h2 {
  letter-spacing: 0.02em;
  margin-top: 0.35rem;
}
header p {
  width: 43%;
  font-size: 0.97rem;
}
.kit {
  border: 1px solid;
  flex: none;
  gap: 0;
}
.kit button {
  border: 0;
  border-radius: 0;
}
.kit button[aria-pressed="true"] {
  color: #fff;
  background: #19374d;
}
.topo {
  gap: 1.5rem;
  margin: 1.5rem 0 0.9rem;
}
.track {
  flex: 1;
}
svg {
  width: 100%;
  display: block;
}
.pin {
  transition: translate 0.35s cubic-bezier(0.25, 0.8, 0.3, 1);
}
.camps {
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.25rem;
  margin: 0.4rem 10.5% 0;
  display: grid;
}
.camps button {
  background: #faffff;
  border-color: #7995a2;
  border-radius: 0;
  padding: 0.3rem 0.1rem;
  font-size: clamp(0.78rem, 1.2cqw, 1rem);
}
.camps button[aria-pressed="true"] {
  color: #fff;
  background: #a43714;
  border-color: #a43714;
}
aside {
  background: #fffdf3;
  border-left: 0.35rem solid #c54d29;
  width: 26%;
  min-width: 15rem;
  padding: 1.3rem;
  box-shadow: 3px 4px #a2b7bf77;
}
dl {
  margin: 0.9rem 0;
  font-size: 0.86rem;
}
dl div {
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.36rem;
  margin-top: 0.5rem;
}
dd {
  font-variant-numeric: tabular-nums;
  font-weight: 750;
}
i {
  background: #b7451e;
  min-width: 4px;
  height: 6px;
  transition: width 0.35s;
  display: block;
}
dl div + div i {
  background: #215673;
}
aside p {
  font-size: 0.9rem;
  line-height: 1.66;
}
details {
  border-block: 1px solid #17375136;
  margin: 0.45rem 0 0.8rem;
  font-size: 0.92rem;
}
summary {
  cursor: pointer;
  min-height: 44px;
  padding: 0.65rem 0.24rem;
  font-weight: 720;
  line-height: 1.6;
}
summary span {
  color: #8b3617;
}
details ol {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 23rem), 1fr));
  gap: 0.5rem 1rem;
  margin-bottom: 0.9rem;
  display: grid;
}
details li {
  background: #ffffff90;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.55rem 0.8rem;
  display: flex;
}
small {
  font-size: 0.86rem;
}
@container atelier (width<=60rem) {
  header {
    flex-wrap: wrap;
    gap: 0.9rem;
  }
  header p {
    order: 3;
    width: 100%;
  }
  .topo {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }
  aside {
    width: 100%;
    min-width: 0;
  }
  dl {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
    display: grid;
  }
  .camps {
    margin-inline: 0;
  }
}
@container atelier (width<=32rem) {
  .camps {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .camps button {
    font-size: 0.87rem;
  }
  aside {
    padding: 0.95rem;
  }
  dl {
    gap: 0.8rem;
  }
  dl div {
    grid-template-columns: 1fr;
    gap: 0.2rem;
    display: grid;
  }
}
</style>
