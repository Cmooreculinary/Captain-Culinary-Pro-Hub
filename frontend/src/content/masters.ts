import type { Master } from "./types";

/**
 * Historical chefs from the owner's "Cooking With The Masters" screen.
 * Living chefs, and chefs whose estates control their name, need signed
 * permission before they are added here. Never add a likeness, a voice or a
 * quote without a checked source.
 */
export const masters: Master[] = [
  {
    id: "escoffier",
    name: "Auguste Escoffier",
    years: "1846–1935",
    known: "The Moderniser",
    icon: "soup_kitchen",
    lessonTitle: "The 5 Mother Sauces",
    sections: [
      {
        heading: "Who he was",
        body: "Auguste Escoffier was born in Villeneuve-Loubet, near Nice. He ran the kitchens of the Savoy in London and helped César Ritz open the Paris Ritz. He organized cooks into stations, known as the brigade. In 1903 he published Le Guide Culinaire, a reference cooks still use.",
      },
      {
        heading: "What a mother sauce is",
        body: "A mother sauce is a base. Learn one and you can turn it into many others by adding an ingredient or two. Béchamel with cheese becomes Mornay. That is why sauce work pays you back, Chef.",
      },
      {
        heading: "The five cooks learn today",
        body: "Béchamel is milk thickened with roux. Velouté is light stock thickened with roux. Espagnole is a brown sauce built on brown stock. Tomato sauce is built on tomatoes. Hollandaise is egg yolk and butter whisked into a warm, smooth sauce. The list has shifted a little since 1903.",
      },
      {
        heading: "Start with two",
        body: "Béchamel and velouté share one method: cook butter and flour, then whisk in warm liquid a little at a time. Make the béchamel first. When that feels easy, make the velouté and notice how little changes.",
      },
    ],
    dishIds: ["bechamel", "veloute"],
    sources: [
      { label: "Auguste Escoffier, Wikipedia", url: "https://en.wikipedia.org/wiki/Auguste_Escoffier" },
      { label: "French mother sauces, Wikipedia", url: "https://en.wikipedia.org/wiki/French_mother_sauces" },
    ],
  },
  {
    id: "careme",
    name: "Marie-Antoine Carême",
    years: "1783 or 1784–1833",
    known: "King of Chefs",
    icon: "cake",
    lessonTitle: "Architectural Pastry",
    sections: [
      {
        heading: "Who he was",
        body: "Marie-Antoine Carême was born in Paris and started out in pastry. He went on to cook for Talleyrand, for Britain's Prince Regent and for James de Rothschild. He is often called one of the first celebrity chefs. His exact birth year is not certain.",
      },
      {
        heading: "Pastry like buildings",
        body: "Carême was famous for pièces montées: tall table centerpieces of sugar and almond paste shaped like temples, ruins and fountains. He studied drawings of real buildings to design them, and he published books of his designs.",
      },
      {
        heading: "Sauces, too",
        body: "Carême also sorted French sauces into families: espagnole, velouté, allemande and béchamel. Escoffier later built on that work. If you have made a béchamel, you have already cooked from this family tree.",
      },
      {
        heading: "Start with the shell",
        body: "Tall pastry starts with one good piece. Practice choux puffs until they come out light, hollow and dry inside. A dry shell holds its shape, Chef, and shape is what building with pastry is all about.",
      },
    ],
    dishIds: ["choux-puffs"],
    sources: [
      { label: "Marie-Antoine Carême, Wikipedia", url: "https://en.wikipedia.org/wiki/Marie-Antoine_Car%C3%AAme" },
      { label: "Carême, National Geographic", url: "https://www.nationalgeographic.com/history/history-magazine/article/careme-the-worlds-first-celebrity-chef" },
    ],
  },
  {
    id: "apicius",
    name: "Apicius",
    years: "1st century",
    known: "Roman Epicure",
    icon: "account_balance",
    lessonTitle: "Ancient Feasts",
    sections: [
      {
        heading: "The man",
        body: "Marcus Gavius Apicius was a wealthy Roman food lover who lived in the time of the emperor Tiberius, early in the 1st century. Writers of the time remembered him for spending huge sums on food.",
      },
      {
        heading: "The book",
        body: "The Roman cookbook that carries his name, De Re Coquinaria, was put together centuries later, around the late 4th or early 5th century. It holds almost 500 recipes and is the best-known cookbook to survive from ancient Rome. Older recipes survive on clay tablets from Babylonia. It rarely gives amounts, so cooks had to know their craft.",
      },
      {
        heading: "How Rome seasoned",
        body: "Roman sauces often start with pepper, then balance sweet, sour and salty. Honey, vinegar, wine and a fermented fish sauce called garum show up again and again. You already know that balance from sauces like sweet and sour.",
      },
      {
        heading: "Cook one today",
        body: "One of the book's sweets is easy to make at home: dates stuffed with nuts or pepper, rolled in salt and cooked in honey. Our version adds modern amounts and a cooling step, because hot honey burns.",
      },
    ],
    dishIds: ["honeyed-dates"],
    sources: [
      { label: "Apicius, University of Chicago", url: "https://penelope.uchicago.edu/encyclopaedia_romana/wine/apicius.html" },
      { label: "Oldest written recipes, Guinness World Records", url: "https://www.guinnessworldrecords.com/world-records/630174-oldest-written-recipes" },
      { label: "Roman stuffed dates, Tasting History", url: "https://www.tastinghistory.com/recipes/romandates" },
    ],
  },
];
