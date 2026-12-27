export default `
# d13 | A1 | En la tienda de ropa
A: Hello! Can I help you?
B: Yes, please. How much is this blue shirt?
A: It's twenty dollars.
B: Can I try it on?
A: Of course. What size are you?
B: Medium, I think.
A: Here you are. The mirror is over there.
B: It's a little big. Do you have a small?
q: What color is the shirt? | Blue | Black | Red | «This blue shirt».
q: What size does the customer want at the end? | Small | Medium | Large | «Do you have a small?».

# d14 | A1 | Hablar de la rutina
A: What time do you get up?
B: At half past five.
A: Really? That's early!
B: Yes, I work at a bakery. We open at seven.
A: And what do you do in the afternoon?
B: I sleep a little, and then I study English.
A: Wow. I get up at nine, and I'm always tired!
q: What time does B get up? | 5:30 | 7:00 | 9:00 | «Half past five».
q: Where does B work? | At a bakery | At a school | At a bank | «I work at a bakery».

# d15 | A1 | Una familia grande
A: Is this a photo of your family?
B: Yes! This is my mother, and these are my three brothers.
A: And who is the girl with the dog?
B: That's my cousin Lola. She lives with us.
A: Is it her dog?
B: No, it's my dog. His name is Coco.
A: He looks funny!
q: How many brothers does B have? | Three | Two | One | «My three brothers».
q: Whose dog is it? | B's | Lola's | The mother's | «It's my dog».

# d16 | A2 | Alquilar un apartamento
A: Hi, I'm calling about the apartment on Green Street.
B: Yes, it's still available. It has two bedrooms and a small balcony.
A: How much is the rent?
B: Nine hundred a month. Water is included, but electricity isn't.
A: Can I bring my cat?
B: Cats are fine. Dogs aren't allowed.
A: Great. Could I see it tomorrow after work?
B: Sure. How about half past six?
q: What is included in the rent? | Water | Electricity | Internet | «Water is included».
q: Which pet is allowed? | Cats | Dogs | None | «Cats are fine».
q: When will they meet? | Tomorrow at 6:30 | Today at 6:30 | Tomorrow at 9:00 | «Half past six».

# d17 | A2 | ¿Qué hiciste en vacaciones?
A: Welcome back! How was your vacation?
B: Amazing, but the beginning was terrible. They lost my suitcase!
A: Oh no! What did you do?
B: I bought a T-shirt and wore it for three days.
A: Three days?
B: Then my suitcase arrived. After that, we went to the mountains and saw a bear.
A: Weren't you scared?
B: It was more scared of us, I think. It ran away.
q: What was the problem at the beginning? | Lost suitcase | Bad weather | A bear | «They lost my suitcase».
q: What did the bear do? | It ran away | It attacked them | It slept | Última línea.

# d18 | A2 | Problemas con el wifi
A: The wifi isn't working again.
B: Did you turn the router off and on?
A: Yes, twice. The light is still red.
B: Let me see. Ah, the cable isn't connected.
A: Seriously? The cat was playing there this morning.
B: Well, there's your hacker.
q: What was the real problem? | A disconnected cable | A broken router | A hacker | «The cable isn't connected».
q: Who probably caused it? | The cat | B | A neighbor | Broma final.

# d19 | B1 | Devolver un favor
A: I owe you one. You saved my presentation yesterday.
B: Don't mention it. I only fixed a couple of slides.
A: A couple? You stayed until ten!
B: OK, more than a couple. How did it go in the end?
A: Really well. They want us to run the pilot in two cities instead of one.
B: That's brilliant! So, about that favor… are you any good at moving furniture?
A: Oh dear. When?
B: Saturday. I'll buy the pizza.
q: What did B do? | Helped with slides | Moved furniture | Gave the presentation | «I only fixed a couple of slides».
q: What was the result of the presentation? | The pilot will run in two cities | It was cancelled | Only one city | «Two cities instead of one».
q: What does B want? | Help on Saturday | Money | A pizza | Mover muebles.

# d20 | B1 | Hablar de una serie
A: Have you finished the series I recommended?
B: Not yet. I'm on episode five. Don't tell me anything!
A: I won't. But what do you think so far?
B: I love the plot, but I can't stand the detective. He never listens to anyone.
A: Just wait. He changes a lot.
B: I said don't tell me anything!
A: Sorry! At least I didn't mention the brother.
B: What brother?
q: What does B dislike? | The detective | The plot | The music | «I can't stand the detective».
q: What does A do by accident? | Reveals information | Turns off the TV | Forgets the title | Un spoiler.
q: "I can't stand" means… | I hate | I can't get up | I don't understand | No soporto.

# d21 | B2 | Una avería en producción
A: The site's been down for twenty minutes. What do we know?
B: The errors started right after the last deploy, so that's our main suspect.
A: Have we rolled it back?
B: It's rolling back now. It should be live again in two or three minutes.
A: Good. Has anyone told support?
B: I have. They'd already had about forty tickets.
A: Once we're stable, I want to understand why the tests didn't catch it. No blame, just facts.
B: Agreed. I suspect we never tested with an empty cart.
q: What probably caused the problem? | The last deploy | A cyberattack | Too many users | «Right after the last deploy».
q: What are they doing now? | Returning to the previous version | Writing new tests | Calling customers | Rolling back.
q: What does A want later? | To understand the cause without blaming | To fire someone | To ignore it | «No blame, just facts».

# d22 | B2 | Negociar el sueldo
A: We'd like to offer you the position, with a starting salary of fifty-two thousand.
B: Thank you, I'm really excited about the role. I was hoping for something closer to sixty, given my experience.
A: I understand. Sixty would be above our range for this level.
B: Would there be any flexibility on the salary, or perhaps on remote days?
A: I could probably stretch to fifty-six, with three remote days a week.
B: That sounds reasonable. Could you send me that in writing? I'd like to sleep on it.
q: What was the first offer? | 52,000 | 56,000 | 60,000 | Primera línea.
q: What does B get besides money? | Three remote days | A car | More holidays | Quinta línea.
q: "Stretch to" here means… | go up to | exercise | reduce to | Hacer un esfuerzo hasta.

# d23 | C1 | Un desacuerdo educado
A: I've read your proposal, and I must say it's thorough. I do have a couple of reservations, though.
B: By all means, go ahead.
A: You're assuming that customers left because of the price. The survey rather suggests it was the support.
B: I did wonder about that. But only a tenth of them answered the survey.
A: Fair point. Then surely neither of us can claim to know?
B: No. What if we rang twenty of them before committing a cent?
A: Now that I would support without reservation.
q: What do they disagree about? | Why customers left | How to write proposals | Who should call | Precio o atención.
q: What weakness does the survey have? | Few people answered | It was expensive | It was old | «Only a tenth».
q: What do they decide? | To call customers first | To cut prices | To drop the project | «Rang twenty of them».

# d24 | C2 | Cena con ironía
A: How was dinner with your future in-laws?
B: Oh, a triumph. I praised the vase, which turned out to be an urn.
A: No. Whose?
B: Uncle Bernard's. He was, I'm told, a man of few words. Fewer now, obviously.
A: Please tell me you didn't say that out loud.
B: I'd love to. The silence lasted roughly until dessert.
A: And your fiancée?
B: Laughed until she cried, thank heavens. I'm marrying well.
q: "Oh, a triumph" is… | ironic | sincere | neutral | Fue un desastre.
q: What was the vase? | An urn with ashes | A wedding gift | A lamp | Las cenizas del tío.
q: "I'd love to" here implies that B… | did say it out loud | wants to say it later | is hungry | Ojalá pudiera decirte que no.
`
