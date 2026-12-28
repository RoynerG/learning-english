/** Personaje de cada persona. Se guarda con el progreso; sus amigos solo ven este dibujo y un resumen. */
export interface Avatar { at: number; skin: string; hair: string; hairColor: string; eyes: string; top: string; color: string; hat: string; glasses: string; extra: string; bg: string; pet: string }
export type Slot = 'top' | 'hat' | 'glasses' | 'extra' | 'bg' | 'pet'
export interface Item { id: string; slot: Slot; name: string; price: number; e?: string }

export const SKINS = ['#ffe0c7', '#f7c9a3', '#e0a57a', '#c07f52', '#8f5a38', '#5f3a25']
export const HAIR_COLORS = ['#2b2230', '#5a3825', '#8a5a34', '#c98a45', '#f0c662', '#c4482f', '#9aa0ad', '#f58fb5', '#7f6be0', '#4aa7d8', '#58b886', '#e9e0cf', '#7a2340', '#2fb3a8']
export const COLORS = ['#ff8a73', '#ffd23f', '#5cc98f', '#6db8f5', '#b98ae8', '#ff9ec4', '#f4f1ff', '#3b3f5c']
export const HAIR_GROUPS: [string, [string, string][]][] = [
  ['Cortos', [['corto', 'Corto'], ['degradado', 'Degradado'], ['tupe', 'Tupé'], ['atras', 'Hacia atrás'], ['crop', 'French crop'], ['cortina', 'Cortina'], ['rulos', 'Rulos con degradado'], ['pixie', 'Pixie'], ['bob', 'Bob'], ['mohicano', 'Mohicano'], ['picos', 'De punta'], ['afro', 'Afro'], ['rapado', 'Rapado'], ['calvo', 'Sin pelo']]],
  ['Medios y largos', [['melena', 'Melena'], ['mullet', 'Mullet'], ['wolf', 'Wolf cut'], ['largo', 'Largo'], ['capas', 'En capas'], ['hime', 'Flequillo recto'], ['ondas', 'Ondas'], ['lateral', 'De lado'], ['rizos', 'Rizos'], ['rizolargo', 'Rizos largos'], ['rastas', 'Rastas']]],
  ['Recogidos y trenzas', [['mono', 'Moño'], ['monofade', 'Moño con degradado'], ['mediacola', 'Medio recogido'], ['cola', 'Cola alta'], ['coletas', 'Coletas'], ['dosmonos', 'Dos moños'], ['trenzas', 'Trenzas'], ['pegadas', 'Trenzas pegadas'], ['africanas', 'Trenzas africanas']]],
]
export const HAIRS = HAIR_GROUPS.flatMap((g) => g[1])
export const EYES: [string, string][] = [['redondos', 'Redondos'], ['brillo', 'Brillantes'], ['feliz', 'Felices'], ['guino', 'Guiño']]
export const SLOT_NAME: Record<Slot, string> = { top: 'Ropa', hat: 'Cabeza', glasses: 'Gafas', extra: 'Accesorios', pet: 'Mascotas', bg: 'Fondos' }

const list = (slot: Slot, raw: string): Item[] => raw.split(';').map((l) => { const [id, name, price, e] = l.trim().split('|'); return { id, slot, name, price: Number(price), e } })
export const ITEMS: Item[] = [
  ...list('top', 'camiseta|Camiseta|0; rayas|Rayas|0; corazon|Corazón|30; sudadera|Sudadera|40; overol|Overol|60; vestido|Vestido|60; futbol|Fútbol|70; chaqueta|Chaqueta|90; traje|Traje|120; bata|Bata de laboratorio|120; dino|Pijama de dino|200; astronauta|Astronauta|300; polo|Polo|30; hawaiana|Hawaiana|50; cuadros|Camisa de cuadros|50; basquet|Básquet|60; sueter|Suéter de rombos|60; falda|Blusa y falda|70; chandal|Conjunto deportivo|80; medico|Uniforme médico|90; karate|Karate|100; universitaria|Universitaria|120; cuero|Chaqueta de cuero|150; abeja|Disfraz de abeja|180; oso|Pijama de oso|200; heroe|Superhéroe|250; princesa|Vestido de gala|280'),
  ...list('hat', 'nada|Nada|0; lazo|Lazo|30; gorra|Gorra|40; gorro|Gorro de lana|40; flores|Corona de flores|50; fiesta|Fiesta|60; auriculares|Auriculares|80; vaquero|Vaquero|90; chef|Chef|90; conductor|Maquinista|100; bruja|Hechicería|130; birrete|Birrete|150; corona|Corona|300; diadema|Diadema|30; boina|Boina|50; pescador|Gorro pescador|60; gato|Orejas de gato|70; conejo|Orejas de conejo|70; casco|Casco de bici|80'),
  ...list('glasses', 'nada|Nada|0; redondas|Redondas|30; sol|De sol|50; corazones|Corazones|60; estrellas|Estrellas|80'),
  ...list('extra', 'nada|Nada|0; bufanda|Bufanda|30; pajarita|Pajarita|30; libro|Libro|40|📕; cafe|Café|40|☕; collar|Collar|50; flor|Ramo|60|💐; varita|Varita|120|🪄; medalla|Medalla|120; guitarra|Guitarra|150|🎸'),
  ...list('pet', 'nada|Nada|0; pollito|Pollito|80|🐤; gato|Gato|120|🐱; perro|Perro|120|🐶; conejo|Conejo|120|🐰; pinguino|Pingüino|160|🐧; dino|Dino|220|🦖; unicornio|Unicornio|300|🦄; hamster|Hámster|80|🐹; rana|Rana|80|🐸; mariposa|Mariposa|80|🦋; abeja|Abeja|80|🐝; tortuga|Tortuga|100|🐢; cerdito|Cerdito|100|🐷; erizo|Erizo|120|🦔; mono|Mono|120|🐵; buho|Búho|140|🦉; loro|Loro|140|🦜; zorro|Zorro|160|🦊; koala|Koala|160|🐨; panda|Panda|180|🐼; llama|Llama|180|🦙; perezoso|Perezoso|180|🦥; pulpo|Pulpo|180|🐙; nutria|Nutria|200|🦦; leon|León|220|🦁; tigre|Tigre|220|🐯; fantasma|Fantasmita|220|👻; robot|Robot|250|🤖; capibara|Capibara|250; toto|Mini Toto|300; dragon|Dragón|350|🐉'),
  ...list('bg', 'cielo|Cielo|0; menta|Menta|0; lila|Lila|0; campo|Campo|50; aula|Aula|60; noche|Noche|70; playa|Playa|80; ciudad|Ciudad|90; arcoiris|Arcoíris|120; espacio|Espacio|150'),
]
export const itemKey = (i: Item) => `item-${i.slot}-${i.id}`
export const newAvatar = (): Avatar => ({ at: 0, skin: SKINS[1], hair: 'corto', hairColor: HAIR_COLORS[1], eyes: 'redondos', top: 'camiseta', color: COLORS[3], hat: 'nada', glasses: 'nada', extra: 'nada', bg: 'cielo', pet: 'nada' })

/** Deja pasar solo valores del catálogo: lo que llega de otra persona nunca se dibuja tal cual. */
export function cleanAvatar(x: unknown): Avatar {
  const a = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>, d = newAvatar()
  const one = (v: unknown, ok: readonly string[], def: string) => (typeof v === 'string' && ok.includes(v) ? v : def), item = (s: Slot) => one(a[s], ITEMS.filter((i) => i.slot === s).map((i) => i.id), d[s])
  return { at: typeof a.at === 'number' ? a.at : 0, skin: one(a.skin, SKINS, d.skin), hair: one(a.hair, HAIRS.map((h) => h[0]), d.hair), hairColor: one(a.hairColor, HAIR_COLORS, d.hairColor), eyes: one(a.eyes, EYES.map((e) => e[0]), d.eyes), color: one(a.color, COLORS, d.color), top: item('top'), hat: item('hat'), glasses: item('glasses'), extra: item('extra'), bg: item('bg'), pet: item('pet') }
}
