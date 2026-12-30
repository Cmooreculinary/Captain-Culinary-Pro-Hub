/** Words that depend on whether a coach address is set for this build. They only say "live" when it is. */
export function welcomeWords(coachOn: boolean) {
  return coachOn
    ? { badge: "Live Feedback", start: "Start Cooking Live", menu: "Live cooking", headline: ["Live Chef in", "Your Kitchen."], blurb: "Cap is your AI kitchen coach. He coaches one action at a time, from what you tell him.", chip: "Conversational" }
    : { badge: "Coach not on yet", start: "Start Cooking", menu: "Cook step by step", headline: ["Step by Step in", "Your Kitchen."], blurb: "Cap's written steps take you through a dish one action at a time. Live coaching is not switched on for this site yet.", chip: "Written steps" };
}

export function enrollPerk(coachOn: boolean) {
  return coachOn ? "Live coaching, one action at a time" : "Live coaching, one action at a time (not switched on yet)";
}

export function lessonTalk(coachOn: boolean) {
  return coachOn
    ? { text: "Ask Cap on the live session. He answers from what you report, one action at a time.", link: "Open live cooking" }
    : { text: "Live coaching is not switched on for this site yet. The written steps still take you through it, one action at a time.", link: "Open the written steps" };
}
