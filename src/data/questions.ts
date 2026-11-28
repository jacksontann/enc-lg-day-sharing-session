export type Category = "fun" | "personal" | "deep" | "faith";

export interface Question {
  id: string;
  category: Category;
  text: string;
  /** Real Talk only: the theme shown on the card. */
  topic?: string;
  /** Real Talk only: position in the fixed order (1-based). */
  step?: number;
}

const fun = [
  "What's your current obsession?",
  "What's your ideal way to spend a Saturday?",
  "What's something you could talk about for hours?",
  "What's your go-to food when you're hungry?",
  "What's something popular that you just don't understand the hype about?",
  "If you could travel anywhere tomorrow, where would you go?",
  "What's your most random talent?",
  "What song have you been playing a lot recently?",
  "What's something that instantly puts you in a good mood?",
  "What's your most unreasonable pet peeve?",
  "If you had RM1,000 to spend on yourself, what would you buy?",
  "What's the funniest thing that's happened to you recently?",
  "What app do you spend the most time on?",
  "What were you obsessed with as a kid?",
  "What's your most unpopular food opinion?",
  "If you could instantly become good at something, what would it be?",
  "What's a movie or series you wish you could watch again for the first time?",
  "Are you more of a stay-at-home or go-out person?",
  "What's something you always end up spending money on?",
  "What's the most spontaneous thing you've ever done?",
  "If you had an entire week with no responsibilities, what would you do?",
  "What's something you're surprisingly competitive about?",
  "What's a random thing you really want to try someday?",
  "What's your favourite way to waste time?",
  "If we could organise any lifegroup outing, what would you want to do?",
];

const personal = [
  "What's been taking up most of your time lately?",
  "What's something you're looking forward to right now?",
  "What's something most people here probably don't know about you?",
  "What are you like once you're comfortable around someone?",
  "What kind of people do you naturally get along with?",
  "What's something you've been enjoying about life recently?",
  "What's something you were really into when you were younger?",
  "What does a normal day in your life look like?",
  "What's something you're currently trying to get better at?",
  "Are you usually the person who starts conversations or waits for someone else to start?",
  "What's one small thing that made you happy this week?",
  "What's something you really appreciate in a friend?",
  "Who do you usually spend most of your time with?",
  "What's something you wish you had more time for?",
  "What were you like when you first started coming to church?",
  "What's something you've always wanted to learn?",
  "What's something you think you've changed your mind about as you've gotten older?",
  "What kind of environment makes you feel most comfortable?",
  "What's a memory from this year that stands out to you?",
  "Do you prefer having a plan or just going with the flow?",
  "What's something you're proud of accomplishing recently?",
  "What do you normally do to recharge after a long week?",
  "What's something you're excited to experience in the future?",
  "What's a small thing someone can do that makes you feel appreciated?",
  "What's something you'd love for us to do more often as a lifegroup?",
];

// Round 2 (Real Talk): a short, fixed path asked in this order.
const realTalk: { category: Category; topic: string; text: string }[] = [
  { category: "faith", topic: "Church", text: "What first brought you to church, and what keeps you coming?" },
  {
    category: "deep",
    topic: "Lifegroup",
    text: "Whether you've just joined this lifegroup or been around a while, what has the change been like for you?",
  },
  { category: "faith", topic: "God and me", text: "How would you describe your relationship with God lately?" },
  {
    category: "faith",
    topic: "Near and far",
    text: "When do you feel closest to God, and when does He feel far away?",
  },
  {
    category: "deep",
    topic: "Trust",
    text: "Is there something in your life right now that you're finding hard to trust God with?",
  },
  { category: "faith", topic: "Prayer", text: "What's one thing you'd like us to pray for you about?" },
];

const build = (category: Category, list: string[]): Question[] =>
  list.map((text, i) => ({
    id: `${category}-${String(i + 1).padStart(2, "0")}`,
    category,
    text,
  }));

export const REAL_TALK: Question[] = realTalk.map((q, i) => ({
  id: `realtalk-${String(i + 1).padStart(2, "0")}`,
  category: q.category,
  text: q.text,
  topic: q.topic,
  step: i + 1,
}));

export const QUESTIONS: Question[] = [
  ...build("fun", fun),
  ...build("personal", personal),
  ...REAL_TALK,
];

export const CATEGORY_LABELS: Record<Category, string> = {
  fun: "Fun",
  personal: "Personal",
  deep: "Deep",
  faith: "Faith",
};
