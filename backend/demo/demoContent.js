// Made-up people and posts for `npm run dev:demo`. Nothing here is used by the real app.

// Small drawings stored as text, because the demo has no image storage
const createCover = (colour, lightColour, shape) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750" width="1200" height="750">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${lightColour}"/><stop offset="1" stop-color="${colour}"/>
    </linearGradient></defs>
    <rect width="1200" height="750" fill="url(#sky)"/>${shape}</svg>`;
  return { url: `data:image/svg+xml,${encodeURIComponent(svg)}`, colour };
};

const HILLS = `<circle cx="880" cy="210" r="90" fill="#FFF3D6"/>
  <path d="M0 560 L260 300 L470 520 L700 260 L1200 620 V750 H0Z" fill="#12303F" opacity=".75"/>
  <path d="M0 660 Q300 540 620 650 T1200 600 V750 H0Z" fill="#0B1F2A"/>`;
const WAVES = `<circle cx="300" cy="230" r="110" fill="#FFE2B8"/>
  <path d="M0 440 Q150 390 300 440 T600 440 T900 440 T1200 440 V750 H0Z" fill="#FFFFFF" opacity=".25"/>
  <path d="M0 560 Q150 500 300 560 T600 560 T900 560 T1200 560 V750 H0Z" fill="#FFFFFF" opacity=".3"/>`;
const BOWL = `<ellipse cx="600" cy="390" rx="330" ry="90" fill="#FFF8EC"/>
  <ellipse cx="600" cy="385" rx="280" ry="65" fill="#F2B23E"/>
  <path d="M270 400 Q300 650 600 660 T930 400Z" fill="#FFF8EC"/>
  <circle cx="520" cy="375" r="24" fill="#4F7A35"/><circle cx="660" cy="395" r="30" fill="#C8402F"/>`;
const WINDOWS = `<rect x="170" y="150" width="520" height="380" rx="18" fill="#FFFFFF" opacity=".92"/>
  <rect x="210" y="210" width="300" height="24" rx="12" fill="#20242E"/>
  <rect x="210" y="265" width="420" height="18" rx="9" fill="#9AA3B5"/>
  <rect x="210" y="305" width="360" height="18" rx="9" fill="#9AA3B5"/>
  <rect x="560" y="330" width="460" height="290" rx="18" fill="#20242E"/>
  <rect x="600" y="385" width="250" height="22" rx="11" fill="#FFFFFF"/>`;
const LEAVES = `<path d="M600 700 Q560 420 620 120" stroke="#173B22" stroke-width="14" fill="none"/>
  <ellipse cx="480" cy="330" rx="150" ry="58" transform="rotate(28 480 330)" fill="#DDEFCB"/>
  <ellipse cx="740" cy="260" rx="150" ry="58" transform="rotate(-30 740 260)" fill="#BFE0A4"/>
  <ellipse cx="470" cy="520" rx="150" ry="58" transform="rotate(24 470 520)" fill="#BFE0A4"/>
  <ellipse cx="720" cy="470" rx="150" ry="58" transform="rotate(-26 720 470)" fill="#DDEFCB"/>`;

const createAvatar = (colour) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80">
    <rect width="80" height="80" fill="${colour}"/><circle cx="40" cy="31" r="14" fill="#FFF3E4"/>
    <path d="M12 80 Q16 50 40 50 T68 80Z" fill="#FFF3E4"/></svg>`;
  return { url: `data:image/svg+xml,${encodeURIComponent(svg)}` };
};

// The demo user is added to this list by dev-server.js under the name "demo"
const authors = {
  meera: {
    fullName: "Meera Krishnan",
    email: "meera@example.com",
    bio: "Slow trains, cheap notebooks and the occasional map drawn from memory.",
    avatar: createAvatar("#B4532A"),
  },
  tomas: {
    fullName: "Tomás Herrera",
    email: "tomas@example.com",
    bio: "Backend developer. I write down the mistakes so I only make them twice.",
  },
  long: {
    fullName: "Maximiliana Konstantinopoulou-Featherstonehaugh III",
    email: "maximiliana@example.com",
    bio: "Cook, gardener and owner of a name that does not fit on forms.",
    avatar: createAvatar("#3F7A4B"),
  },
  ji: { fullName: "Ji-ho", email: "jiho@example.com", bio: "" },
};

const NIGHT_TRAIN = `The ticket inspector woke us at four to say the sea was on the left.

Nobody in the carriage had asked him to. He walked the whole train, knocking on each door, and by the time he reached the end every window had a face in it.

## What to bring

- A scarf, because the heating has two settings: off and desert
- Something to share. Oranges are best
- A paper timetable, since the signal disappears after the second tunnel

## The part nobody photographs

Between three and four in the morning the train stops at a station with no name board. A man sells tea from a bicycle. He has exactly as many cups as there are people awake, and I still do not know how.

> You do not take this train to arrive. You take it to have been on it.

## Booking a berth

1. Go to the station a day early. The website sells only half of the beds.
2. Ask for the *upper* berth on the sea side.
3. Keep the ticket. It is checked when you **leave**, not when you board.

We arrived forty minutes late, and not one person complained.`;

const QUERY_PLANS = `Our slowest page had been slow for so long that people had started making coffee around it.

It listed a customer's orders, newest first. With a hundred orders it was instant. With two million it took **eleven seconds**, and the graph only went one way.

## Look before you guess

Everyone on the team had a theory. Mine was the network. All of them were wrong, and one command would have told us:

\`\`\`js
const plan = await orders
  .find({ customer: customerId })
  .sort({ createdAt: -1 })
  .limit(20)
  .explain("executionStats");

console.log(plan.executionStats.totalDocsExamined);
// 2000000
\`\`\`

Two million documents read, to show twenty. The database was not slow. It was doing an enormous amount of work that we had asked for without noticing.

## Why the index we had did not help

There was already an index on \`customer\`. It found the right orders quickly, and then the database had to load every one of them and sort them in memory.

An index is a sorted list. If you think of a phone book sorted by surname, it is easy to find every Silva. It is not easy to find the Silva who moved in most recently. For that, you would want the book sorted by surname *and then* by date.

| Index | Documents read | Time |
|---|---|---|
| None | 2,000,000 | 11.2 s |
| \`customer\` | 41,300 | 640 ms |
| \`customer, createdAt\` | 20 | 3 ms |

## The fix

One line:

\`\`\`js
orderSchema.index({ customer: 1, createdAt: -1 });
\`\`\`

The order of the fields matters. Put the fields you match exactly first, then the field you sort by, and last any field you use in a range such as "more than 50 euros". If you remember nothing else from this post, remember *match, sort, range*.

## What it cost

Indexes are not free. Each one is another list that has to be updated on every write, and it takes up memory that your other lists would like to have.

- Writes to this collection became about 4% slower
- The index takes 60 MB
- We deleted the old \`customer\` index, because the new one covers it

That last point is easy to miss. An index on two fields can do everything an index on its first field can do, so keeping both is pure cost.

## What I do now

1. Before adding an index, run \`explain\` and write down the number of documents read.
2. Add the index and run it again. If the number did not fall, remove the index.
3. Once a month, list the indexes nobody has used and ask why they are there.

We shipped it on a Tuesday afternoon. Nobody said a word about it, which is the best review a database change can get. The coffee machine, however, has been noticeably less busy.`;

// The newest post comes first. `cover` is left out on about half of them on purpose.
const posts = [
  {
    author: "meera",
    title: "A night train along the coast",
    tags: ["travel"],
    body: NIGHT_TRAIN,
    cover: createCover("#1D5C80", "#F0B58A", HILLS),
    likesCount: 1200,
    summary:
      "The author takes a slow night train along the coast. An inspector wakes everyone at four to see the sea. The post ends with practical advice on booking an upper berth.",
  },
  {
    author: "tomas",
    title: "The index that took a page from eleven seconds to three milliseconds",
    tags: ["databases", "career"],
    body: QUERY_PLANS,
    likesCount: 348,
  },
  {
    author: "long",
    title: "Lemon rice for people who are already hungry",
    tags: ["food"],
    body: `Cook the rice yesterday. If you did not, spread it on a tray and open a window.

## You need

- 2 cups of cold rice
- 1 lemon, and a second one for courage
- A spoon of mustard seeds
- Peanuts, curry leaves, turmeric, salt

## Then

1. Heat the oil until one mustard seed pops. Add the rest.
2. Add the peanuts and wait until they smell like a fairground.
3. Curry leaves go in last. **Stand back.**
4. Turn off the heat *before* you add the lemon, or it turns bitter.

Mix with your hands. Eat from the pan. Nobody is watching.`,
    cover: createCover("#C26A12", "#F7D774", BOWL),
    likesCount: 87,
  },
  {
    author: "ji",
    title: "Small hours",
    tags: ["poetry"],
    body: `The kettle learns my name before the sun does.

*Steam on the window,*
*a city drawn with one finger,*
*gone by seven.*`,
    likesCount: 0,
  },
  {
    author: "demo",
    title: "I deleted half of my useEffect calls and nothing broke",
    tags: ["react"],
    body: `Most of my effects were copying one piece of state into another.

Here is the kind of code I kept finding:

\`\`\`jsx
const [fullName, setFullName] = useState("");

useEffect(() => {
  setFullName(firstName + " " + lastName);
}, [firstName, lastName]);
\`\`\`

It renders twice, and for a moment it shows the *old* name. This does neither:

\`\`\`jsx
const fullName = firstName + " " + lastName;
\`\`\`

## A question to ask

> Is this effect talking to something outside React?

If the answer is no, you can probably work out the value while rendering. Effects are for timers, subscriptions, requests and the document title.`,
    cover: createCover("#3B4FA8", "#A9C4F5", WINDOWS),
    likesCount: 412,
  },
  {
    author: "tomas",
    title:
      "What I wish somebody had told me before I accepted the promotion, moved to a new city, and tried to lead a team of nine people",
    tags: ["career"],
    body: `Nobody tells you that the job you were good at is the one you are leaving.

For the first month I kept writing code at night, to feel useful. The team noticed before I did. What helped, in order:

1. One short conversation a week with each person, with no agenda
2. Saying "I do not know yet" out loud
3. Writing down every decision, and **why**

The third one felt slow. Six months later it was the only reason we did not repeat an argument about queues for the third time.`,
    likesCount: 156,
  },
  {
    author: "meera",
    title: "Three days on an island with no cars",
    tags: ["travel", "food"],
    body: `The ferry leaves you on a beach, and then it simply goes away.

You walk everywhere. By the second day your feet know the path to the bakery, and by the third the baker knows your order.

### Day one
Get lost. It takes forty minutes to cross the island, so you cannot do it badly.

### Day two
Swim before breakfast. Eat grilled sardines with your fingers.

### Day three
Miss the ferry. There is another one tomorrow.`,
    cover: createCover("#0F7C86", "#F9C9A8", WAVES),
    likesCount: 73,
  },
  {
    author: "ji",
    title: "Instructions for a borrowed umbrella",
    tags: ["poetry"],
    body: `Return it on a dry day, so that nobody has to thank you in the rain.

Shake it once for the street and once for luck. Leave it by the door, closed, like a question you have decided not to ask.`,
    likesCount: 9,
  },
  {
    author: "long",
    title: "A windowsill garden that survived me",
    tags: ["food"],
    body: `I have killed a cactus. Start from there.

These four are still alive after a year of neglect:

- **Mint**, which cannot be stopped
- **Chives**, which grow back out of spite
- **Thyme**, which likes to be forgotten
- **Spring onions** from the shop, standing in a glass of water

Water them when the soil is dry up to your first knuckle. That is the entire secret.`,
    cover: createCover("#3F7A4B", "#D9E8A8", LEAVES),
    likesCount: 31,
  },
  {
    author: "tomas",
    title: "When one document is better than five tables",
    tags: ["databases"],
    body: `Keep together what you read together.

That is the whole rule. An order and its lines are always shown on the same screen, so they can live in one document. A user and their ten thousand comments are not, so they should not.

Ask two questions:

1. Do I ever need this part **on its own**?
2. Can this list grow **without a limit**?

Two times "no" means: put it inside. Anything else means: give it its own collection and store an id.`,
    likesCount: 64,
  },
  {
    author: "ji",
    title: "Forms in React without tears",
    tags: ["react"],
    body: `Start with the browser, because it already knows how to do forms.

A label, a name and a submit button will take you further than any library:

\`\`\`jsx
const handleSubmit = (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  savePost(form.get("title"));
};
\`\`\`

Add state only for the fields that change something else on the screen while you type. A character counter needs it. A postcode does not.`,
    cover: createCover("#7A3E9D", "#F3B6D2", WINDOWS),
    likesCount: 205,
  },
  {
    author: "demo",
    title: "Saying no to a job offer",
    tags: ["career"],
    body: "I wrote the email six times, and the version I sent was two sentences long. They replied within the hour, kindly, and asked me to keep in touch. I had been more afraid of the email than of the job.",
    likesCount: 18,
  },
  {
    author: "meera",
    title: "Packing for the mountains, badly",
    tags: ["travel"],
    body: `I carried a full-size hairdryer to 3,800 metres, where there was no electricity.

Learn from me. Pack, then remove a third. Then put the **rain jacket** back in, because you will have removed the rain jacket.

- Two pairs of good socks beat six pairs of bad ones
- Snacks are equipment
- Your phone battery hates the cold, so sleep with it`,
    cover: createCover("#5A4A9C", "#F6A58B", HILLS),
    likesCount: 540,
  },
  {
    author: "long",
    title: "Soup",
    tags: ["food", "poetry"],
    body: "Onion, patience, salt.",
    likesCount: 2,
  },
];

// `post` is the position in the list above, starting at 0
const comments = [
  { post: 0, author: "tomas", content: "The tea seller! I have met him. I also cannot explain the cups." },
  { post: 0, author: "ji", content: "Booked the upper berth because of this." },
  {
    post: 0,
    author: "long",
    content:
      "I took this train in the other direction last winter and can confirm everything, including the heating. One thing to add: the dining car closes the moment you start walking towards it, so eat before you board or make friends with somebody who packed oranges.",
  },
  { post: 0, author: "demo", content: "Which side is the sea on when you travel north?" },
  { post: 1, author: "demo", content: "Match, sort, range. Written on a sticky note now." },
  { post: 1, author: "meera", content: "I do not work with databases and still read all of it." },
  { post: 2, author: "meera", content: "A second lemon for courage. Yes." },
  { post: 4, author: "tomas", content: "We removed eleven of these last week." },
  { post: 4, author: "ji", content: "The question at the end is the useful part, thank you." },
  { post: 5, author: "demo", content: "Point two is the hard one." },
  { post: 13, author: "ji", content: "No notes." },
];

// What the demo user has already done, so that every kind of card can be seen
const demoUserActivity = { read: [0, 2, 5, 9], liked: [0, 5, 10], saved: [1, 2] };

module.exports = { authors, posts, comments, demoUserActivity };
