// Diálogos para escuchar. A: / B: son las dos voces.
export default `
# d01 | A1 | En la cafetería
A: Good morning! What can I get you?
B: Hi. Can I have a coffee and a sandwich, please?
A: Sure. Do you want milk in your coffee?
B: No, thank you. How much is it?
A: It's seven dollars.
B: Here you are.
q: What does the customer order? | Coffee and a sandwich | Tea and a sandwich | Coffee and cake | Lo pide en su primera frase.
q: How much is it? | Seven dollars | Eleven dollars | Seventy dollars | «It's seven dollars».

# d02 | A1 | Conocer a alguien
A: Hi, I'm Sam. Are you new here?
B: Yes, I am. My name is Lucía. I'm from Colombia.
A: Nice to meet you, Lucía. What do you do?
B: I'm a designer. And you?
A: I'm a programmer. I work on the third floor.
B: Great! See you at lunch.
q: What is Lucía's job? | Designer | Programmer | Teacher | «I'm a designer».
q: Where does Sam work? | On the third floor | On the first floor | At home | «On the third floor».

# d03 | A2 | Pedir direcciones
A: Excuse me, how do I get to the train station?
B: Go straight for two blocks and turn left at the bank.
A: Left at the bank. Is it far?
B: No, it's about ten minutes on foot. But hurry up, it's raining soon!
A: Is there a bus?
B: Yes, number fifteen stops over there. It comes every twenty minutes.
q: Where do you turn left? | At the bank | At the station | At the bus stop | «Turn left at the bank».
q: How long does it take on foot? | About ten minutes | Fifteen minutes | Twenty minutes | 15 es el autobús y 20 su frecuencia.
q: How often does the bus come? | Every twenty minutes | Every ten minutes | Every fifteen minutes | «Every twenty minutes».

# d04 | A2 | En el médico
A: What seems to be the problem?
B: I've had a headache since Monday, and I can't sleep.
A: Have you taken any medicine?
B: Only some tea with honey.
A: How many hours a day do you spend in front of a screen?
B: Around eleven, I think.
A: That's too much. You should take breaks and drink more water. Come back if it isn't better in a week.
q: When did the headache start? | On Monday | A week ago | Yesterday | «Since Monday».
q: What does the doctor think is the problem? | Too much screen time | Too much tea | Too little food | «Eleven hours… That's too much».

# d05 | A2 | Cambio de planes
A: Hey, are we still meeting at six?
B: Sorry, I'm going to be late. I'm still at work.
A: No problem. What about seven thirty?
B: Perfect. Shall we go to the Italian place?
A: It's closed on Mondays. Let's try the new Thai restaurant.
B: Good idea. I'll book a table.
q: What time will they meet? | 7:30 | 6:00 | 7:00 | «What about seven thirty? — Perfect».
q: Why don't they go to the Italian restaurant? | It's closed | It's expensive | It's full | «It's closed on Mondays».

# d06 | B1 | Entrevista de trabajo
A: So, tell me a little about yourself.
B: I've been working as a support agent for three years, and I've been learning to program since last January.
A: Why do you want to change careers?
B: I enjoy solving problems, but I'd like to fix them at the source instead of just answering tickets.
A: Interesting. What's the most difficult thing you've built so far?
B: A small app that organizes shifts for my team. It isn't perfect, but twelve people use it every day.
A: That's impressive. If we offered you the job, when could you start?
B: I'd need to give two weeks' notice.
q: How long has the candidate worked in support? | Three years | Since January | Two weeks | «For three years».
q: Why do they want to change? | To fix problems at the source | To earn more money | To avoid people | Su segunda respuesta.
q: What does the app do? | Organizes shifts | Answers tickets | Teaches programming | «Organizes shifts for my team».

# d07 | B1 | Daily stand-up
A: Morning, everyone. Let's keep this short. Priya, do you want to start?
B: Sure. Yesterday I finished the login page. Today I'm going to write the tests.
A: Any blockers?
B: Yes, actually. I'm still waiting for access to the database. I asked on Tuesday, but nobody has replied.
A: OK, I'll chase that up right after this meeting.
B: Thanks. If I get access by noon, everything will be ready tomorrow.
q: What did Priya finish? | The login page | The tests | The database | «Yesterday I finished the login page».
q: What is blocking her? | She has no database access | The tests fail | She is ill | «Still waiting for access».
q: "Chase that up" means… | try to get a response | run after someone | cancel it | Dar seguimiento.

# d08 | B1 | Problemas con un pedido
A: Customer service, how can I help?
B: Hello. I ordered a keyboard two weeks ago, and it still hasn't arrived.
A: I'm sorry about that. Could you give me your order number?
B: It's four, seven, double two, nine.
A: Thank you. It seems the package was returned because the address was incomplete.
B: Oh, I must have forgotten the apartment number.
A: Don't worry. We can send it again for free, or give you a refund.
B: Please send it again.
q: Why hasn't the package arrived? | The address was incomplete | It was stolen | It was too heavy | «The address was incomplete».
q: What is the order number? | 47229 | 47292 | 4729 | «Double two» = 22.
q: What does the customer choose? | A new delivery | A refund | A discount | «Please send it again».

# d09 | B2 | ¿Oficina o remoto?
A: Have you heard? They want us back in the office four days a week.
B: You're joking. I moved out of the city precisely because they told us remote work was permanent.
A: I know. To be fair, I do miss chatting with people. But the commute would take me three hours a day.
B: I wouldn't mind two days. Four seems excessive, especially as our results have improved.
A: Some of us are putting together a proposal. We'd rather negotiate than just complain.
B: Count me in. If they'd asked us first, there wouldn't be so much resentment.
q: Why did B leave the city? | Remote work was supposed to be permanent | The rent was high | They changed jobs | «Precisely because they told us…».
q: What does A miss about the office? | Talking to people | The commute | The coffee | «I do miss chatting with people».
q: "Count me in" means… | I want to participate | Give me the numbers | I disagree | Cuenta conmigo.

# d10 | B2 | Retro del proyecto
A: Overall, I'd say the launch went well, but we cut it rather fine.
B: That's putting it mildly. We found a critical bug two hours before the release.
A: We should have tested it on older phones much sooner.
B: Agreed. And if the requirements hadn't changed in the last week, we'd have had time.
A: So what do we do differently next time?
B: Freeze the requirements ten days before, and automate the device tests.
q: When was the bug found? | Two hours before the release | Two days before | After the launch | «Two hours before the release».
q: "That's putting it mildly" means the situation was… | worse than described | better than described | exactly as described | Atenuación irónica.
q: What will they do next time? | Freeze requirements earlier | Launch faster | Stop testing old phones | Última intervención.

# d11 | C1 | Podcast: ¿regular la IA?
A: So, should governments regulate artificial intelligence now, or would that be premature?
B: I'd argue it's less a question of when than of what. Regulating the technology itself is rather like regulating mathematics. Regulating its use in, say, hiring or healthcare makes far more sense.
A: But critics would say that by the time harm is visible, it's too late.
B: That's a fair point, and I wouldn't dismiss it. Still, badly written rules tend to entrench the largest companies, since they're the only ones who can afford to comply.
A: So you're advocating caution on both sides.
B: Caution, yes, but not paralysis. Doing nothing is also a decision.
q: What does the guest prefer to regulate? | Specific uses | The mathematics | Only small companies | «Regulating its use…».
q: What is the danger of bad rules? | They benefit big companies | They are too short | They stop healthcare | «Tend to entrench the largest companies».
q: The guest's tone is… | balanced | aggressive | indifferent | Reconoce argumentos de ambos lados.

# d12 | C2 | Crítica entre colegas
A: So, you've read the draft. Don't hold back.
B: Well, it's certainly ambitious.
A: Ouch. That bad?
B: No, no. The central argument is sound; it's just that it takes eleven pages to show its face. I'd lose the introduction altogether.
A: But I slaved over that introduction!
B: I dare say you did, and it shows. That's rather the problem.
A: Fine. I'll sleep on it. You're usually right, annoyingly.
q: What does "ambitious" suggest here? | A polite criticism | Sincere admiration | A lack of interest | Eufemismo: A lo entiende como crítica.
q: What is B's advice? | Remove the introduction | Add eleven pages | Change the argument | «I'd lose the introduction altogether».
q: "I'll sleep on it" means… | I'll think about it until tomorrow | I'm tired | I'll ignore it | Consultarlo con la almohada.
`
