/** One cooking step. Each step holds exactly one action. */
export type Step = {
  title: string;
  action: string;
  detail: string;
  insight: string;
  /** Length of the kitchen timer, for steps that wait on one. */
  seconds?: number;
};

export type Question = {
  prompt: string;
  options: string[];
  /** Index of the right option. */
  answer: number;
  /** One line shown after the learner answers. */
  why: string;
};

export type CookingClass = {
  id: string;
  unit: number;
  title: string;
  summary: string;
  minutes: number;
  /** Levels 1 to 5 from the curriculum spec. */
  levels: [number, number];
  icon: string;
  sections: { heading: string; body: string }[];
  practice: string[];
  quiz: Question[];
};

export type Dish = {
  id: string;
  title: string;
  /** One or two sentences: what it is and where it comes from. */
  story: string;
  minutes: number;
  level: "Easy" | "Intermediate" | "Hard" | "Expert";
  serves: number;
  image?: string;
  ingredients: string[];
  /** Common allergens in the listed ingredients. Never a claim that the rest is free of them. */
  allergens: string[];
  steps: Step[];
  /** Set to true only after a chef has cooked this recipe as written. Until then the app shows a label. */
  chefTested?: boolean;
};

export type Region = {
  id: string;
  title: string;
  icon: string;
  tagline: string;
  about: string;
  pantry: string[];
  techniques: string[];
  dishIds: string[];
};

export type Master = {
  id: string;
  name: string;
  years: string;
  known: string;
  icon: string;
  lessonTitle: string;
  sections: { heading: string; body: string }[];
  dishIds: string[];
  sources: { label: string; url: string }[];
};
