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
import { vModelText } from 'vue'
import { useKeepsake } from './context'
import { morseTimes, morseCode } from './rules'
var attrs_booth_b = {
    class: 'booth',
  },
  attrs_radio_x = {
    class: 'radio',
  },
  attrs_scope_S = {
    class: 'scope',
  },
  attrs_station_C = {
    class: 'station',
  },
  setting_w = {
    width: '100%',
    height: '78',
    viewBox: '0 0 500 78',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
  },
  fields_T = ['transform'],
  fields_E = ['x', 'width'],
  fields_D = ['transform'],
  setting_O = {
    'aria-label': '摩斯电码',
  },
  attrs_dial_k = {
    class: 'dial',
  },
  fields_A = ['disabled'],
  attrs_operator_j = {
    class: 'operator',
  },
  fields_M = ['aria-invalid'],
  attrs_quick_N = {
    class: 'quick',
  },
  fields_P = ['onClick'],
  attrs_reply_F = {
    class: 'reply',
    role: 'status',
  },
  MorseRadio = defineComponent({
    __name: 'MorseRadio',
    setup() {
      let { collect, still } = useKeepsake(),
        L = ref('CSA'),
        R = computed(() => /^[a-zA-Z0-9 ]{1,10}$/.test(L.value) && !!L.value.trim()),
        z = computed(() => (R.value ? morseCode(L.value) : '')),
        B = computed(() => morseTimes(L.value)),
        V = computed(() => {
          let e = 0
          return B.value.map(t => {
            let n = e
            return (
              (e += Math.abs(t)),
              {
                x: n,
                length: Math.abs(t),
                high: t > 0,
              }
            )
          })
        }),
        H = computed(() => B.value.reduce((e, t) => e + Math.abs(t), 0)),
        U = ref(0),
        W = ref(false),
        G = ref(''),
        K = computed(
          () => W.value && V.value.some(e => e.high && e.x <= U.value && U.value < e.x + e.length),
        ),
        q = 0
      function J() {
        cancelAnimationFrame(q)
        W.value = false
        U.value = 0
        G.value = ''
      }
      function Y() {
        if ((J(), !R.value)) return
        if ((collect(), still.value)) {
          G.value = '电文已译好，动效暂停中。'
          return
        }
        W.value = true
        G.value = '本机发报中…'
        let e = performance.now()
        function t(n) {
          U.value = Math.min(H.value, Math.max(0, n - e) / 145)
          if (U.value < H.value) {
            q = requestAnimationFrame(t)
          } else {
            W.value = false
            G.value = '收到了。最后一声落下，频道还给你。'
          }
        }
        q = requestAnimationFrame(t)
      }
      return (
        watch(L, J),
        watch(still, e => {
          if (e && W.value) {
            J()
          }
        }),
        onBeforeUnmount(J),
        (n, i) => (
          openBlock(),
          createElementBlock('div', attrs_booth_b, [
            createElementVNode('div', attrs_radio_x, [
              (i[5] ||= createElementVNode(
                'div',
                {
                  class: 'label',
                },
                [
                  createElementVNode('i'),
                  createTextVNode(' PN \xA0 / \xA0 CW–04 '),
                  createElementVNode('span', null, '短波发报机'),
                  createTextVNode(),
                  createElementVNode('i'),
                ],
                -1,
              )),
              createElementVNode('div', attrs_scope_S, [
                createElementVNode('div', attrs_station_C, [
                  (i[2] ||= createElementVNode('span', null, '接收 · 本机', -1)),
                  createElementVNode('span', null, toDisplayString(H.value) + ' 格', 1),
                ]),
                (openBlock(),
                createElementBlock('svg', setting_w, [
                  (i[3] ||= createElementVNode(
                    'path',
                    {
                      stroke: '#68f7be66',
                      d: 'M0 58h500',
                    },
                    null,
                    -1,
                  )),
                  H.value && R.value
                    ? (openBlock(),
                      createElementBlock(
                        Fragment,
                        {
                          key: 0,
                        },
                        [
                          createElementVNode(
                            'g',
                            {
                              transform: 'scale(' + 500 / H.value + ' 1)',
                            },
                            [
                              (openBlock(true),
                              createElementBlock(
                                Fragment,
                                null,
                                renderList(
                                  V.value,
                                  t => (
                                    openBlock(),
                                    createElementBlock(
                                      Fragment,
                                      {
                                        key: t.x,
                                      },
                                      [
                                        t.high
                                          ? (openBlock(),
                                            createElementBlock(
                                              'rect',
                                              {
                                                key: 0,
                                                x: t.x,
                                                y: '18',
                                                width: t.length,
                                                height: '40',
                                                fill: '#82f5b933',
                                                stroke: '#91ffcb',
                                                'stroke-width': '2',
                                                'vector-effect': 'non-scaling-stroke',
                                              },
                                              null,
                                              8,
                                              fields_E,
                                            ))
                                          : createCommentVNode('', true),
                                      ],
                                      64,
                                    )
                                  ),
                                ),
                                128,
                              )),
                            ],
                            8,
                            fields_T,
                          ),
                          W.value
                            ? (openBlock(),
                              createElementBlock(
                                'path',
                                {
                                  key: 0,
                                  transform: 'translate(' + (U.value * 500) / H.value + ' 0)',
                                  d: 'M0 1V77',
                                  stroke: '#ffd070',
                                  'stroke-width': '3',
                                },
                                null,
                                8,
                                fields_D,
                              ))
                            : createCommentVNode('', true),
                        ],
                        64,
                      ))
                    : createCommentVNode('', true),
                ])),
                createElementVNode('output', setting_O, toDisplayString(z.value || '等待电文'), 1),
              ]),
              createElementVNode('div', attrs_dial_k, [
                (i[4] ||= createElementVNode(
                  'div',
                  {
                    class: 'speaker',
                    'aria-hidden': 'true',
                  },
                  null,
                  -1,
                )),
                createElementVNode(
                  'span',
                  {
                    class: normalizeClass([
                      'lamp',
                      {
                        lit: K.value,
                      },
                    ]),
                    'aria-hidden': 'true',
                  },
                  null,
                  2,
                ),
                createElementVNode(
                  'button',
                  {
                    type: 'button',
                    disabled: !R.value,
                    onClick: (i[0] ||= () => (W.value ? J() : Y())),
                  },
                  toDisplayString(W.value ? '停止发送' : '发送信号'),
                  9,
                  fields_A,
                ),
              ]),
            ]),
            createElementVNode('section', attrs_operator_j, [
              (i[6] ||= createElementVNode('span', null, '联调间 \xA0 / \xA0 值班手记', -1)),
              (i[7] ||= createElementVNode('h2', null, '听见请敲两下', -1)),
              (i[8] ||= createElementVNode(
                'p',
                null,
                '小时候我和同桌拿笔帽敲桌子，短的是点，长的是划。有一次他敲了整整半节课。翻译完就俩字母，GG。',
                -1,
              )),
              (i[9] ||= createElementVNode(
                'label',
                {
                  for: 'telegram',
                },
                '电文',
                -1,
              )),
              withDirectives(
                createElementVNode(
                  'input',
                  {
                    id: 'telegram',
                    'onUpdate:modelValue': (i[1] ||= e => (L.value = e)),
                    type: 'text',
                    maxlength: '10',
                    autocomplete: 'off',
                    spellcheck: 'false',
                    'aria-describedby': 'telegram-guide',
                    'aria-invalid': !R.value,
                  },
                  null,
                  8,
                  fields_M,
                ),
                [[vModelText, L.value]],
              ),
              (i[10] ||= createElementVNode(
                'p',
                {
                  id: 'telegram-guide',
                },
                '输入 1 到 10 个英文字母、数字或空格。信号只在这台机器的屏幕上播放。',
                -1,
              )),
              createElementVNode('div', attrs_quick_N, [
                (openBlock(),
                createElementBlock(
                  Fragment,
                  null,
                  renderList(['SOS', 'CQ', 'HELLO', '73'], e =>
                    createElementVNode(
                      'button',
                      {
                        key: e,
                        type: 'button',
                        onClick: () => (L.value = e),
                      },
                      toDisplayString(e),
                      9,
                      fields_P,
                    ),
                  ),
                  64,
                )),
              ]),
              createElementVNode(
                'p',
                attrs_reply_F,
                toDisplayString(
                  R.value
                    ? G.value || '看绿色波形，一格是点，三格是划。'
                    : '换一段英文或数字试试，空白没法发报哦。',
                ),
                1,
              ),
            ]),
          ])
        )
      )
    },
  })
export default MorseRadio
</script>

<style scoped>
.booth {
  padding: clamp(2.3rem, 5cqw, 5rem) var(--side);
  color: #fff9e2;
  background: radial-gradient(at 23% 62%, #435348, #0000 68%), linear-gradient(28deg, #071715, #112323);
  grid-template-columns: 1.23fr 1fr;
  align-items: center;
  gap: 7%;
  display: grid;
}
.radio {
  background: linear-gradient(155deg, #545c50, #283837 55%, #1b2b2c);
  border: 3px solid #727661;
  border-radius: 1.4rem;
  padding: clamp(1rem, 2.3cqw, 2rem);
  box-shadow:
    inset 0 2px 3px #fff4,
    0 6px #171f21,
    0 10px #75705c,
    0 17px #1c2424,
    0 25px 20px #0005;
}
.label,
.station,
.dial,
.quick {
  align-items: center;
  gap: 1rem;
  display: flex;
}
.label {
  color: #f7dec2;
  justify-content: space-between;
  margin-bottom: 1rem;
  font: 700 0.89rem monospace;
}
.label span {
  letter-spacing: 0.2rem;
  margin-left: auto;
}
.label i {
  background: linear-gradient(38deg, #858273 40%, #101514 44% 52%, #9c9c83 56%);
  border-radius: 50%;
  width: 0.83rem;
  height: 0.83rem;
  box-shadow: 0 0 0 2px #202b25;
}
.scope {
  color: #adffce;
  background:
    repeating-linear-gradient(#0000 0 3px, #64f7860a 3px 4px), radial-gradient(#104536, #031f1f);
  border: 5px solid #121d1a;
  border-radius: 0.9rem;
  padding: 1.15rem 1.4rem;
  box-shadow:
    0 2px #7a825e,
    inset 0 0 22px #000c;
}
.station {
  justify-content: space-between;
  font: 600 0.78rem monospace;
}
.scope svg {
  filter: drop-shadow(0 0 6px #45ff94a1);
  display: block;
}
output {
  text-shadow: 0 0 8px #82fbae90;
  min-height: 2rem;
  font: 800 clamp(1rem, 1.8cqw, 1.6rem) / 1.45 monospace;
  display: block;
}
.dial {
  margin-top: 1.5rem;
}
.speaker {
  background: repeating-linear-gradient(90deg, #111d1e 0 4px, #59635c 4px 6px, #35443d 6px 10px);
  border-radius: 0.46rem;
  width: 40%;
  height: 3.3rem;
}
.lamp {
  background: #5e321c;
  border-radius: 50%;
  width: 1rem;
  height: 1rem;
  margin-left: auto;
  box-shadow:
    0 0 0 4px #121a1b,
    0 0 0 6px #7d7867;
}
.lamp.lit {
  background: #ffd791;
  box-shadow:
    0 0 0 4px #121a1b,
    0 0 0 6px #7d7867,
    0 0 26px 5px #ff9428af;
}
.dial button {
  color: #311a09;
  background: linear-gradient(#ffca75, #e7883d);
  border-color: #ffdf92;
  box-shadow:
    0 4px #8b461f,
    0 6px 0 3px #181f1e;
}
.operator > span,
.reply {
  color: #ffbd76;
}
.operator > span {
  letter-spacing: 0.12em;
  font: 600 0.9rem monospace;
}
h2 {
  margin: 0.6rem 0 1rem;
}
label {
  margin: 1rem 0 0.35rem;
  font-weight: 700;
  display: block;
}
.operator input[type="text"] {
  color: #a6ffce;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  background: #071f1c;
  border: 1px solid #629488;
  border-radius: 0.25rem;
  font: 700 1.25rem monospace;
}
#telegram-guide {
  color: #c0d4c8;
  margin: 0.5rem 0 0.7rem;
  font-size: 0.84rem;
  line-height: 1.65;
}
.quick {
  flex-wrap: wrap;
  gap: 0.5rem;
}
.quick button {
  border: 1px solid #91b4a4;
  border-radius: 0.2rem;
  padding: 0.4rem 0.8rem;
  font: 600 1rem monospace;
}
.quick button:hover {
  background: #28463f;
}
.reply {
  margin-top: 0.75rem;
  font-size: 0.94rem;
}
@container atelier (width<=48rem) {
  .booth {
    grid-template-columns: 1fr;
    align-items: stretch;
    gap: 0.6rem;
    padding-bottom: 3.4rem;
  }
  .radio {
    position: relative;
  }
  .scope {
    padding: 0.85rem;
  }
  .speaker {
    flex: 1;
  }
  .operator {
    display: contents;
  }
  .radio {
    grid-row: 4;
    margin: 0 0 1.1rem;
  }
  label,
  h2,
  .reply,
  #telegram-guide {
    margin: 0;
  }
  .label {
    gap: 0.6rem;
  }
  .label span {
    font-size: 0.8rem;
  }
}
</style>
