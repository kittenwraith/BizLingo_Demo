// All names, companies and messages here are invented.
export type DemoMessage = {
  sender: string;
  sentAt: string;
  originalText: string;
  literal: string;
  interpretation: string;
  tone: string;
  confidence: number;
  explanation: string;
};

export type DemoScenario = {
  name: string;
  messages: DemoMessage[];
  summary: {
    decisions: string[];
    openQuestions: string[];
    deadlines: { description: string; mentioned_date: string | null; hedged: boolean }[];
    suggestedNextAction: string;
  };
  qa: { question: string; answer: string; supporting: number[]; confidence: "high" | "medium" | "low"; caveat: string | null }[];
};

const msg = (
  sender: string, sentAt: string, originalText: string, literal: string,
  interpretation: string, tone: string, confidence: number, explanation: string,
): DemoMessage => ({ sender, sentAt, originalText, literal, interpretation, tone, confidence, explanation });

export const scenarios: DemoScenario[] = [
  {
    name: "Sample: shipment timing",
    messages: [
      msg("Wei", "2026-09-12T09:15:00", "价格是100美元。", "The price is 100 US dollars.",
        "Likely a straightforward statement of price with no hedging.", "neutral", 0.2,
        "States a specific number with no hedging words."),
      msg("Wei", "2026-09-12T09:17:00", "我会尽快发货，可能下周。", "I will ship as soon as possible, maybe next week.",
        "Likely a soft deadline. The shipment could slip past next week.", "likely_soft_deadline", 0.65,
        "尽快 (ASAP) is hedged with 可能 (maybe), so the timeline is not firm."),
      msg("Wei", "2026-09-12T09:20:00", "这个批次有点问题，我们会尽快处理，请您放心。", "This batch has a bit of a problem, we will handle it as soon as possible, please rest assured.",
        "Likely a more serious issue than the wording suggests.", "likely_downplayed_problem", 0.75,
        "有点问题 (a bit of a problem) plus 请您放心 (please rest assured), with no concrete fix or date."),
    ],
    summary: {
      decisions: [],
      openQuestions: ["When exactly will the order ship?", "What is wrong with this batch, and how big is the problem?"],
      deadlines: [{ description: "Shipment", mentioned_date: "next week", hedged: true }],
      suggestedNextAction: "Ask for the details of the batch problem and a confirmed ship date.",
    },
    qa: [
      { question: "When will it ship?", answer: "Possibly next week, but the sender has not committed to a date.", supporting: [1], confidence: "low", caveat: "The timing is hedged." },
      { question: "Is there a problem with the order?", answer: "Yes. The sender reports a problem with this batch and likely downplays it.", supporting: [2], confidence: "medium", caveat: "No details were given." },
    ],
  },
  {
    name: "Sample: a request and a confirmation",
    messages: [
      msg("Alex", "2026-09-15T10:00:00", "Can you do 90 dollars per unit?", "Can you do 90 dollars per unit?",
        "A direct request for a lower price.", "neutral", 0.3, "A plain question."),
      msg("Lin", "2026-09-15T10:04:00", "这个有点困难，我们再看看。", "This is a bit difficult, we'll look at it again.",
        "Likely a polite way of declining without saying no directly.", "likely_polite_decline", 0.75,
        "有点困难 (a bit difficult) and 我们再看看 (let's look again) are common soft-refusal phrases."),
      msg("Lin", "2026-09-15T10:30:00", "没问题，确定周五发货。", "No problem, confirmed to ship on Friday.",
        "Likely a genuine commitment to ship on Friday.", "likely_commitment", 0.85,
        "没问题 (no problem) and 确定 (confirmed) are direct, with a specific day."),
    ],
    summary: {
      decisions: ["Shipment is confirmed for Friday."],
      openQuestions: ["The 90 dollar price was not accepted."],
      deadlines: [{ description: "Shipment", mentioned_date: "Friday", hedged: false }],
      suggestedNextAction: "Ask what price would work, since 90 dollars was likely declined.",
    },
    qa: [
      { question: "Did they accept 90 dollars?", answer: "Likely not. The reply is a common polite refusal.", supporting: [1], confidence: "medium", caveat: "They did not say no outright." },
      { question: "When will it ship?", answer: "Friday, stated as confirmed.", supporting: [2], confidence: "high", caveat: null },
    ],
  },
];
