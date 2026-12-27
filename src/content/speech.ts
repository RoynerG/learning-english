import type { Level } from '../lib/types'
export const TWISTERS: { level: Level; text: string; focus: string }[] = [
  { level: 'A1', text: 'Six small snakes sleep.', focus: 's + consonante, sin «e» delante' },
  { level: 'A1', text: 'Red lorry, yellow lorry.', focus: 'r y l' },
  { level: 'A2', text: 'She sells seashells by the seashore.', focus: 's y sh' },
  { level: 'A2', text: 'Three free throws.', focus: 'th, fr y thr' },
  { level: 'A2', text: 'I scream, you scream, we all scream for ice cream.', focus: 'enlace entre palabras' },
  { level: 'B1', text: 'Fresh fried fish, fish fresh fried.', focus: 'f, r y sh' },
  { level: 'B1', text: 'Which witch is which?', focus: 'w y ch' },
  { level: 'B1', text: 'Peter Piper picked a peck of pickled peppers.', focus: 'p con soplo de aire' },
  { level: 'B2', text: 'How much wood would a woodchuck chuck if a woodchuck could chuck wood?', focus: 'w y vocal corta /ʊ/' },
  { level: 'B2', text: 'Betty bought a bit of better butter.', focus: 'la t suave americana' },
  { level: 'C1', text: 'The thirty-three thieves thought that they thrilled the throne throughout Thursday.', focus: 'th sorda y sonora' },
  { level: 'C2', text: 'The sixth sick sheikh\'s sixth sheep\'s sick.', focus: 'grupos ksth y sh' },
]
/** Acento: la sílaba fuerte va en mayúsculas. */
export const STRESS: { rule: string; tip: string; words: [string, string][] }[] = [
  { rule: 'Nombre o verbo', tip: 'Muchas palabras de dos sílabas cambian el acento: el nombre al principio, el verbo al final.', words: [['record', 'REcord (nombre), reCORD (verbo)'], ['present', 'PREsent (nombre), preSENT (verbo)'], ['object', 'OBject (nombre), obJECT (verbo)'], ['increase', 'INcrease (nombre), inCREASE (verbo)']] },
  { rule: 'Terminadas en -tion, -sion, -ic', tip: 'El acento va justo antes de la terminación.', words: [['information', 'inforMAtion'], ['decision', 'deCIsion'], ['fantastic', 'fanTAStic'], ['electronic', 'elecTROnic']] },
  { rule: 'Terminadas en -ity, -ogy, -graphy', tip: 'Acento en la tercera sílaba desde el final.', words: [['technology', 'techNOlogy'], ['ability', 'aBIlity'], ['photography', 'phoTOgraphy'], ['university', 'uniVERsity']] },
  { rule: 'Nombres compuestos', tip: 'La primera palabra suena más fuerte.', words: [['keyboard', 'KEYboard'], ['software', 'SOFTware'], ['bus stop', 'BUS stop'], ['airport', 'AIRport']] },
  { rule: 'Parecidas al español, acento distinto', tip: 'Las que más engañan. Escúchalas y repítelas.', words: [['comfortable', 'COMF-ta-ble (3 sílabas)'], ['vegetable', 'VEG-ta-ble (3 sílabas)'], ['develop', 'deVElop'], ['hotel', 'hoTEL'], ['interesting', 'IN-tres-ting'], ['chocolate', 'CHOC-late']] },
]
export const RHYTHM: { title: string; tip: string; lines: [string, string][] }[] = [
  { title: 'Palabras fuertes y débiles', tip: 'En inglés solo suenan fuertes las palabras con significado. Las demás se encogen. Marca con la mano las mayúsculas.', lines: [['I want to go to the store.', 'I WANT to GO to the STORE'], ['She is working at the bank.', 'she is WORking at the BANK'], ['What are you doing tonight?', 'WHAT are you DOing toNIGHT']] },
  { title: 'Enlaza consonante con vocal', tip: 'Si una palabra acaba en consonante y la otra empieza en vocal, se pronuncian juntas.', lines: [['Turn it off.', 'tur-ni-toff'], ['An apple a day.', 'a-na-ppla-day'], ['Pick it up.', 'pi-ki-tup'], ['Not at all.', 'no-ta-tall']] },
  { title: 'Entonación de preguntas', tip: 'Las de sí o no suben al final. Las de what, where, why bajan.', lines: [['Are you ready?', 'sube ↗'], ['Where do you live?', 'baja ↘'], ['Do you like coffee?', 'sube ↗'], ['What is your name?', 'baja ↘']] },
  { title: 'Mueve el acento y cambia el mensaje', tip: 'La misma frase dice otra cosa según la palabra que aprietas.', lines: [['I didn\'t say he stole it.', 'I: no fui yo quien lo dijo'], ['I didn\'t say he stole it.', 'HE: fue otra persona'], ['I didn\'t say he stole it.', 'STOLE: quizás solo lo tomó prestado']] },
]
export const MORE_SOUNDS: { id: string; ipa: string; name: string; tip: string; pairs: [string, string][]; phrases: string[] }[] = [
  { id: 'r', ipa: '/r/', name: 'la r inglesa', tip: 'No vibra ni golpea. Echa la lengua hacia atrás sin tocar el paladar y redondea un poco los labios, como diciendo «ur».', pairs: [['right', 'light'], ['red', 'led'], ['road', 'load'], ['rain', 'lane'], ['wrong', 'long']], phrases: ['The red car is really fast.', 'It rarely rains here.', 'Turn right at the river road.'] },
  { id: 'er', ipa: '/ɜːr/', name: 'work, bird, learn', tip: 'Una sola vocal con r incorporada. «Work», «bird» y «learn» llevan el mismo sonido, aunque se escriban distinto.', pairs: [['work', 'walk'], ['bird', 'bed'], ['first', 'fast'], ['world', 'wild'], ['shirt', 'short']], phrases: ['I heard her first word.', 'Learn to work early.', 'The girl in the purple shirt was first.'] },
  { id: 'u', ipa: '/ʊ/ • /uː/', name: 'full o fool', tip: 'La /ʊ/ (full, good) es corta y relajada. La /uː/ (fool, food) es larga, con los labios hacia afuera.', pairs: [['full', 'fool'], ['pull', 'pool'], ['look', 'Luke'], ['could', 'cooed']], phrases: ['The pool is full.', 'Look at the good book.', 'You should choose the blue shoes.'] },
  { id: 'e', ipa: '/e/ • /eɪ/', name: 'pen o pain', tip: 'La /e/ es corta. La /eɪ/ se desliza de «e» a «i».', pairs: [['pen', 'pain'], ['let', 'late'], ['test', 'taste'], ['wet', 'wait'], ['sell', 'sale']], phrases: ['Wait, it is still wet.', 'They sell it on sale today.', 'The test was late again.'] },
  { id: 'o', ipa: '/ɔː/ • /oʊ/', name: 'caught o coat', tip: 'La /oʊ/ se cierra al final: «ou». La /ɔː/ es abierta y se mantiene quieta.', pairs: [['coat', 'caught'], ['low', 'law'], ['boat', 'bought'], ['so', 'saw'], ['woke', 'walk']], phrases: ['I bought a new coat.', 'He saw it so slowly.', 'The boat goes over the ocean.'] },
  { id: 'final', ipa: '-p -t -k -d', name: 'consonantes finales', tip: 'En español casi nunca acabamos en p, t, k o d, y nos las comemos. En inglés cambian la palabra.', pairs: [['card', 'car'], ['seat', 'sea'], ['week', 'we'], ['bed', 'bet'], ['bag', 'back']], phrases: ['Put the red bag back.', 'I need to eat next week.', 'Stop and look at the map.'] },
  { id: 'ng', ipa: '/ŋ/ • /n/', name: 'sing o sin', tip: 'La /ŋ/ se hace con la parte de atrás de la lengua, como la «n» de «tengo». No pronuncies una g al final.', pairs: [['sing', 'sin'], ['thing', 'thin'], ['wing', 'win'], ['bang', 'ban'], ['king', 'kin']], phrases: ['I am thinking of something.', 'The king was singing a long song.', 'Bring me the thin thing.'] },
  { id: 'm', ipa: '-m • -n', name: 'some o son', tip: 'Al final de palabra, cierra los labios para la m. En español solemos cambiarla por n.', pairs: [['some', 'sun'], ['them', 'then'], ['same', 'sane'], ['team', 'teen'], ['warm', 'warn']], phrases: ['I am from the same team.', 'Some of them came home.', 'It is warm in my room.'] },
]
