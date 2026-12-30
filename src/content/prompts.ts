import type { Level } from '../lib/types'
/* id | nivel | título | tarea | mínimo de palabras | expresiones útiles separadas por , */
const RAW = `
w11 | A1 | Mi familia | Describe a dos o tres personas de tu familia: cómo son, qué hacen y qué les gusta. | 35 | she is, he has, they like, my brother
w12 | A1 | Mi casa | Describe tu casa o tu habitación: qué hay y cuál es tu lugar favorito. | 35 | there is, there are, next to, my favorite
w13 | A1 | Mi comida favorita | Cuenta qué comes en un día y qué comida te encanta o no te gusta. | 35 | for breakfast, I love, I don't like, every day
w14 | A1 | Mensaje a una amistad | Invita a alguien a tu cumpleaños: di el día, la hora, el lugar y qué hay para comer. | 35 | would you like, at eight, on Saturday, see you
w15 | A1 | Mi ciudad | Describe tu ciudad: qué lugares hay, cómo es y qué se puede hacer. | 40 | there is, you can, it is, near
w16 | A1 | Lo que sé hacer | Cuenta tres cosas que sabes hacer y dos que no, pero que quieres aprender. | 35 | I can, I can't, very well, I want to
w17 | A2 | Un día terrible | Cuenta un día en que todo salió mal, en orden y con un final. | 65 | in the morning, suddenly, because, in the end
w18 | A2 | Antes y ahora | Compara tu vida de hace diez años con la de hoy. | 65 | used to, more than, but now, better
w19 | A2 | Reseña de un restaurante | Recomienda, o no, un restaurante: comida, precio y servicio. | 60 | the best, too expensive, I recommend, the service
w20 | A2 | Nota para tu vecino | Te vas una semana. Pide a tu vecino que cuide tu casa y explica qué debe hacer. | 60 | could you, you have to, don't forget, thank you
w21 | A2 | Mis planes para este año | Escribe tres metas y cómo las vas a conseguir. | 65 | I am going to, so that, every week, I hope
w22 | A2 | Una persona que admiro | Cuenta quién es, qué ha hecho y por qué la admiras. | 65 | she was born, he started, because, the most
w23 | B1 | Carta de presentación | Solicita un empleo que te guste: experiencia, puntos fuertes y motivación. | 110 | I am writing to, I have worked, I would be, I look forward
w24 | B1 | Reclamo por una compra | Recibiste un producto roto. Explica el problema y pide una solución, con firmeza y educación. | 100 | I ordered, unfortunately, I would like, as soon as possible
w25 | B1 | Una serie que recomiendo | Resume de qué trata sin contar el final y explica a quién le gustaría. | 100 | it is about, the main character, although, I would recommend
w26 | B1 | Consejo para un amigo | Tu amigo quiere dejar los estudios. Escríbele con cariño y dale tres consejos. | 100 | if I were you, you should, have you thought about, whatever you decide
w27 | B1 | Una experiencia que me cambió | Cuenta qué pasó, cómo te sentiste y qué aprendiste. | 110 | I had never, at first, while, since then
w28 | B1 | Ventajas y desventajas de trabajar en casa | Presenta dos ventajas, dos desventajas y tu opinión. | 110 | one advantage, on the other hand, in addition, in my opinion
w29 | B2 | Redes sociales y adolescentes | ¿Deberían prohibirse a menores de 16? Argumenta y responde a la opinión contraria. | 160 | it is often said, however, whereas, therefore
w30 | B2 | Resumen de un artículo | Resume una noticia reciente con tus palabras y añade tu valoración al final. | 140 | according to, the article claims, as a result, overall
w31 | B2 | Carta al ayuntamiento | Propón una mejora para tu barrio: problema, solución, coste y beneficios. | 160 | I am writing to express, it would be, not only, I would be grateful
w32 | B2 | Si pudiera volver atrás | Cuenta una decisión que cambiarías y cómo sería tu vida hoy. | 150 | if I had, I would have, I wish, looking back
w33 | B2 | Explica un gráfico | Inventa o busca datos sobre el uso del móvil por edades y explica qué muestran. | 150 | compared to, a sharp increase, twice as, this suggests that
w34 | B2 | Reseña crítica | Reseña un libro, una película o una app: aciertos, fallos y a quién se la recomiendas. | 160 | despite, what makes, falls short, on the whole
w35 | C1 | Informe con recomendaciones | Tu empresa pierde empleados. Analiza dos causas y recomienda tres medidas concretas. | 210 | the findings suggest, a key factor, it is recommended that, failing to
w36 | C1 | Columna de opinión | Defiende una idea impopular con ingenio y argumentos sólidos. | 220 | it is tempting to, admittedly, far from, the fact remains
w37 | C1 | Correo delicado | Rechaza la propuesta de un socio importante sin dañar la relación. | 200 | having considered, regrettably, at this stage, should circumstances change
w38 | C1 | Ensayo: ¿sirven los exámenes? | Evalúa argumentos a favor y en contra, y llega a una conclusión matizada. | 230 | proponents argue, by contrast, to a certain extent, on balance
w39 | C1 | Perfil de una persona | Escribe un perfil periodístico de alguien interesante, con una escena inicial y detalles vivos. | 220 | known for, little did, what strikes me, in spite of
w40 | C1 | Discurso de graduación | Escribe un discurso breve que inspire sin caer en frases hechas. | 220 | never before, it was not until, let us, what matters
w41 | C1 | Explica algo complejo | Explica un concepto técnico a una persona curiosa que no sabe nada del tema. | 210 | in other words, think of, put simply, much like
w42 | C2 | Sátira | Propón, con total seriedad irónica, una solución absurda a un problema real. | 260 | needless to say, a modest proposal, one can only, heaven forbid
w43 | C2 | Ensayo: el valor del aburrimiento | Defiende o refuta que aburrirse es necesario para pensar. | 270 | it stands to reason, paradoxically, let alone, in the absence of
w44 | C2 | Carta abierta | Dirígete a una figura pública sobre un asunto que te importe, con respeto y contundencia. | 260 | suffice it to say, it falls to you, not least, I would urge you
w45 | C2 | Un mismo hecho, dos voces | Narra una discusión dos veces: según cada persona. Cambia tono, vocabulario y detalles. | 280 | as if, of all people, as far as, to say the least
w46 | C2 | Crítica literaria | Analiza cómo un autor consigue un efecto: ritmo, imágenes, punto de vista. | 270 | evokes, by means of, underscores, lends itself to
w47 | C2 | Refutación | Elige un argumento famoso, exponlo en su mejor versión y luego desmóntalo. | 280 | at first glance, the crux of, it does not follow, notwithstanding
w48 | C2 | Relato con final abierto | Escribe un relato breve en el que lo más importante no se diga nunca. | 280 | no sooner, all but, as though, for want of
`
export interface Prompt { id: string; level: Level; title: string; task: string; min: number; useful: string[] }
export const MORE_PROMPTS: Prompt[] = RAW.trim().split('\n').map((l) => {
  const [id, level, title, task, min, useful] = l.split(' | ').map((x) => x.trim())
  return { id, level: level as Level, title, task, min: Number(min), useful: useful.split(',').map((x) => x.trim()) }
})
