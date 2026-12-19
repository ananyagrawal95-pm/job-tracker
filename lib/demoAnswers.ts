// Sample saved answers for the public demo (/demo/answers). Generic examples,
// not anyone's real answers. Nothing here touches the database.
import type { Answer } from "./types";

const SAMPLES: [question: string, answer: string][] = [
  [
    "Why do you want to work here?",
    "I use your product every week, and I like how it makes a messy task simple. I want to work on problems where small product choices change how people work every day, and your team ships often and listens to customers. That's the kind of place I learn fastest in.",
  ],
  [
    "Tell us about a product you launched.",
    "I led the launch of a self-serve onboarding flow. Support tickets about setup were our biggest pain, so I spoke to 15 customers, mapped where they got stuck, and worked with design and engineering on a 4-step setup. We shipped it in 6 weeks and setup tickets went down by about a third.",
  ],
];

const day = 24 * 60 * 60 * 1000;
const now = Date.now();

export const DEMO_ANSWERS: Answer[] = SAMPLES.map(([question, answer], i) => ({
  id: `demo-answer-${i}`,
  question,
  answer,
  updated_at: new Date(now - i * day).toISOString(),
}));
