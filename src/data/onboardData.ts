export type Slide = {
  id: string;
  kind: "find" | "book" | "track";
  eyebrow: string;
  title: string;
  description: string;
};

export const onboardingData: Slide[] = [
  {
    id: "1",
    kind: "find",
    eyebrow: "Discover",
    title: "The right lawyer, found in minutes.",
    description: "Browse verified lawyers by practice area, city and fee. Read real reviews and see who is available today.",
  },
  {
    id: "2",
    kind: "book",
    eyebrow: "Consult",
    title: "Book a consultation on your terms.",
    description: "Pick a time and talk by video, phone, secure chat or in person. Clear fees, no surprises.",
  },
  {
    id: "3",
    kind: "track",
    eyebrow: "Track",
    title: "Every document and update in one place.",
    description: "Sign documents, message your lawyer privately and follow each stage of your case as it moves.",
  },
];
