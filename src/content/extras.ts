import type { Level } from '../lib/types'

/** Sonidos difíciles para hispanohablantes, con pares mínimos [palabra con el sonido, palabra confundible]. */
export const SOUNDS: { id: string; ipa: string; name: string; tip: string; pairs: [string, string][]; phrases: string[] }[] = [
  { id: 'i', ipa: '/ɪ/ • /iː/', name: 'ship o sheep', tip: 'El español tiene una sola «i». La /ɪ/ de ship es corta y relajada, a medio camino entre «i» y «e». La /iː/ de sheep es larga y tensa, casi con sonrisa.', pairs: [['ship', 'sheep'], ['live', 'leave'], ['bit', 'beat'], ['fill', 'feel'], ['sit', 'seat']], phrases: ['It is a big ship.', 'Please leave the keys here.', 'He lives near the sea.'] },
  { id: 'ae', ipa: '/æ/ • /ʌ/', name: 'cat o cut', tip: 'Para /æ/ (cat) abre mucho la boca y estira los labios, como entre «a» y «e». La /ʌ/ (cut) es corta y relajada, con la boca casi cerrada.', pairs: [['cat', 'cut'], ['bad', 'bud'], ['ran', 'run'], ['cap', 'cup'], ['match', 'much']], phrases: ['The cat sat on my lap.', 'I had a bad cup of coffee.', 'Thanks so much for coming.'] },
  { id: 'v', ipa: '/v/ • /b/', name: 'very o berry', tip: 'En español b y v suenan igual; en inglés no. Para /v/, apoya los dientes de arriba en el labio inferior y haz vibrar el aire. Para /b/, junta los labios.', pairs: [['very', 'berry'], ['vest', 'best'], ['vote', 'boat'], ['van', 'ban'], ['vet', 'bet']], phrases: ['This is a very good movie.', 'I have never lived in Vermont.', 'We value every visitor.'] },
  { id: 'th', ipa: '/θ/ • /t/', name: 'three o tree', tip: 'Saca un poco la lengua entre los dientes y sopla sin voz. Se parece a la «z» de España. No la cambies por t ni por s.', pairs: [['three', 'tree'], ['thin', 'tin'], ['thank', 'tank'], ['both', 'boat'], ['thought', 'taught']], phrases: ['I think it is the third one.', 'Thank you for everything.', 'She was born on Thursday the thirteenth.'] },
  { id: 'dh', ipa: '/ð/ • /d/', name: 'they o day', tip: 'Igual que la anterior, pero con voz. Suena como la «d» suave de «nada». Está en the, this, that, mother.', pairs: [['they', 'day'], ['then', 'den'], ['those', 'doze'], ['though', 'dough'], ['breathe', 'breed']], phrases: ['This is my mother.', 'They live there together.', 'The weather is better than yesterday.'] },
  { id: 'sclus', ipa: '/s/ + consonante', name: 'school, no «eschool»', tip: 'No añadas una «e» al principio. Empieza con una ssss larga y une: ssss-pain, ssss-top.', pairs: [['state', 'estate'], ['steam', 'esteem'], ['sleep', 'asleep'], ['spy', 'espy']], phrases: ['I study Spanish at school.', 'She speaks very slowly.', 'The store is on this street.'] },
  { id: 'dj', ipa: '/dʒ/ • /j/', name: 'jet o yet', tip: 'La /dʒ/ (job, jet) empieza con la lengua pegada al paladar, como una «y» con golpe. La /j/ (yes, yet) es suave, como la «i» de «hielo».', pairs: [['jet', 'yet'], ['joke', 'yolk'], ['jam', 'yam'], ['jeer', 'year']], phrases: ['I got a job this year.', 'Yes, I have used it for years.', 'You are just joking.'] },
  { id: 'sh', ipa: '/ʃ/ • /tʃ/', name: 'share o chair', tip: 'La /ʃ/ es el sonido de pedir silencio: shhh. La /tʃ/ es la «ch» de «chico».', pairs: [['share', 'chair'], ['wash', 'watch'], ['ship', 'chip'], ['cash', 'catch'], ['shoes', 'choose']], phrases: ['She should choose the shoes.', 'I watch while you wash.', 'Share the chips, please.'] },
  { id: 'h', ipa: '/h/', name: 'house, no «jaus»', tip: 'La h inglesa es solo aire, como empañar un vidrio. Es más suave que la «j» española y no es muda, salvo en hour, honest, honor y heir.', pairs: [['heat', 'eat'], ['hair', 'air'], ['hold', 'old'], ['hill', 'ill'], ['hand', 'and']], phrases: ['He has a huge house.', 'How is your hand?', 'I had to wait an hour.'] },
  { id: 'z', ipa: '/z/ • /s/', name: 'eyes o ice', tip: 'La /z/ es una «s» con vibración: pon la mano en la garganta y siente el zumbido. Aparece en is, was, easy, jobs.', pairs: [['eyes', 'ice'], ['prize', 'price'], ['zoo', 'Sue'], ['rise', 'rice'], ['peas', 'peace']], phrases: ['His eyes are always closed.', 'It was easy because of the music.', 'The price of the prize is a surprise.'] },
  { id: 'ed', ipa: '/t/ /d/ /ɪd/', name: 'finales -ed', tip: 'worked = /wɜːrkt/, lived = /lɪvd/, wanted = /ˈwɑːntɪd/. Solo tras t o d se añade una sílaba.', pairs: [['worked', 'work'], ['lived', 'live'], ['wanted', 'want'], ['asked', 'ask'], ['needed', 'need']], phrases: ['I worked and she helped.', 'We wanted to go, but it rained.', 'He asked me and I decided to stay.'] },
  { id: 'schwa', ipa: '/ə/', name: 'schwa, la vocal invisible', tip: 'Es la vocal más frecuente del inglés: corta y neutra, y siempre en sílabas sin acento: about, teacher, problem. Reducirla da el ritmo natural.', pairs: [['affect', 'effect'], ['accept', 'except'], ['addition', 'edition']], phrases: ['A cup of tea for the teacher.', 'I can do it for you.', 'What are you going to do about the problem?'] },
]

/** Canciones de dominio público: letra completa. */
export const FREE_SONGS: { id: string; title: string; note: string; level: Level; lines: string[] }[] = [
  { id: 'twinkle', title: 'Twinkle, Twinkle, Little Star', note: 'Jane Taylor, 1806', level: 'A1', lines: ['Twinkle, twinkle, little star,', 'How I wonder what you are!', 'Up above the world so high,', 'Like a diamond in the sky.'] },
  { id: 'row', title: 'Row, Row, Row Your Boat', note: 'Tradicional, 1852', level: 'A1', lines: ['Row, row, row your boat', 'Gently down the stream.', 'Merrily, merrily, merrily, merrily,', 'Life is but a dream.'] },
  { id: 'saints', title: 'When the Saints Go Marching In', note: 'Tradicional', level: 'A2', lines: ['Oh, when the saints go marching in,', 'Oh, when the saints go marching in,', 'Oh Lord, I want to be in that number', 'When the saints go marching in.', 'Oh, when the sun begins to shine,', 'Oh, when the sun begins to shine,', 'Oh Lord, I want to be in that number', 'When the sun begins to shine.'] },
  { id: 'ball', title: 'Take Me Out to the Ball Game', note: 'Jack Norworth, 1908', level: 'A2', lines: ['Take me out to the ball game,', 'Take me out with the crowd;', 'Buy me some peanuts and Cracker Jack,', "I don't care if I never get back.", 'Let me root, root, root for the home team,', "If they don't win, it's a shame.", "For it's one, two, three strikes, you're out,", 'At the old ball game.'] },
  { id: 'grace', title: 'Amazing Grace', note: 'John Newton, 1779', level: 'B1', lines: ['Amazing grace! How sweet the sound', 'That saved a wretch like me!', 'I once was lost, but now am found;', 'Was blind, but now I see.', 'Through many dangers, toils and snares,', 'I have already come;', "'Tis grace hath brought me safe thus far,", 'And grace will lead me home.'] },
  { id: 'range', title: 'Home on the Range', note: 'Brewster Higley, década de 1870', level: 'B1', lines: ['Oh, give me a home where the buffalo roam,', 'Where the deer and the antelope play,', 'Where seldom is heard a discouraging word,', 'And the skies are not cloudy all day.'] },
]

/** Canciones comerciales: solo guía. La letra tiene derechos, así que se escucha en YouTube o se pega en el taller. */
export const SONGS: { title: string; artist: string; level: Level; focus: string; why: string }[] = [
  { title: 'Hello, Goodbye', artist: 'The Beatles', level: 'A1', focus: 'Opuestos y presente simple', why: 'Muy repetitiva y con vocabulario básico.' },
  { title: 'Count on Me', artist: 'Bruno Mars', level: 'A1', focus: 'If, can, will', why: 'Dicción clara y ritmo lento.' },
  { title: 'Three Little Birds', artist: 'Bob Marley', level: 'A1', focus: 'Futuro con gonna', why: 'Frases cortas que se repiten.' },
  { title: 'Perfect', artist: 'Ed Sheeran', level: 'A2', focus: 'Pasado simple y continuo', why: 'Cuenta una historia a ritmo pausado.' },
  { title: 'Yesterday', artist: 'The Beatles', level: 'A2', focus: 'Pasado y used to', why: 'Pocas palabras y muy claras.' },
  { title: 'Someone Like You', artist: 'Adele', level: 'A2', focus: 'Present perfect y estilo indirecto', why: 'Vocalización limpia.' },
  { title: "I Still Haven't Found What I'm Looking For", artist: 'U2', level: 'B1', focus: 'Present perfect', why: 'La estructura del título se repite toda la canción.' },
  { title: 'If I Were a Boy', artist: 'Beyoncé', level: 'B1', focus: 'Segundo condicional', why: 'Practica if + were y would en contexto.' },
  { title: 'Every Breath You Take', artist: 'The Police', level: 'B1', focus: 'Relativos y presente', why: 'Patrón constante y rimas claras.' },
  { title: 'Fix You', artist: 'Coldplay', level: 'B1', focus: 'When + presente, will', why: 'Lenta y emotiva, ideal para shadowing.' },
  { title: 'Wish You Were Here', artist: 'Pink Floyd', level: 'B2', focus: 'Wish + pasado', why: 'Imágenes y contrastes para interpretar.' },
  { title: 'Mr. Brightside', artist: 'The Killers', level: 'B2', focus: 'Habla rápida y reducciones', why: 'Buen reto de comprensión auditiva.' },
  { title: 'Bohemian Rhapsody', artist: 'Queen', level: 'C1', focus: 'Narración y registro dramático', why: 'Cambios de tono y vocabulario variado.' },
  { title: 'Lose Yourself', artist: 'Eminem', level: 'C2', focus: 'Velocidad, rima interna y argot', why: 'La prueba definitiva para el oído.' },
]

export const SERIES: { title: string; level: Level; accent: string; topic: string; why: string; vocab: string }[] = [
  { title: 'Extra English', level: 'A1', accent: 'Británico', topic: 'Comedia educativa', why: 'Creada para estudiantes: lenta, clara y con situaciones cotidianas.', vocab: 'neighbor=vecino/a; flat=apartamento (UK); rent=alquiler; date=cita romántica' },
  { title: 'Peppa Pig', level: 'A1', accent: 'Británico', topic: 'Infantil', why: 'Capítulos de 5 minutos con frases cortas. Funciona muy bien para adultos principiantes.', vocab: 'muddy puddle=charco de lodo; jump=saltar; silly=tonto/a; grandpa=abuelo' },
  { title: 'Friends', level: 'A2', accent: 'Estadounidense', topic: 'Comedia', why: 'Conversación diaria y mucho phrasal verb. Los temas se repiten.', vocab: 'break up=terminar una relación; hang out=pasar el rato; roommate=compañero/a de piso; get over=superar' },
  { title: 'Modern Family', level: 'B1', accent: 'Estadounidense', topic: 'Comedia', why: 'Diferentes edades y registros. Gloria muestra errores típicos de hispanohablantes.', vocab: 'in-laws=familia política; embarrassing=vergonzoso; teenager=adolescente; get along=llevarse bien' },
  { title: 'The Good Place', level: 'B1', accent: 'Estadounidense', topic: 'Comedia y filosofía', why: 'Pronunciación clara y temas de conversación interesantes.', vocab: 'afterlife=más allá; selfish=egoísta; choice=elección; deserve=merecer' },
  { title: 'Stranger Things', level: 'B1', accent: 'Estadounidense', topic: 'Misterio', why: 'La trama visual ayuda a entender sin subtítulos.', vocab: 'missing=desaparecido/a; lab=laboratorio; weird=raro/a; creepy=espeluznante' },
  { title: 'Black Mirror', level: 'B2', accent: 'Británico y otros', topic: 'Tecnología', why: 'Episodios independientes sobre tecnología y sociedad, perfectos para debatir.', vocab: 'device=dispositivo; rating=calificación; consent=consentimiento; outcome=resultado' },
  { title: 'The IT Crowd', level: 'B2', accent: 'Británico e irlandés', topic: 'Tecnología y comedia', why: 'Humor de soporte técnico con acentos variados.', vocab: 'turn it off and on again=apagar y encender; basement=sótano; clueless=despistado/a; nerd=friki' },
  { title: 'Silicon Valley', level: 'B2', accent: 'Estadounidense', topic: 'Startups y programación', why: 'Vocabulario real de startups y código. Contiene lenguaje fuerte.', vocab: 'pitch=presentación para vender una idea; funding=financiación; equity=participación accionaria; launch=lanzamiento' },
  { title: 'Mr. Robot', level: 'C1', accent: 'Estadounidense', topic: 'Ciberseguridad', why: 'Narración interior y términos de seguridad. Tono oscuro.', vocab: 'breach=vulneración; vulnerability=vulnerabilidad; encrypt=cifrar; paranoia=paranoia' },
  { title: 'Halt and Catch Fire', level: 'C1', accent: 'Estadounidense', topic: 'Historia de la informática', why: 'Negociaciones y pasión técnica en los inicios de la computadora personal.', vocab: 'reverse engineering=ingeniería inversa; prototype=prototipo; competitor=competidor; bold=audaz' },
  { title: 'Sherlock', level: 'C1', accent: 'Británico', topic: 'Misterio', why: 'Diálogo muy rápido y vocabulario preciso.', vocab: 'clue=pista; deduction=deducción; witness=testigo; alibi=coartada' },
  { title: 'Peaky Blinders', level: 'C2', accent: 'Birmingham', topic: 'Drama histórico', why: 'Acento regional marcado. Pone a prueba el oído avanzado.', vocab: 'bookmaker=corredor de apuestas; razor=navaja; copper=policía (coloquial); allegiance=lealtad' },
]

export const PROMPTS: { id: string; level: Level; title: string; task: string; min: number; useful: string[] }[] = [
  { id: 'w1', level: 'A1', title: 'Preséntate', task: 'Escribe quién eres, de dónde eres, a qué te dedicas y qué te gusta.', min: 30, useful: ['I am', 'I live in', 'I like', 'because'] },
  { id: 'w2', level: 'A1', title: 'Un día normal', task: 'Describe tu rutina de la mañana a la noche.', min: 40, useful: ['usually', 'then', 'at seven', 'never'] },
  { id: 'w3', level: 'A2', title: 'El fin de semana pasado', task: 'Cuenta qué hiciste, con quién y cómo te sentiste.', min: 60, useful: ['first', 'after that', 'finally', 'went'] },
  { id: 'w4', level: 'A2', title: 'Mi próximo viaje', task: 'Cuenta adónde vas a ir, qué vas a hacer y qué necesitas.', min: 60, useful: ['going to', 'I need to', 'because', 'maybe'] },
  { id: 'w5', level: 'B1', title: 'Correo a un cliente', task: 'Un pedido se retrasó. Discúlpate, explica la causa y ofrece una solución.', min: 90, useful: ['I am sorry', 'due to', 'we will', 'please let me know'] },
  { id: 'w6', level: 'B1', title: 'Explica tu proyecto', task: 'Describe una app, un análisis o un proyecto que hayas hecho o quieras hacer.', min: 100, useful: ['the purpose', 'so far', 'the main problem', 'in the future'] },
  { id: 'w7', level: 'B2', title: '¿Reemplazará la IA a los programadores?', task: 'Da tu opinión con dos razones, un ejemplo y un contraargumento.', min: 150, useful: ['however', 'although', 'for instance', 'in conclusion'] },
  { id: 'w8', level: 'B2', title: 'Informe de un incidente', task: 'Un servicio estuvo caído dos horas. Explica qué pasó, por qué y qué se hará.', min: 140, useful: ['was caused by', 'as a result', 'should have', 'in order to'] },
  { id: 'w9', level: 'C1', title: 'Propuesta persuasiva', task: 'Convence a la dirección de invertir en formación de idiomas para el equipo.', min: 200, useful: ['not only', 'it is essential that', 'arguably', 'in the long run'] },
  { id: 'w10', level: 'C2', title: 'Ensayo: ¿progreso o comodidad?', task: 'Analiza si la tecnología nos hace más libres o solo más cómodos. Cuida matices y tono.', min: 250, useful: ['nevertheless', 'let alone', 'by virtue of', 'be that as it may'] },
]

export const TALKS: { id: string; level: Level; title: string; prompt: string; hints: string[] }[] = [
  { id: 't1', level: 'A1', title: 'Introduce yourself', prompt: 'Hi! What is your name, and where are you from?', hints: ['My name is…', 'I am from…', 'I work as…'] },
  { id: 't2', level: 'A2', title: 'Last weekend', prompt: 'Tell me about your last weekend. What did you do?', hints: ['On Saturday I…', 'Then we went…', 'It was…'] },
  { id: 't3', level: 'A2', title: 'At a restaurant', prompt: 'Good evening! Are you ready to order?', hints: ['I would like…', 'Can I have…', 'How much is…?'] },
  { id: 't4', level: 'B1', title: 'Job interview', prompt: 'Thanks for coming in. Could you tell me about yourself and your experience?', hints: ['I have been working…', 'I am good at…', 'I would like to…'] },
  { id: 't5', level: 'B1', title: 'Tech support call', prompt: 'Hello, technical support. What seems to be the problem with your computer?', hints: ['It stopped working when…', 'I have already tried…'] },
  { id: 't6', level: 'B2', title: 'Explain your code', prompt: 'I am reviewing your pull request. Why did you choose this approach?', hints: ['The main reason is…', 'If I had used…', 'The trade-off is…'] },
  { id: 't7', level: 'B2', title: 'Debate: AI and jobs', prompt: 'Some people say AI will take most office jobs within a decade. Do you agree?', hints: ['I see your point, but…', 'For instance…', 'On the other hand…'] },
  { id: 't8', level: 'C1', title: 'Negotiate a deadline', prompt: 'We really need this finished two weeks earlier than planned. Can you make that happen?', hints: ['It might be possible if…', 'I am afraid that…', 'What if we…?'] },
  { id: 't9', level: 'C2', title: 'Talk to a skeptical investor', prompt: 'Frankly, I have heard a dozen pitches like yours this week. Why should I care?', hints: ['With all due respect…', 'What sets us apart is…'] },
]

export const CHANNELS: { name: string; for: string; url: string }[] = [
  { name: 'Francisco Ochoa • Inglés Fácil', for: 'Gramática explicada en español (A1–B1)', url: 'https://www.youtube.com/results?search_query=Francisco+Ochoa+Ingl%C3%A9s+F%C3%A1cil+Todo' },
  { name: 'BBC Learning English', for: 'Escucha, noticias y pronunciación', url: 'https://www.youtube.com/results?search_query=BBC+Learning+English' },
  { name: 'VOA Learning English', for: 'Noticias leídas despacio (A2–B1)', url: 'https://www.youtube.com/results?search_query=VOA+Learning+English' },
  { name: 'Rachel’s English', for: 'Pronunciación estadounidense', url: 'https://www.youtube.com/results?search_query=Rachel%27s+English+pronunciation' },
  { name: 'YouGlish', for: 'Oír una palabra en videos reales', url: 'https://youglish.com/' },
]
