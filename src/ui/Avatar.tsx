import type { ReactNode } from 'react'
import { ITEMS, type Avatar } from '../lib/avatar'

const dark = (c: string, k = 18) => `color-mix(in oklab, ${c}, #2b1d4a ${k}%)`
const INK = '#3b2f5c'
const TORSO = 'M70 132Q100 121 130 132L138 188Q100 200 62 188Z'

const TOPS: Record<string, (c: string) => ReactNode> = {
  camiseta: (c) => <><path d={TORSO} fill={c} /><path d="M86 127Q100 138 114 127" fill="none" stroke={dark(c)} strokeWidth="4" strokeLinecap="round" /></>,
  rayas: (c) => <><path d={TORSO} fill="#fff" /><g fill={c}><path d="M69 138H131L132.500 148H67.500Z" /><path d="M66 157H134L135.500 167H64.500Z" /><path d="M63 176H137L138 188Q100 200 62 188Z" /></g></>,
  corazon: (c) => <><path d={TORSO} fill={c} /><path d="M100 172C80 158 86 144 100 152C114 144 120 158 100 172Z" fill="#fff" /></>,
  sudadera: (c) => <><path d={TORSO} fill={c} /><path d="M72 131Q100 152 128 131Q116 122 100 122Q84 122 72 131Z" fill={dark(c)} /><path d="M80 168H120L126 188Q100 194 74 188Z" fill={dark(c, 10)} /><path d="M93 142V156M107 142V156" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></>,
  overol: (c) => <><path d={TORSO} fill="#fff" /><path d="M80 146H120V166L137 170L138 188Q100 200 62 188L63 170L80 166Z" fill={c} /><path d="M82 148L78 129M118 148L122 129" stroke={c} strokeWidth="8" /><circle cx="84" cy="150" r="3.500" fill="#ffd23f" /><circle cx="116" cy="150" r="3.500" fill="#ffd23f" /><rect x="90" y="154" width="20" height="12" rx="4" fill={dark(c)} /></>,
  vestido: (c) => <><path d="M72 131Q100 121 128 131L128 158L148 200Q100 214 52 200L72 158Z" fill={c} /><path d="M72 154H128V163H72Z" fill={dark(c)} /><g fill="#fff"><circle cx="78" cy="186" r="4" /><circle cx="100" cy="180" r="4" /><circle cx="122" cy="186" r="4" /></g></>,
  futbol: (c) => <><path d={TORSO} fill={c} /><path d="M88 126L100 140L112 126" fill="none" stroke="#fff" strokeWidth="5" /><text x="100" y="176" textAnchor="middle" fontSize="28" fontWeight="800" fill="#fff" fontFamily="'Baloo 2 Variable',sans-serif">10</text></>,
  chaqueta: (c) => <><path d={TORSO} fill="#fff" /><path d="M70 132L92 125L94 195Q76 194 62 188Z" fill={c} /><path d="M130 132L108 125L106 195Q124 194 138 188Z" fill={c} /><path d="M92 125L84 146L95 152M108 125L116 146L105 152" fill={dark(c)} /></>,
  traje: () => <><path d={TORSO} fill="#fff" /><path d="M70 132L90 126L99 162L96 195Q76 194 62 188Z" fill="#3b3f5c" /><path d="M130 132L110 126L101 162L104 195Q124 194 138 188Z" fill="#3b3f5c" /><path d="M96 131H104L107 160L100 169L93 160Z" fill="#e0507a" /></>,
  bata: (c) => <><path d={TORSO} fill={c} /><path d="M70 132L90 126L95 196Q76 195 60 192Z" fill="#fff" /><path d="M130 132L110 126L105 196Q124 195 140 192Z" fill="#fff" /><path d="M116 156H130V170H116Z" fill="#e7ecf7" /><path d="M121 150V160" stroke="#6db8f5" strokeWidth="3.500" strokeLinecap="round" /></>,
  dino: () => <><path d={TORSO} fill="#5cc98f" /><ellipse cx="100" cy="166" rx="23" ry="25" fill="#d8f5e4" /><path d="M84 158H116M82 168H118M85 178H115" stroke="#9fdcb9" strokeWidth="3" strokeLinecap="round" /></>,
  astronauta: () => <><path d={TORSO} fill="#f4f6fc" /><rect x="82" y="146" width="36" height="24" rx="6" fill="#cfd8ea" /><circle cx="90" cy="155" r="4" fill="#ff8a73" /><circle cx="101" cy="155" r="4" fill="#5cc98f" /><rect x="88" y="162" width="24" height="4" rx="2" fill="#6db8f5" /><path d="M64 178Q100 190 136 178" fill="none" stroke="#6db8f5" strokeWidth="5" /></>,
  polo: (c) => <><path d={TORSO} fill={c} /><path d="M84 126L100 140L116 126L112 146L100 138L88 146Z" fill="#fff" /><path d="M100 140V160" stroke={dark(c)} strokeWidth="4" /><g fill="#fff"><circle cx="100" cy="147" r="2" /><circle cx="100" cy="155" r="2" /></g></>,
  hawaiana: (c) => <><path d={TORSO} fill={c} /><path d="M88 126L100 150L112 126" fill="#fff" /><path d="M100 150V194" stroke={dark(c)} strokeWidth="2.500" />{[[78, 150, '#fff'], [120, 158, '#ffd23f'], [82, 176, '#ffd23f'], [116, 182, '#fff']].map(([x, y, k]) => <g key={String(x)}>{[0, 72, 144, 216, 288].map((t) => <ellipse key={t} cx={x} cy={Number(y) - 5} rx="3.500" ry="5" fill={String(k)} transform={`rotate(${t} ${x} ${y})`} />)}<circle cx={x} cy={y} r="2.500" fill="#e0507a" /></g>)}</>,
  cuadros: (c) => <><path d={TORSO} fill={c} /><g stroke={dark(c, 34)} strokeWidth="6" opacity=".55"><path d="M80 130L75 192M120 130L125 192M68 148H132M65 170H135" /></g><path d="M100 128V195" stroke="#fff" strokeWidth="3" /><path d="M86 126L100 138L114 126L110 144L100 138L90 144Z" fill={dark(c)} /></>,
  basquet: (c) => <><path d="M80 129Q100 146 120 129L128 134L138 188Q100 200 62 188L72 134Z" fill={c} /><path d="M80 129Q100 148 120 129" fill="none" stroke="#fff" strokeWidth="4" /><path d="M66 164L62 188M134 164L138 188" stroke="#fff" strokeWidth="5" /><text x="100" y="180" textAnchor="middle" fontSize="28" fontWeight="800" fill="#fff" fontFamily="'Baloo 2 Variable',sans-serif">23</text></>,
  sueter: (c) => <><path d={TORSO} fill={c} /><g fill="#fff" opacity=".9"><path d="M82 146L91 159L82 172L73 159Z" /><path d="M118 146L127 159L118 172L109 159Z" /></g><path d="M100 146L109 159L100 172L91 159Z" fill={dark(c, 30)} /><path d="M63 180Q100 192 137 180L138 188Q100 200 62 188Z" fill={dark(c)} /><path d="M84 126Q100 138 116 126" fill="none" stroke={dark(c)} strokeWidth="6" strokeLinecap="round" /></>,
  falda: (c) => <><path d="M70 132Q100 121 130 132L132 166H68Z" fill="#fff" /><path d="M88 128L100 138L112 128L108 146L100 138L92 146Z" fill={c} /><path d="M69 162H131L146 198Q100 210 54 198Z" fill={c} /><path d="M84 166L76 201M100 166V204M116 166L124 201" stroke={dark(c)} strokeWidth="3" /></>,
  chandal: (c) => <><path d={TORSO} fill={c} /><path d="M100 126V195" stroke="#fff" strokeWidth="3.500" /><path d="M84 126Q100 140 116 126L116 134Q100 148 84 134Z" fill={dark(c)} /><path d="M68 150L96 160M132 150L104 160" stroke="#fff" strokeWidth="6" /></>,
  medico: () => <><path d={TORSO} fill="#4db6ac" /><path d="M88 125L100 144L112 125" fill="#fff" stroke="#2f8f86" strokeWidth="3" /><path d="M84 128Q80 160 96 162M116 128Q120 150 112 156" fill="none" stroke="#3b3f5c" strokeWidth="3.500" /><circle cx="98" cy="163" r="5" fill="#cfd8ea" stroke="#3b3f5c" strokeWidth="2" /><path d="M116 166H130V180H116Z" fill="#2f8f86" /></>,
  karate: () => <><path d={TORSO} fill="#fff" /><path d="M84 126L108 168M116 126L92 160" stroke="#cdd3e6" strokeWidth="5" /><path d="M64 166H136L137 178H63Z" fill="#2b2f45" /><path d="M96 172L88 194M104 172L112 194" stroke="#2b2f45" strokeWidth="7" strokeLinecap="round" /></>,
  universitaria: (c) => <><path d={TORSO} fill={c} /><path d="M92 125H108V195H92Z" fill="#fff" /><path d="M92 126V195M108 126V195" stroke={dark(c)} strokeWidth="3" /><text x="78" y="162" textAnchor="middle" fontSize="20" fontWeight="800" fill="#ffd23f" fontFamily="'Baloo 2 Variable',sans-serif">A</text><path d="M62 182Q100 194 138 182L138 189Q100 201 62 189Z" fill="#ffd23f" /></>,
  cuero: (c) => <><path d={TORSO} fill={c} /><path d="M70 132L90 125L100 164V196Q76 196 62 188Z" fill="#33303f" /><path d="M130 132L110 125L104 164V196Q124 195 138 188Z" fill="#33303f" /><path d="M90 125L78 146L94 150M110 125L122 146L106 150" fill="#4b4759" /><path d="M102 164V195" stroke="#cfd3e0" strokeWidth="2.500" /><path d="M72 172L84 168M128 172L118 168" stroke="#cfd3e0" strokeWidth="2.500" strokeLinecap="round" /></>,
  abeja: () => <><path d={TORSO} fill="#ffd23f" /><g fill="#3b2f40"><path d="M68 142H132L133 153H67Z" /><path d="M65 164H135L136 175H64Z" /></g></>,
  oso: () => <><path d={TORSO} fill="#a9744a" /><ellipse cx="100" cy="166" rx="24" ry="25" fill="#ecd0ae" /><path d="M100 176C88 168 92 158 100 163C108 158 112 168 100 176Z" fill="#c98f66" /></>,
  heroe: (c) => <><path d={TORSO} fill={c} /><path d="M64 178Q100 190 136 178L138 188Q100 200 62 188Z" fill="#e0507a" /><path d="M64 172H136V181H64Z" fill="#ffd23f" /><polygon points={star(100, 151, 15)} fill="#ffd23f" /></>,
  princesa: (c) => <><path d="M74 132Q100 144 126 132L126 158L156 212Q100 224 44 212L74 158Z" fill={c} /><path d="M100 160L122 217Q100 220 78 217Z" fill="#fff" opacity=".5" /><path d="M74 154H126V162H74Z" fill="#ffd23f" /><g fill="#fff">{[[66, 196], [134, 196], [74, 180], [126, 180], [100, 146]].map(([x, y]) => <polygon key={x} points={star(x, y, 6)} />)}</g></>,
}
const star = (x: number, y: number, r: number) => Array.from({ length: 10 }, (_, i) => { const a = (Math.PI * i) / 5 - Math.PI / 2, q = i % 2 ? r * 0.5 : r; return `${(x + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)}` }).join(' ')
const LONG = new Set(['sudadera', 'chaqueta', 'traje', 'bata', 'dino', 'astronauta', 'cuadros', 'sueter', 'chandal', 'karate', 'universitaria', 'cuero', 'abeja', 'oso', 'heroe'])
const LEGS: Record<string, string> = { traje: '#2e3150', dino: '#5cc98f', astronauta: '#e3e8f5', medico: '#3fa399', karate: '#f4f6fc', abeja: '#3b2f40', oso: '#a9744a', cuero: '#2e3150' }
const BARE = new Set(['vestido', 'falda', 'princesa', 'basquet'])
/** Capuchas de los disfraces: sustituyen al flequillo. */
const HOOD = 'M44 92Q38 24 100 24Q162 24 156 92Q148 52 100 52Q52 52 44 92Z'
const HOODS: Record<string, ReactNode> = {
  dino: <g><path d={HOOD} fill="#5cc98f" /><g fill="#ffd23f"><path d="M72 32L78 14L90 27Z" /><path d="M92 26L100 6L108 26Z" /><path d="M110 27L122 14L128 32Z" /></g></g>,
  oso: <g><g fill="#a9744a"><circle cx="58" cy="34" r="17" /><circle cx="142" cy="34" r="17" /></g><g fill="#ecd0ae"><circle cx="58" cy="34" r="9" /><circle cx="142" cy="34" r="9" /></g><path d={HOOD} fill="#a9744a" /></g>,
  abeja: <g><path d="M82 28Q76 8 64 4M118 28Q124 8 136 4" fill="none" stroke="#3b2f40" strokeWidth="4.500" strokeLinecap="round" /><circle cx="63" cy="4" r="6.500" fill="#3b2f40" /><circle cx="137" cy="4" r="6.500" fill="#3b2f40" /><path d={HOOD} fill="#ffd23f" /><path d="M56 48Q100 20 144 48" fill="none" stroke="#3b2f40" strokeWidth="7" /></g>,
}
const BEHIND: Record<string, ReactNode> = {
  heroe: <path d="M74 134L34 206Q66 214 100 208Q134 214 166 206L126 134Z" fill="#e0507a" />,
  abeja: <g fill="#e8f6ff" stroke="#b9dcf0" strokeWidth="2.500"><ellipse cx="46" cy="146" rx="28" ry="17" transform="rotate(28 46 146)" /><ellipse cx="154" cy="146" rx="28" ry="17" transform="rotate(-28 154 146)" /></g>,
}
const SLEEVE: Record<string, string> = { traje: '#3b3f5c', bata: '#fff', dino: '#5cc98f', astronauta: '#f4f6fc', rayas: '#fff', overol: '#fff', falda: '#fff', medico: '#4db6ac', karate: '#fff', universitaria: '#f4f1ff', cuero: '#33303f', abeja: '#ffd23f', oso: '#a9744a' }

const dots = (xs: number[][], r: number) => xs.map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r={r} />)
const strips = (xs: number[], y: number, h: number, w = 11) => xs.map((x, i) => <rect key={x} x={x - w / 2} y={y} width={w} height={h + (i % 2) * 8} rx={w / 2} />)
/** Líneas de peinado sobre el color base. */
const Lines = ({ d, w = 3 }: { d: string; w?: number }) => <path d={d} fill="none" stroke="#fff" strokeWidth={w} strokeLinecap="round" opacity=".28" />
const HAIR_BACK: Record<string, ReactNode> = {
  mullet: <path d="M50 78Q40 112 46 136L58 128L68 142L80 132H120L132 142L142 128L154 136Q160 112 150 78Z" />,
  wolf: <path d="M48 66Q34 98 36 122L48 114L48 140L62 126L70 148L84 134H116L130 148L138 126L152 140L152 114L164 122Q166 98 152 66Z" />,
  bob: <path d="M46 80Q42 28 100 28Q158 28 154 80L159 120Q142 128 130 116H70Q58 128 41 120Z" />,
  hime: <path d="M45 78Q42 27 100 27Q158 27 155 78V166H45Z" />,
  ondas: <path d="M48 76Q42 28 100 28Q158 28 152 76Q166 92 155 108Q170 124 157 140Q164 160 146 166Q100 150 54 166Q36 160 43 140Q30 124 45 108Q34 92 48 76Z" />,
  capas: <path d="M48 76Q42 28 100 28Q158 28 152 76L168 118Q156 124 149 114L162 160Q142 164 134 146Q100 158 66 146Q58 164 38 160L51 114Q44 124 32 118Z" />,
  lateral: <path d="M50 78Q44 28 104 28Q160 28 154 80Q176 122 160 172Q132 176 124 140L58 110Z" />,
  rizolargo: <g>{dots([[52, 60], [44, 82], [40, 104], [44, 126], [52, 146], [148, 60], [156, 82], [160, 104], [156, 126], [148, 146], [66, 44], [134, 44], [100, 34], [82, 36], [118, 36], [68, 136], [132, 136]], 17)}</g>,
  rastas: <g>{strips([42, 53, 64, 136, 147, 158], 66, 64)}<path d="M50 80Q50 30 100 30Q150 30 150 80Z" /></g>,
  monofade: <circle cx="100" cy="20" r="14" />,
  mediacola: <g><circle cx="100" cy="24" r="14" /><path d="M47 78Q42 28 100 28Q158 28 153 78L160 158Q130 168 100 156Q70 168 40 158Z" /></g>,
  cola: <path d="M106 34Q134 -8 164 22Q188 56 170 112Q164 134 150 140Q160 96 142 62Q128 40 106 34Z" />,
  dosmonos: <g>{dots([[58, 32], [142, 32]], 19)}</g>,
  trenzas: <g>{[42, 158].map((x) => <g key={x}>{[98, 114, 130, 146].map((y, i) => <ellipse key={y} cx={x} cy={y} rx={12 - i} ry="10.500" />)}<rect x={x - 6} y="153" width="12" height="7" rx="3" fill="#ff8a73" /><path d={`M${x - 6} 160L${x} 174L${x + 6} 160Z`} /></g>)}</g>,
  africanas: <g>{strips([38, 46, 54, 62, 70, 130, 138, 146, 154, 162], 62, 92, 7.5)}{[38, 54, 70, 138, 154].map((x) => <rect key={x} x={x - 4.5} y="142" width="9" height="6" rx="2" fill="#ffd23f" />)}<path d="M50 80Q50 30 100 30Q150 30 150 80Z" /></g>,
  melena: <rect x="45" y="40" width="110" height="88" rx="42" />, largo: <path d="M47 78Q42 28 100 28Q158 28 153 78L160 158Q130 168 100 156Q70 168 40 158Z" />,
  rizos: <g>{[[52, 62], [46, 84], [54, 106], [148, 62], [154, 84], [146, 106], [66, 44], [134, 44], [100, 34], [82, 36], [118, 36]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="17" />)}</g>,
  coletas: <g><ellipse cx="38" cy="84" rx="15" ry="25" transform="rotate(18 38 84)" /><ellipse cx="162" cy="84" rx="15" ry="25" transform="rotate(-18 162 84)" /></g>,
  mono: <circle cx="100" cy="25" r="18" />, afro: <circle cx="100" cy="66" r="63" />,
}
const CAP = 'M49 84Q46 32 100 31Q154 32 151 84Q143 60 124 57Q108 66 84 58Q60 60 49 84Z'
const FADE = <path d="M49 90Q45 52 64 42L70 58Q58 68 55 90ZM151 90Q155 52 136 42L130 58Q142 68 145 90Z" opacity=".45" />
const MIDDLE = <path d="M48 94Q43 30 100 29Q157 30 152 94Q149 70 130 64Q108 57 100 42Q92 57 70 64Q51 70 48 94Z" />
const PULLED = <path d="M49 84Q46 31 100 31Q154 31 151 84Q142 52 100 47Q58 52 49 84Z" />
const HAIR_FRONT: Record<string, ReactNode> = {
  degradado: <g>{FADE}<path d="M60 62Q55 28 100 27Q145 28 140 62Q122 53 100 54Q78 53 60 62Z" /></g>,
  tupe: <g>{FADE}<path d="M60 60Q48 26 82 18Q122 2 146 26Q156 44 140 60Q126 46 100 48Q76 48 60 60Z" /><Lines d="M72 40Q88 22 116 22M84 42Q102 28 132 32" /></g>,
  atras: <g>{FADE}<path d="M58 62Q54 24 100 22Q146 24 142 62Q130 45 100 44Q70 45 58 62Z" /><Lines d="M76 45Q76 34 84 27M92 42V25M108 42V25M124 45Q124 34 116 27" /></g>,
  crop: <g>{FADE}<path d="M58 68Q52 28 100 27Q148 28 142 68L134 59L127 70L118 60L109 71L100 60L91 71L82 60L73 70L66 59Z" /></g>,
  cortina: MIDDLE, wolf: <path d="M46 104Q43 30 100 29Q157 30 154 104L143 82L138 70L126 72L120 60Q106 56 100 42Q94 56 80 60L74 72L62 70L57 82Z" />,
  rulos: <g>{FADE}{dots([[66, 52], [78, 40], [94, 34], [110, 35], [125, 41], [135, 53], [76, 56], [90, 53], [106, 53], [122, 57]], 11.5)}</g>,
  pixie: <path d="M48 92Q43 29 102 28Q155 30 151 82Q147 64 138 56Q118 76 74 68Q60 70 56 96Z" />,
  bob: <path d="M47 96Q45 31 96 30Q155 31 153 96Q146 62 80 46Q58 62 47 96Z" />,
  mohicano: <g><path d="M50 78Q50 33 100 33Q150 33 150 78Q138 54 100 53Q62 54 50 78Z" opacity=".3" /><path d="M82 57L74 26L87 30L88 6L101 20L113 4L115 28L127 24L118 57Q100 50 82 57Z" /></g>,
  mullet: <path d="M49 88Q44 30 100 29Q156 30 151 88L142 66L132 70L122 58L108 68L96 57L84 68L72 58L62 70L56 66Z" />,
  hime: <path d="M47 112Q44 30 100 30Q156 30 153 112H140V71H60V112Z" />, ondas: MIDDLE, capas: <path d="M46 108Q43 30 100 29Q157 30 154 108Q142 92 138 76Q110 66 100 42Q90 66 62 76Q58 92 46 108Z" />,
  lateral: <path d="M49 86Q46 30 92 30Q155 30 152 98Q144 60 76 48Q58 62 49 86Z" />,
  rizolargo: <g>{dots([[60, 58], [74, 48], [90, 42], [108, 42], [125, 47], [140, 58], [52, 72], [148, 72]], 12)}</g>,
  rastas: <g><path d="M49 80Q48 31 100 31Q152 31 151 80Q142 58 100 54Q58 58 49 80Z" /><Lines w={2.5} d="M70 58Q70 44 82 36M88 50Q88 40 93 34M112 50Q112 40 107 34M130 58Q130 44 118 36" /></g>,
  monofade: <g>{FADE}<path d="M58 62Q54 27 100 26Q146 27 142 62Q130 46 100 45Q70 46 58 62Z" /><Lines d="M78 45Q82 34 92 28M122 45Q118 34 108 28M100 43V28" /></g>,
  mediacola: <path d="M49 92Q46 31 100 31Q154 31 151 92Q142 56 100 48Q58 56 49 92Z" />, cola: <g>{PULLED}<Lines d="M70 50Q84 36 104 33M100 45Q112 38 118 35" /></g>, dosmonos: MIDDLE, trenzas: MIDDLE,
  pegadas: <g><path d="M50 80Q49 32 100 32Q151 32 150 80Q140 55 100 53Q60 55 50 80Z" /><Lines w={3.5} d="M62 62Q62 46 76 38M80 55Q80 42 88 34M100 53V33M120 55Q120 42 112 34M138 62Q138 46 124 38" /></g>,
  africanas: <g><path d="M49 88Q46 31 100 31Q154 31 151 88Q144 58 100 44Q56 58 49 88Z" /><Lines w={2.5} d="M100 42V33M84 48Q84 40 90 34M116 48Q116 40 110 34M66 58Q66 46 78 38M134 58Q134 46 122 38" /></g>,
  corto: <path d={CAP} />, melena: <path d="M49 86Q46 31 100 31Q154 31 151 86L147 71Q100 61 53 71Z" />, largo: <path d="M49 86Q47 32 104 31Q153 33 151 86Q142 60 108 48Q82 74 49 86Z" />,
  rizos: <g>{[[62, 56], [78, 47], [96, 44], [114, 46], [130, 52], [141, 64]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="12" />)}</g>, coletas: <path d="M49 86Q46 31 100 31Q154 31 151 86Q140 58 100 52Q60 58 49 86Z" />, mono: <path d={CAP} />,
  afro: <path d="M52 80Q54 40 100 40Q146 40 148 80Q134 58 100 57Q66 58 52 80Z" />, picos: <path d="M48 82L42 54L60 58L58 30L78 44L88 18L102 38L120 16L124 42L146 30L142 56L158 56L152 82Q142 62 100 60Q58 62 48 82Z" />, rapado: <path d="M50 78Q50 33 100 33Q150 33 150 78Q138 54 100 53Q62 54 50 78Z" opacity=".55" />,
}
const EYE: Record<string, ReactNode> = {
  redondos: <g><circle cx="80" cy="88" r="6.500" fill={INK} /><circle cx="120" cy="88" r="6.500" fill={INK} /><circle cx="82.500" cy="85.500" r="2.300" fill="#fff" /><circle cx="122.500" cy="85.500" r="2.300" fill="#fff" /></g>,
  brillo: <g><ellipse cx="80" cy="88" rx="8" ry="9.500" fill={INK} /><ellipse cx="120" cy="88" rx="8" ry="9.500" fill={INK} /><g fill="#fff"><circle cx="83" cy="84.500" r="3.300" /><circle cx="123" cy="84.500" r="3.300" /><circle cx="77.500" cy="92" r="1.700" /><circle cx="117.500" cy="92" r="1.700" /></g><path d="M70 82L66 79M130 82L134 79" stroke={INK} strokeWidth="2.500" strokeLinecap="round" /></g>,
  feliz: <path d="M72 90Q80 80 88 90M112 90Q120 80 128 90" fill="none" stroke={INK} strokeWidth="4.500" strokeLinecap="round" />,
  guino: <g><circle cx="80" cy="88" r="6.500" fill={INK} /><circle cx="82.500" cy="85.500" r="2.300" fill="#fff" /><path d="M112 89Q120 82 128 89" fill="none" stroke={INK} strokeWidth="4.500" strokeLinecap="round" /></g>,
}
/** Gorros que tapan la coronilla: con ellos, los peinados altos se aplastan. */
const COVER = new Set(['gorra', 'gorro', 'vaquero', 'chef', 'conductor', 'bruja', 'birrete', 'boina', 'pescador', 'casco']), TALL = new Set(['tupe', 'mohicano', 'picos', 'monofade', 'mono', 'rulos'])
const HATS: Record<string, ReactNode> = {
  diadema: <path d="M50 66Q54 28 100 27Q146 28 150 66" fill="none" stroke="#ff6f9f" strokeWidth="9" strokeLinecap="round" />,
  boina: <g><path d="M46 56Q34 26 84 18Q146 8 158 44Q160 60 140 58Q96 48 46 56Z" fill="#c4344f" /><path d="M96 16L98 7" stroke="#8f2338" strokeWidth="5" strokeLinecap="round" /></g>,
  pescador: <g><path d="M60 50Q62 20 100 20Q138 20 140 50Z" fill="#f2c14e" /><path d="M58 48H142L160 74Q100 54 40 74Z" fill="#e0a92e" /></g>,
  gato: <g><path d="M52 52L50 8L84 32Z" fill="#3b3f5c" /><path d="M148 52L150 8L116 32Z" fill="#3b3f5c" /><path d="M58 42L57 20L75 33Z" fill="#ff9ec4" /><path d="M142 42L143 20L125 33Z" fill="#ff9ec4" /></g>,
  conejo: <g><ellipse cx="78" cy="10" rx="11" ry="27" fill="#fff" transform="rotate(-8 78 10)" /><ellipse cx="122" cy="10" rx="11" ry="27" fill="#fff" transform="rotate(8 122 10)" /><ellipse cx="78" cy="12" rx="5" ry="19" fill="#ff9ec4" transform="rotate(-8 78 12)" /><ellipse cx="122" cy="12" rx="5" ry="19" fill="#ff9ec4" transform="rotate(8 122 12)" /><path d="M54 60Q58 31 100 30Q142 31 146 60" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" /></g>,
  casco: <g><path d="M46 62Q44 14 100 14Q156 14 154 62Q100 46 46 62Z" fill="#5cc98f" /><g fill="#2f7d5a"><ellipse cx="100" cy="32" rx="6" ry="13" /><ellipse cx="74" cy="37" rx="5" ry="12" transform="rotate(18 74 37)" /><ellipse cx="126" cy="37" rx="5" ry="12" transform="rotate(-18 126 37)" /></g><path d="M53 62L64 122M147 62L136 122" stroke="#3b3f5c" strokeWidth="3.500" /></g>,
  lazo: <g fill="#ff6f9f"><path d="M128 42L106 30V56Z" /><path d="M128 42L150 30V56Z" /><circle cx="128" cy="43" r="6.500" fill="#e0507a" /></g>,
  gorra: <g><path d="M50 64Q52 24 100 24Q148 24 150 64Z" fill="#4a90e2" /><path d="M96 64H172Q172 76 154 75L96 72Z" fill="#2f6fbd" /><circle cx="100" cy="25" r="5" fill="#2f6fbd" /></g>,
  gorro: <g><path d="M48 66Q50 20 100 20Q150 20 152 66Z" fill="#e0507a" /><rect x="43" y="57" width="114" height="19" rx="9.500" fill="#ffd9e6" /><circle cx="100" cy="17" r="11" fill="#ffd9e6" /></g>,
  flores: <g>{[[56, 58, '#ff9ec4'], [72, 45, '#ffd23f'], [91, 38, '#fff'], [110, 38, '#ff8a73'], [129, 45, '#b98ae8'], [145, 58, '#ff9ec4']].map(([x, y, c]) => <g key={String(x)}>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={x} cy={Number(y) - 7} rx="5" ry="6.500" fill={String(c)} transform={`rotate(${r} ${x} ${y})`} />)}<circle cx={x} cy={y} r="4" fill="#f0a500" /></g>)}</g>,
  fiesta: <g><path d="M100 -6L126 46Q100 54 74 46Z" fill="#8f6be0" /><path d="M86 22L112 18M80 36L120 32" stroke="#ffd23f" strokeWidth="5" /><circle cx="100" cy="-4" r="7" fill="#ff8a73" /></g>,
  auriculares: <g><path d="M46 88Q42 22 100 22Q158 22 154 88" fill="none" stroke="#3b3f5c" strokeWidth="8" /><rect x="35" y="74" width="19" height="34" rx="9" fill="#ff8a73" /><rect x="146" y="74" width="19" height="34" rx="9" fill="#ff8a73" /></g>,
  vaquero: <g fill="#a5683a"><ellipse cx="100" cy="55" rx="78" ry="13" /><path d="M62 54Q62 14 84 16Q100 26 116 16Q138 14 138 54Z" /><path d="M63 43H137L138 53H62Z" fill="#6d4022" /></g>,
  chef: <g fill="#fff"><circle cx="74" cy="28" r="19" /><circle cx="126" cy="28" r="19" /><circle cx="100" cy="18" r="22" /><path d="M64 34H136L132 60H68Z" /><path d="M68 53H132" stroke="#d9deee" strokeWidth="4" /></g>,
  conductor: <g><path d="M52 50Q46 22 100 20Q154 22 148 50Z" fill="#3b4a8a" /><rect x="50" y="46" width="100" height="14" fill="#2b2f55" /><path d="M56 59Q100 76 144 59Q136 72 100 74Q64 72 56 59Z" fill="#1d2040" /><circle cx="100" cy="42" r="8.500" fill="#ffd23f" /></g>,
  bruja: <g><ellipse cx="100" cy="54" rx="72" ry="12" fill="#4a3a86" /><path d="M66 52Q82 20 106 -14Q114 20 134 52Z" fill="#5d49a8" /><path d="M69 45H131L134 53H66Z" fill="#ffd23f" /></g>,
  birrete: <g><path d="M66 38V60Q100 72 134 60V38Z" fill="#2b2f55" /><path d="M100 12L168 36L100 58L32 36Z" fill="#3b4070" /><path d="M100 36L150 42V66" fill="none" stroke="#ffd23f" strokeWidth="3.500" /><circle cx="150" cy="69" r="5.500" fill="#ffd23f" /></g>,
  corona: <g><path d="M62 54L56 16L78 34L100 6L122 34L144 16L138 54Z" fill="#ffd23f" /><path d="M62 46H138L137 57H63Z" fill="#f0a500" /><circle cx="100" cy="51" r="4.500" fill="#e0507a" /><circle cx="78" cy="51" r="3.500" fill="#4aa7d8" /><circle cx="122" cy="51" r="3.500" fill="#4aa7d8" /></g>,
}
const heart = (x: number) => `M${x} 102C${x - 22} 88 ${x - 13} 72 ${x} 82C${x + 13} 72 ${x + 22} 88 ${x} 102Z`
const GLASSES: Record<string, ReactNode> = {
  redondas: <g fill="#ffffff55" stroke={INK} strokeWidth="3.500"><circle cx="80" cy="88" r="15" /><circle cx="120" cy="88" r="15" /><path d="M95 86Q100 82 105 86" fill="none" /></g>,
  sol: <g fill="#2b2230"><path d="M62 78H98V88Q96 103 80 103Q64 103 62 88Z" /><path d="M102 78H138V88Q136 103 120 103Q104 103 102 88Z" /><path d="M96 79H104V84H96Z" /><path d="M69 84L77 84M109 84L117 84" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" opacity=".6" /></g>,
  corazones: <g fill="#ff6f9fdd" stroke="#e0507a" strokeWidth="2.500"><path d={heart(80)} /><path d={heart(120)} /><path d="M94 84H106" /></g>,
  estrellas: <g fill="#ffd23fdd" stroke="#f0a500" strokeWidth="2.500" strokeLinejoin="round"><polygon points={star(80, 88, 19)} /><polygon points={star(120, 88, 19)} /></g>,
}
const NECK: Record<string, ReactNode> = {
  bufanda: <g fill="#e0507a"><rect x="68" y="122" width="64" height="16" rx="8" /><path d="M110 132H126L130 168H114Z" /><path d="M114 160H129" stroke="#ffd9e6" strokeWidth="4" /></g>,
  pajarita: <g fill="#e0507a"><path d="M100 133L82 124V143Z" /><path d="M100 133L118 124V143Z" /><circle cx="100" cy="133.500" r="5" fill="#b0304c" /></g>,
  collar: <g>{[[80, 131], [87, 137], [95, 140], [105, 140], [113, 137], [120, 131]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#fff" stroke="#d9c7f2" />)}<path d="M100 154C93 149 95 143 100 146C105 143 107 149 100 154Z" fill="#6db8f5" /></g>,
  medalla: <g><path d="M84 127L100 154L116 127" fill="none" stroke="#6db8f5" strokeWidth="6" /><circle cx="100" cy="162" r="12" fill="#ffd23f" stroke="#f0a500" strokeWidth="2.500" /><text x="100" y="167.500" textAnchor="middle" fontSize="15" fontWeight="800" fill="#a86b00">1</text></g>,
}
const BG: Record<string, ReactNode> = {
  cielo: <rect width="200" height="230" fill="#cfeaff" />, menta: <rect width="200" height="230" fill="#d3f5e1" />, lila: <rect width="200" height="230" fill="#e6dafd" />,
  campo: <g><rect width="200" height="230" fill="#bfe5ff" /><circle cx="166" cy="34" r="17" fill="#ffd94f" /><path d="M0 168Q60 130 120 164T200 158V230H0Z" fill="#a5e0b5" /><path d="M0 196Q70 172 200 196V230H0Z" fill="#74c98f" /></g>,
  aula: <g><rect width="200" height="230" fill="#ffe9c9" /><rect x="14" y="20" width="172" height="92" rx="8" fill="#3f7d62" stroke="#b98a5e" strokeWidth="7" /><text x="30" y="54" fontSize="21" fill="#fff" opacity=".85" fontFamily="'Baloo 2 Variable',sans-serif">Hello!</text><rect y="196" width="200" height="34" fill="#d9a56b" /></g>,
  noche: <g><rect width="200" height="230" fill="#40357c" /><circle cx="164" cy="36" r="17" fill="#fff6d6" /><g fill="#fff">{[[24, 28], [52, 60], [20, 96], [178, 88], [186, 134], [36, 140], [96, 14]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.300" />)}</g><path d="M0 196Q80 170 200 198V230H0Z" fill="#2f2760" /></g>,
  playa: <g><rect width="200" height="130" fill="#bfeaff" /><rect y="122" width="200" height="54" fill="#5fc3ea" /><path d="M0 172Q100 156 200 172V230H0Z" fill="#ffe2a8" /><circle cx="34" cy="34" r="18" fill="#ffd94f" /></g>,
  ciudad: <g><rect width="200" height="230" fill="#ffd9c7" /><g fill="#b98ac9"><rect x="4" y="82" width="38" height="120" /><rect x="152" y="62" width="44" height="140" /></g><g fill="#8f6bb0"><rect x="34" y="112" width="34" height="90" /><rect x="132" y="104" width="32" height="98" /></g><g fill="#ffe58a">{[[12, 94], [26, 94], [12, 114], [162, 76], [178, 76], [162, 96], [178, 116], [44, 126], [142, 122]].map(([x, y]) => <rect key={x + '-' + y} x={x} y={y} width="8" height="10" />)}</g><rect y="200" width="200" height="30" fill="#6b5a86" /></g>,
  arcoiris: <g><rect width="200" height="230" fill="#d9f1ff" /><g fill="none" strokeWidth="11">{['#ff8a73', '#ffd23f', '#5cc98f', '#6db8f5', '#b98ae8'].map((c, i) => <circle key={c} cx="100" cy="158" r={136 - i * 11} stroke={c} />)}</g><g fill="#fff"><circle cx="8" cy="202" r="30" /><circle cx="46" cy="214" r="26" /><circle cx="192" cy="202" r="30" /><circle cx="156" cy="214" r="26" /></g></g>,
  espacio: <g><rect width="200" height="230" fill="#1c1840" /><g fill="#fff">{[[18, 22], [46, 74], [14, 124], [184, 30], [170, 108], [188, 160], [70, 18], [24, 178]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" />)}</g><circle cx="160" cy="58" r="19" fill="#ff9d7a" /><ellipse cx="160" cy="58" rx="33" ry="7" fill="none" stroke="#ffd9a8" strokeWidth="4" transform="rotate(-18 160 58)" /><path d="M0 206Q100 182 200 206V230H0Z" fill="#8a86b8" /></g>,
}
/** Mascotas dibujadas, porque no tienen emoji. */
const PETS: Record<string, ReactNode> = {
  capibara: <g transform="translate(6 176)"><ellipse cx="27" cy="30" rx="25" ry="15" fill="#a8713f" /><path d="M12 40V46M22 42V46M34 42V46M43 40V46" stroke="#7d4f28" strokeWidth="6" strokeLinecap="round" /><path d="M28 6Q30 -1 48 2Q60 4 60 16Q60 26 46 26H30Q24 16 28 6Z" fill="#b97f4b" /><path d="M50 9Q60 9 60 17Q59 25 50 25Q45 17 50 9Z" fill="#8d5a30" /><circle cx="33" cy="3" r="4.500" fill="#8d5a30" /><circle cx="43" cy="10" r="2.600" fill={INK} /><circle cx="56" cy="14" r="1.700" fill={INK} /><circle cx="38" cy="-3" r="6" fill="#ff9d3c" /><path d="M38 -9Q42 -13 45 -10Q42 -7 38 -9Z" fill="#5cc98f" /></g>,
  toto: <g transform="translate(4 178)"><path d="M6 8H28V36H6Z" fill="#f5705c" /><rect x="2" y="2" width="30" height="8" rx="4" fill="#ffd23f" /><rect x="11" y="14" width="12" height="10" rx="3" fill="#d6f0ff" /><path d="M28 16H46Q58 16 58 27T46 38H28Z" fill="#ff8a73" /><rect x="42" y="6" width="8" height="11" fill="#8f6be0" /><rect x="39" y="3" width="14" height="6" rx="3" fill="#ffd23f" /><circle cx="39" cy="24" r="2.600" fill={INK} /><circle cx="49" cy="24" r="2.600" fill={INK} /><path d="M40 30Q44 34 48 30" fill="none" stroke={INK} strokeWidth="2.200" strokeLinecap="round" /><g fill={INK}><circle cx="14" cy="39" r="6" /><circle cx="30" cy="39" r="6" /><circle cx="46" cy="39" r="6" /></g><g fill="#ffd23f"><circle cx="14" cy="39" r="2.500" /><circle cx="30" cy="39" r="2.500" /><circle cx="46" cy="39" r="2.500" /></g></g>,
}
const emoji = (slot: string, id: string) => ITEMS.find((i) => i.slot === slot && i.id === id)?.e

/** `bust` recorta a cara y hombros, para fotos pequeñas; `feet` acerca a la mascota. */
export function AvatarPic({ a, size = 160, bust, feet, move }: { a: Avatar; size?: number; bust?: boolean; feet?: boolean; move?: boolean }) {
  const sleeve = SLEEVE[a.top] ?? a.color, long = LONG.has(a.top), hold = emoji('extra', a.extra), pet = emoji('pet', a.pet), hood = HOODS[a.top], hair = TALL.has(a.hair) && (COVER.has(a.hat) || hood) ? 'corto' : a.hair, legs = a.top === 'chandal' ? a.color : a.top === 'heroe' ? dark(a.color) : LEGS[a.top] ?? '#5a6aa8'
  return <svg className={`avatar-pic ${move ? 'alive' : ''}`} viewBox={bust ? '28 -4 144 144' : feet ? '-10 132 98 98' : '0 -16 200 246'} width={size} height={bust || feet ? size : size * 1.23} aria-hidden="true">
    <g transform="translate(-10 -16) scale(1.1 1.07)">{BG[a.bg] ?? BG.cielo}</g>
    <ellipse cx="100" cy="221" rx="46" ry="6" fill="#0002" />
    <g className="body">
      {BEHIND[a.top]}<g fill={a.hairColor}>{HAIR_BACK[hair]}</g>
      <g stroke={BARE.has(a.top) ? a.skin : legs} strokeWidth="17" strokeLinecap="round"><path d="M86 188V208" /><path d="M114 188V208" /></g><g fill={INK}><path d="M72 212H95V221H72Q68 214 72 212Z" /><path d="M105 212H128Q132 214 128 221H105Z" /></g>
      <g fill="none" strokeLinecap="round" strokeWidth="16"><path d="M72 140Q58 156 56 174" stroke={long ? sleeve : a.skin} /><path d="M128 140Q142 156 144 174" stroke={long ? sleeve : a.skin} />{!long && a.top !== 'basquet' && a.top !== 'princesa' && <><path d="M73 139L66 149" stroke={sleeve} strokeWidth="19" /><path d="M127 139L134 149" stroke={sleeve} strokeWidth="19" /></>}</g><circle cx="56" cy="179" r="8.500" fill={a.skin} /><circle cx="144" cy="179" r="8.500" fill={a.skin} />
      <rect x="90" y="116" width="20" height="18" fill={dark(a.skin, 10)} />{(TOPS[a.top] ?? TOPS.camiseta)(a.color)}{NECK[a.extra]}
      <circle cx="49" cy="88" r="9.500" fill={a.skin} /><circle cx="151" cy="88" r="9.500" fill={a.skin} /><ellipse cx="100" cy="81" rx="52" ry="48" fill={a.skin} />
      <g className="eyes">{EYE[a.eyes] ?? EYE.redondos}</g><ellipse cx="68" cy="102" rx="8" ry="5" fill="#ff8a9a" opacity=".5" /><ellipse cx="132" cy="102" rx="8" ry="5" fill="#ff8a9a" opacity=".5" /><path d="M91 104Q100 114 109 104" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      {hood ?? <g fill={a.hairColor}>{HAIR_FRONT[hair]}</g>}
      {GLASSES[a.glasses]}{HATS[a.hat]}{hold && <text x="150" y="190" fontSize="36" textAnchor="middle">{hold}</text>}</g>
    {!bust && PETS[a.pet] ? <g className="pet">{PETS[a.pet]}</g> : pet && !bust && <text className="pet" x="30" y="218" fontSize="42" textAnchor="middle">{pet}</text>}
  </svg>
}
