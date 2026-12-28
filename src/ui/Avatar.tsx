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
}
const SLEEVE: Record<string, string> = { traje: '#3b3f5c', bata: '#fff', dino: '#5cc98f', astronauta: '#f4f6fc', rayas: '#fff', overol: '#fff' }

const HAIR_BACK: Record<string, ReactNode> = {
  melena: <rect x="45" y="40" width="110" height="88" rx="42" />, largo: <path d="M47 78Q42 28 100 28Q158 28 153 78L160 158Q130 168 100 156Q70 168 40 158Z" />,
  rizos: <g>{[[52, 62], [46, 84], [54, 106], [148, 62], [154, 84], [146, 106], [66, 44], [134, 44], [100, 34], [82, 36], [118, 36]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="17" />)}</g>,
  coletas: <g><ellipse cx="38" cy="84" rx="15" ry="25" transform="rotate(18 38 84)" /><ellipse cx="162" cy="84" rx="15" ry="25" transform="rotate(-18 162 84)" /></g>,
  mono: <circle cx="100" cy="25" r="18" />, afro: <circle cx="100" cy="66" r="63" />,
}
const CAP = 'M49 84Q46 32 100 31Q154 32 151 84Q143 60 124 57Q108 66 84 58Q60 60 49 84Z'
const HAIR_FRONT: Record<string, ReactNode> = {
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
const HATS: Record<string, ReactNode> = {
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
const star = (x: number, y: number, r: number) => Array.from({ length: 10 }, (_, i) => { const a = (Math.PI * i) / 5 - Math.PI / 2, q = i % 2 ? r * 0.5 : r; return `${(x + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)}` }).join(' ')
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
const emoji = (slot: string, id: string) => ITEMS.find((i) => i.slot === slot && i.id === id)?.e

/** `bust` recorta a cara y hombros, para fotos pequeñas. */
export function AvatarPic({ a, size = 160, bust, move }: { a: Avatar; size?: number; bust?: boolean; move?: boolean }) {
  const sleeve = SLEEVE[a.top] ?? a.color, long = ['sudadera', 'chaqueta', 'traje', 'bata', 'dino', 'astronauta'].includes(a.top), hold = emoji('extra', a.extra), pet = emoji('pet', a.pet), dino = a.top === 'dino', legs = a.top === 'traje' ? '#2e3150' : dino ? '#5cc98f' : a.top === 'astronauta' ? '#e3e8f5' : '#5a6aa8'
  return <svg className={`avatar-pic ${move ? 'alive' : ''}`} viewBox={bust ? '28 -4 144 144' : '0 -16 200 246'} width={size} height={bust ? size : size * 1.23} aria-hidden="true">
    <g transform="translate(0 -16) scale(1 1.07)">{BG[a.bg] ?? BG.cielo}</g>
    <ellipse cx="100" cy="221" rx="46" ry="6" fill="#0002" />
    <g className="body">
      <g fill={a.hairColor}>{HAIR_BACK[a.hair]}</g>
      <g stroke={a.top === 'vestido' ? a.skin : legs} strokeWidth="17" strokeLinecap="round"><path d="M86 188V208" /><path d="M114 188V208" /></g><g fill={INK}><path d="M72 212H95V221H72Q68 214 72 212Z" /><path d="M105 212H128Q132 214 128 221H105Z" /></g>
      <g fill="none" strokeLinecap="round" strokeWidth="16"><path d="M72 140Q58 156 56 174" stroke={long ? sleeve : a.skin} /><path d="M128 140Q142 156 144 174" stroke={long ? sleeve : a.skin} />{!long && <><path d="M73 139L66 149" stroke={sleeve} strokeWidth="19" /><path d="M127 139L134 149" stroke={sleeve} strokeWidth="19" /></>}</g><circle cx="56" cy="179" r="8.500" fill={a.skin} /><circle cx="144" cy="179" r="8.500" fill={a.skin} />
      <rect x="90" y="116" width="20" height="18" fill={dark(a.skin, 10)} />{(TOPS[a.top] ?? TOPS.camiseta)(a.color)}{NECK[a.extra]}
      <circle cx="49" cy="88" r="9.500" fill={a.skin} /><circle cx="151" cy="88" r="9.500" fill={a.skin} /><ellipse cx="100" cy="81" rx="52" ry="48" fill={a.skin} />
      <g className="eyes">{EYE[a.eyes] ?? EYE.redondos}</g><ellipse cx="68" cy="102" rx="8" ry="5" fill="#ff8a9a" opacity=".5" /><ellipse cx="132" cy="102" rx="8" ry="5" fill="#ff8a9a" opacity=".5" /><path d="M91 104Q100 114 109 104" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      {dino ? <g><path d="M44 92Q38 24 100 24Q162 24 156 92Q148 52 100 52Q52 52 44 92Z" fill="#5cc98f" /><g fill="#ffd23f"><path d="M72 32L78 14L90 27Z" /><path d="M92 26L100 6L108 26Z" /><path d="M110 27L122 14L128 32Z" /></g></g> : <g fill={a.hairColor}>{HAIR_FRONT[a.hair]}</g>}
      {GLASSES[a.glasses]}{HATS[a.hat]}{hold && <text x="150" y="190" fontSize="36" textAnchor="middle">{hold}</text>}</g>
    {pet && !bust && <text className="pet" x="30" y="218" fontSize="42" textAnchor="middle">{pet}</text>}
  </svg>
}
