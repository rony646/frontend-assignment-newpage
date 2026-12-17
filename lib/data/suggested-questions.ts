export type SuggestedQuestion = {
  fixtureId: string;
  question: string;
};

export const SUGGESTED_QUESTIONS: readonly SuggestedQuestion[] = [
  { fixtureId: 'at-risk', question: 'Which markets are at risk this quarter?' },
  { fixtureId: 'germany-dip', question: 'Why did Germany dip in March?' },
  { fixtureId: 'apac-vs-europe', question: 'How does APAC compare with Europe?' },
  { fixtureId: 'forecast-miss', question: 'What is driving the forecast miss?' },
  { fixtureId: 'next-year', question: 'Will sales grow next year?' },
];
