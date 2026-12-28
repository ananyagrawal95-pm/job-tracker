// Case studies: write-ups of other things I've built, shown on the public /case-studies page.
// To add a new one, copy the object below, change the text, and put it FIRST in the list
// (newest at the top). "slug" is the web address: /case-studies/<slug>.

export type CaseStudy = {
  slug: string;
  title: string;
  summary: string; // one line for the list page
  role: string;
  shipped: string;
  builtWith: string;
  problem: string[];
  sections: { heading: string; intro?: string; points?: string[]; numbered?: boolean; body?: string }[];
  learned: string[];
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "shadowcap-weekly-digest",
    title: "AI weekly portfolio digest for ShadowCap",
    summary:
      "A Claude skill that turns a mutual fund distributor's back-office reports into 25 personal weekly client emails, which he reviews and sends.",
    role: "Product owner and builder (side project)",
    shipped: "Dec 2026",
    builtWith: "Claude (skill), Claude in Chrome, Gmail",
    problem: [
      "ShadowCap is a mutual fund distribution business with about 25 clients. The distributor who runs it was so busy that his clients rarely heard from him, and low contact is how clients drift away. He needed regular, personal updates without writing 25 emails a week.",
    ],
    sections: [
      {
        heading: "Discovery and scoping",
        points: [
          "Interviewed him on how often, which channel, what clients care about, and how much control he wanted.",
          "Weekly instead of daily: daily fund moves are noise, and they train clients to react to every dip.",
          "Email instead of WhatsApp: after weighing WhatsApp Business API setup, approvals and per-message costs, he chose email.",
          "Contents: where you stand (invested vs current value, XIRR vs benchmark), this week's move, top and lagging funds, asset mix, large/mid/small split, and a personal note from the distributor.",
        ],
      },
      {
        heading: "Constraints",
        points: [
          "No data access: Investwell, his back-office software, has no API, so the data had to come from his own logged-in report downloads.",
          "Compliance: he's an ARN-holding distributor, not a registered adviser, so the emails stay factual, carry his ARN and the risk disclaimer, and his note stays general.",
          "Accuracy and privacy: a wrong number or a wrong recipient is the worst failure, and client data must never leave his accounts.",
        ],
      },
      {
        heading: "Key decisions",
        numbered: true,
        points: [
          "A skill on his own Claude instead of a standalone app. An app would have needed hosting, Gmail OAuth setup and upkeep, and it couldn't use his Claude's built-in Gmail and browser access. A skill runs inside the tools he already pays for.",
          "Human in the loop by design. Claude creates Gmail drafts only and the distributor sends them. The personal note is always his own words, never AI-written.",
          "Accuracy rules. A check that the client's name on the report matches the recipient, figures copied exactly from the report, missing data means the section is dropped rather than guessed, and movement is labelled by the actual date range.",
          "Designed from the real report. I mapped where each number sits in the 14-page Investwell PDF, using a redacted sample, and tested on that copy and on a demo client with 7 funds.",
        ],
      },
      {
        heading: "Solution",
        body: "Every Friday the distributor types “Run the weekly digest” and adds his note. Claude opens Investwell in his Chrome, downloads each client's report, builds a personalised visual email (stat tiles, bars for invested vs now, you vs benchmark, each fund, the mix and the cap split), and saves a draft per client. He reviews them and sends.",
      },
      {
        heading: "Outcome",
        points: [
          "Shipped and in weekly use. The distributor has since extended the styling and content himself, a sign of real ownership.",
          // To add once measured:
          // "Time per week: ~X hours before → ~Y minutes now.",
          // "Client replies or calls since launch: X.",
        ],
      },
    ],
    learned: [
      "Changing direction early is cheap. I went WhatsApp → email and app → skill before writing anything I'd have to throw away.",
      "In financial products, trust comes from the guardrails, not the AI.",
      "The best tool is the one that fits where the user already works.",
    ],
  },
];
