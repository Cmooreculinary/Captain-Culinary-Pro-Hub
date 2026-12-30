import type { CookingClass } from "./types";

export const units: { id: number; title: string }[] = [
  { id: 1, title: "Foundation & Knife Skills" },
  { id: 2, title: "Food Safety & Sanitation" },
  { id: 3, title: "Cooking Methods" },
  { id: 4, title: "Expediting & Prep" },
  { id: 5, title: "History & Culture" },
  { id: 6, title: "Recipes & Teaching" },
  { id: 7, title: "Food Business" },
];

export const classes: CookingClass[] = [
  {
    id: "kitchen-fundamentals",
    unit: 1,
    title: "Kitchen Fundamentals",
    summary: "Learn how to carry yourself, talk, clean and dress so the kitchen runs smoothly around you.",
    minutes: 20,
    levels: [1, 2],
    icon: "countertops",
    sections: [
      {
        heading: "Respect comes first",
        body: "A kitchen is a small space with heat, blades and people moving fast. Respect keeps it calm. Listen when someone is speaking to you, answer so they know you heard, and ask when you are unsure. Leave other cooks' tools and prep alone unless they say yes. Treat the dishwasher with the same respect as the chef. Every job holds up the next one, Chef.",
      },
      {
        heading: "Call it out",
        body: "Your voice is a safety tool. Say \"Behind\" when you pass behind someone, so they do not step back into you. Say \"Hot\" when you carry a hot pan or pot. Say \"Sharp\" when you move with a knife. Say \"Corner\" before you round a blind corner. Say it loud enough to be heard over the fans, and say it before you move.",
      },
      {
        heading: "Clean as you go",
        body: "A crowded station slows you down and invites mistakes. Wipe your board and counter between tasks. Put tools back in the same place every time. Keep a bowl or bin for scraps so they do not pile up around your knife. Wipe spills on the floor right away, because a wet floor can take a cook off their feet. Small resets save a big cleanup later.",
      },
      {
        heading: "Wear the uniform well",
        body: "Kitchen clothes are protective gear. Wear closed shoes with slip-resistant soles. A sleeved jacket or shirt puts a layer between your arms and hot splashes. An apron takes the mess first. Tie back long hair and cover it. Take off dangling jewelry. Keep nails short and clean. Keep dry towels for hot handles, because a wet towel passes heat straight to your hand.",
      },
    ],
    practice: [
      "Say \"Behind\" out loud the next time you pass someone in your kitchen.",
      "Clear everything off your work counter that you do not need for your next task.",
      "Put on closed, slip-resistant shoes before your next cooking session.",
    ],
    quiz: [
      {
        prompt: "You need to walk past a cook who is facing the stove. What do you say?",
        options: ["Corner", "Behind", "Nothing, so you do not distract them"],
        answer: 1,
        why: "\"Behind\" tells them not to step back into you.",
      },
      {
        prompt: "When do you call \"Corner\"?",
        options: ["Before you round a blind corner", "After you have rounded it", "When you finish cleaning"],
        answer: 0,
        why: "The call only helps if it comes before you move.",
      },
      {
        prompt: "Why use a dry towel on a hot handle?",
        options: ["It looks neater", "It cools the pan", "A wet towel passes heat to your hand"],
        answer: 2,
        why: "Water carries heat through cloth quickly.",
      },
      {
        prompt: "What does clean as you go mean?",
        options: ["Save all cleaning for the end", "Reset your station between tasks", "Clean only when someone asks"],
        answer: 1,
        why: "Small resets keep the station clear and calm.",
      },
      {
        prompt: "Which footwear fits the kitchen?",
        options: ["Open sandals", "Socks", "Closed, slip-resistant shoes"],
        answer: 2,
        why: "Closed shoes with grip protect you from spills, drops and slips.",
      },
    ],
  },
  {
    id: "knife-skills",
    unit: 1,
    title: "Knife Skills",
    summary: "Hold the knife with control, protect your fingers and practice the basic cuts.",
    minutes: 45,
    levels: [1, 5],
    icon: "content_cut",
    sections: [
      {
        heading: "Know your knives",
        body: "Three knives cover most of the work. The chef's knife handles chopping, slicing and dicing. The paring knife is small, for trimming and peeling. The serrated knife has teeth that grip crusts and tomato skins. Pick the knife that matches the job. A sharp knife goes where you guide it. A dull one needs force, and force is how blades slip, Chef.",
      },
      {
        heading: "Set the board and your grip",
        body: "Lay a damp towel flat under your cutting board so it cannot slide. For a pinch grip, pinch the blade just ahead of the handle between your thumb and the side of your index finger. Wrap your other three fingers around the handle. This gives you more control than holding the handle alone. Keep your shoulders loose and let the blade do the work.",
      },
      {
        heading: "Guard with the claw",
        body: "Your other hand holds the food in a claw. Curl your fingertips under and tuck your thumb behind them. The flat of your knuckles guides the side of the blade. Keep the edge below your knuckles as you cut. Give round foods a flat side first so they cannot roll. Go slowly. Speed comes from clean repetition, not from rushing.",
      },
      {
        heading: "The basic cuts",
        body: "Slicing makes even pieces across the food. Dicing turns it into cubes. Julienne is a thin stick, about 3 mm by 3 mm by 5 cm. Brunoise is a tiny cube, about 3 mm, made by cutting julienne sticks crosswise. Chiffonade is for leafy herbs and greens: stack the leaves, roll them and slice the roll into fine ribbons. Even size means even cooking.",
      },
      {
        heading: "Carry, set down, wash",
        body: "When you walk with a knife, hold it at your side with the tip down and the edge facing behind you, and call \"Sharp\". Set the knife down flat, fully on the counter, with the handle away from the edge. If it falls, step back and let it fall. Never drop a knife into a sink of water. Wash it by hand, dry it and put it away.",
      },
    ],
    practice: [
      "Lay a damp towel under your cutting board and give the board a gentle push.",
      "Hold your chef's knife in a pinch grip over an empty board for one minute.",
      "Slice one peeled cucumber that you have first cut to a flat side, using the claw hand.",
    ],
    quiz: [
      {
        prompt: "What goes under your cutting board?",
        options: ["A damp towel", "A sheet of foil", "Nothing"],
        answer: 0,
        why: "A damp towel keeps the board from sliding.",
      },
      {
        prompt: "In a claw hand, where are your fingertips?",
        options: ["Stretched out flat", "On top of the blade", "Curled under, behind your knuckles"],
        answer: 2,
        why: "Curled fingertips stay out of the path of the edge.",
      },
      {
        prompt: "About what size is brunoise?",
        options: ["3 cm cubes", "3 mm cubes", "Long ribbons"],
        answer: 1,
        why: "Brunoise is a tiny cube, about 3 mm.",
      },
      {
        prompt: "Which cut makes fine ribbons of leafy herbs?",
        options: ["Chiffonade", "Julienne", "Dice"],
        answer: 0,
        why: "Chiffonade means stacking, rolling and slicing leaves.",
      },
      {
        prompt: "A knife starts to fall off the counter. What do you do?",
        options: ["Catch it by the handle", "Stop it with your foot", "Step back and let it fall"],
        answer: 2,
        why: "A falling knife is never worth catching.",
      },
    ],
  },
  {
    id: "mirepoix",
    unit: 1,
    title: "Mirepoix",
    summary: "Turn onion, carrot and celery into the even flavor base behind soups, sauces and stews.",
    minutes: 15,
    levels: [1, 3],
    icon: "nutrition",
    sections: [
      {
        heading: "Two, one, one",
        body: "Mirepoix is a mix of onion, carrot and celery. The classic ratio is 2 parts onion, 1 part carrot and 1 part celery. For one pound, that is 8 ounces of onion, 4 ounces of carrot and 4 ounces of celery. It is the starting flavor for stocks, soups, sauces, stews and braises. The goal here is control, Chef. Speed can wait.",
      },
      {
        heading: "From whole to small dice",
        body: "Every vegetable takes the same road: whole, trimmed, planks, sticks, dice. Trim the ends first. Give round carrots a flat side so they cannot roll. Cut planks, then cut the planks into sticks. Turn the sticks and cut across them for dice. An onion already has layers, so its cuts follow the layers instead.",
      },
      {
        heading: "Why even pieces matter",
        body: "Small pieces cook faster than big ones. Mix the two sizes and some burn while others stay hard. Even pieces soften together and give an even flavor. Match the size to the cooking time. Small dice suits a quick soup or sauce. Large chunks suit a stock that simmers for hours.",
      },
      {
        heading: "One idea, many kitchens",
        body: "Other cooks build on the same idea. The Cajun trinity uses 2 parts onion, 1 part celery and 1 part bell pepper. It starts dishes like jambalaya. White mirepoix uses onion, celery, parsnip and leek in equal parts. It keeps pale stocks and sauces pale.",
      },
    ],
    practice: [
      "Weigh out 8 ounces of onion, 4 ounces of carrot and 4 ounces of celery.",
      "Cut one peeled carrot into small dice, using the claw hand.",
      "Compare your largest and smallest carrot pieces side by side.",
    ],
    quiz: [
      {
        prompt: "What is the classic mirepoix ratio?",
        options: ["Equal parts of each", "2 onion, 1 carrot, 1 celery", "1 onion, 2 carrot, 2 celery"],
        answer: 1,
        why: "Onion leads with 2 parts. Carrot and celery get 1 part each.",
      },
      {
        prompt: "Why cut the pieces the same size?",
        options: ["They cook at the same pace", "They weigh less", "They need no trimming"],
        answer: 0,
        why: "Uneven pieces leave some burnt and some hard.",
      },
      {
        prompt: "What comes right after planks?",
        options: ["Dice", "Trimming", "Sticks"],
        answer: 2,
        why: "Planks become sticks, and sticks become dice.",
      },
      {
        prompt: "Which vegetable replaces carrot in the Cajun trinity?",
        options: ["Parsnip", "Bell pepper", "Leek"],
        answer: 1,
        why: "The trinity is onion, celery and bell pepper.",
      },
      {
        prompt: "Which cut suits a stock that simmers for hours?",
        options: ["Large chunks", "Tiny dice", "Thin ribbons"],
        answer: 0,
        why: "Long cooking gives big pieces time to share their flavor.",
      },
    ],
  },
  {
    id: "knife-sharpening",
    unit: 1,
    title: "Knife Sharpening",
    summary: "Understand honing and sharpening, work a whetstone and test your edge with care.",
    minutes: 20,
    levels: [2, 5],
    icon: "construction",
    sections: [
      {
        heading: "Honing and sharpening differ",
        body: "An edge can bend slightly with use. Honing realigns that edge, and many cooks hone often with a honing steel. Sharpening is different. It removes metal to make a new edge. If honing no longer brings the bite back, your knife is ready for the stone. Knowing which one you need saves you time and saves metal on your knife, Chef.",
      },
      {
        heading: "Set up the whetstone",
        body: "Read the directions for your stone, since some soak in water and some only need a splash. Set it on a damp towel so it stays put. Hold the blade at about 15 to 20 degrees to the stone. Some stones have two sides. Start on the coarser side for a dull edge and finish on the finer side. Keep the stone wet as you work.",
      },
      {
        heading: "Work the edge",
        body: "Hold the handle in one hand and rest the fingertips of the other flat on the blade, well clear of the edge. Move slowly with light, steady pressure and keep the same angle. Work the whole edge from heel to tip. Do one side, then the other, with a similar number of passes. A steady angle matters far more than speed.",
      },
      {
        heading: "Test with care",
        body: "Rinse and dry the knife first. Hold a sheet of paper by the top edge, with your fingers above and away from the path of the blade. Draw the knife down and away from your hand in one smooth motion. A keen edge slices cleanly. If it snags or tears, it needs more work. Never test an edge with your thumb or your arm.",
      },
    ],
    practice: [
      "Read the care directions that came with your whetstone or honing steel.",
      "Set your dry whetstone on a damp towel and check that it stays put.",
      "Fold a sheet of paper into a wedge and rest the spine of a table knife on it to picture a low angle.",
    ],
    quiz: [
      {
        prompt: "What does honing do?",
        options: ["Removes a lot of metal", "Realigns the edge", "Cleans the handle"],
        answer: 1,
        why: "Honing realigns the edge. Sharpening removes metal.",
      },
      {
        prompt: "What angle do you hold on the whetstone?",
        options: ["About 15 to 20 degrees", "About 45 degrees", "About 90 degrees"],
        answer: 0,
        why: "A low, steady angle of 15 to 20 degrees builds the edge.",
      },
      {
        prompt: "What does sharpening do that honing does not?",
        options: ["Warms the blade", "Polishes the handle", "Removes metal to make a new edge"],
        answer: 2,
        why: "Sharpening grinds away metal.",
      },
      {
        prompt: "How do you test the edge?",
        options: ["Run your thumb along it", "Slice paper with your fingers well out of the path", "Tap it on your arm"],
        answer: 1,
        why: "Paper shows the edge without putting skin in the way.",
      },
      {
        prompt: "What matters most on the stone?",
        options: ["A steady angle", "Heavy pressure", "Top speed"],
        answer: 0,
        why: "A changing angle rounds the edge instead of sharpening it.",
      },
    ],
  },
  {
    id: "food-safety",
    unit: 2,
    title: "Food Safety Essentials",
    summary: "Practice the habits for clean hands, cold storage, cooking temperatures and cooling food.",
    minutes: 45,
    levels: [1, 5],
    icon: "health_and_safety",
    sections: [
      {
        heading: "Practice class and clean hands",
        body: "This class is practice. It is not a food handler certificate, so ask your local health department or employer what you need. Start with your hands. Scrub with soap for at least 20 seconds and dry with a clean or single-use towel. Wash before you cook and after touching raw meat, poultry, fish or eggs. Do not wash raw poultry or meat, because splashes spread germs around your sink.",
      },
      {
        heading: "Time and temperature at home",
        body: "At home, the danger zone runs from 40°F to 140°F. Germs can grow fast there. Do not leave perishable food out more than 2 hours, or more than 1 hour when it is above 90°F. Keep your refrigerator at 40°F or below, and use a fridge thermometer to read it. Smell and looks cannot tell you whether food has been held too long.",
      },
      {
        heading: "Cooking temperatures",
        body: "Your thermometer reading decides, not color. Poultry, including ground: 165°F. Ground beef and pork: 160°F. Whole cuts of beef, pork, veal and lamb: 145°F with a 3 minute rest. Fish: 145°F, or opaque flesh that separates easily with a fork. Egg dishes: 160°F. Leftovers and casseroles: 165°F. Cook clams and mussels until they open, and throw out any that stay shut.",
      },
      {
        heading: "Professional holding and cooling",
        body: "The FDA Food Code is a model for local rules. In general, cold food requiring temperature control is held at 41°F or below and hot food at 135°F or above. Cooked food cools from 135°F to 70°F within 2 hours, then down to 41°F, all within 6 hours total. Write down times and readings as you go. Local code can differ, so check the rules where you work, Chef.",
      },
      {
        heading: "Stop raw from reaching ready food",
        body: "Juices from raw food can carry germs onto food that will not be cooked again. In the refrigerator, store from top to bottom: ready-to-eat food, whole fish, whole beef and pork, ground meat, then poultry on the bottom. Use a clean board and knife for ready-to-eat food. Never put cooked food back on the plate that held it raw.",
      },
    ],
    practice: [
      "Time one full handwash for 20 seconds with soap.",
      "Put a thermometer in your refrigerator and read the number.",
      "Move any raw poultry in your refrigerator to the bottom shelf, then wash your hands.",
    ],
    quiz: [
      {
        prompt: "What thermometer reading are you looking for in ground chicken?",
        options: ["145°F", "165°F", "135°F"],
        answer: 1,
        why: "All poultry, ground included, goes to 165°F.",
      },
      {
        prompt: "Where does raw poultry go in the refrigerator?",
        options: ["Top shelf", "Beside the salad", "Bottom shelf"],
        answer: 2,
        why: "On the bottom, its juices cannot drip onto other food.",
      },
      {
        prompt: "It is above 90°F outside. How long can perishable food sit out?",
        options: ["No more than 1 hour", "No more than 2 hours", "All afternoon if covered"],
        answer: 0,
        why: "Above 90°F, the limit drops from 2 hours to 1.",
      },
      {
        prompt: "Should you wash raw chicken in the sink?",
        options: ["Yes, always", "No", "Only with soap"],
        answer: 1,
        why: "Washing splashes germs around the sink and counter.",
      },
      {
        prompt: "What is the first cooling goal in a professional kitchen?",
        options: ["135°F to 41°F in 12 hours", "Room temperature overnight", "135°F to 70°F within 2 hours"],
        answer: 2,
        why: "Then it reaches 41°F within 6 hours total.",
      },
    ],
  },
  {
    id: "sanitation",
    unit: 2,
    title: "Sanitation",
    summary: "Clean, sanitize and air dry your tools and surfaces in the right order.",
    minutes: 30,
    levels: [1, 5],
    icon: "cleaning_services",
    sections: [
      {
        heading: "Clean is not sanitized",
        body: "This class is practice. It is not a food handler certificate. Cleaning removes food, grease and dirt with soap and water. Sanitizing lowers germs on a surface that is already clean. You need both, in that order, on anything that touches food. A surface can look spotless and still carry germs, and sanitizer does a poor job through a layer of grease.",
      },
      {
        heading: "The three-compartment sink",
        body: "Scrape the food off first. Then wash in the first compartment with soapy water at least 110°F or at the temperature on the detergent label. Rinse in the second. Sanitize in the third, keeping items in for the contact time on the product label. Then let everything air dry on a clean rack. Do not towel dry, because a cloth can put germs right back on.",
      },
      {
        heading: "Mix sanitizer by the label",
        body: "Follow the product label for how much to mix and how long it must stay wet. Confirm the strength with test strips made for that sanitizer. Guessing is risky both ways: too weak does not do the job, and too strong can leave residue on food surfaces. Change the solution when it gets dirty or the strips read out of range. Never mix cleaning chemicals together.",
      },
      {
        heading: "Cloths, boards and chemicals",
        body: "A dirty cloth spreads more than it removes. Keep wiping cloths in sanitizer between uses and swap them often. Wash, rinse and sanitize boards and knives after raw meat, poultry, fish or eggs. Label every spray bottle. Store chemicals below and apart from food, food tools and packaging. Wash your hands for 20 seconds after handling trash or chemicals, Chef.",
      },
    ],
    practice: [
      "Read the mixing and contact directions on one sanitizer label.",
      "Set a clean rack or towel-free drying spot beside your sink.",
      "Put a clear name label on one unmarked spray bottle whose contents you know for certain.",
    ],
    quiz: [
      {
        prompt: "What is the right order at a three-compartment sink?",
        options: ["Sanitize, wash, rinse", "Wash, rinse, sanitize, air dry", "Rinse, sanitize, towel dry"],
        answer: 1,
        why: "Sanitizer works on clean surfaces, and air drying keeps them that way.",
      },
      {
        prompt: "If the detergent label gives no temperature, how warm should the wash water be?",
        options: ["At least 110°F", "Cold", "Exactly 70°F"],
        answer: 0,
        why: "Use at least 110°F or the temperature on the detergent label.",
      },
      {
        prompt: "How do you know your sanitizer strength is right?",
        options: ["By the smell", "By the color of the bucket", "With test strips"],
        answer: 2,
        why: "Test strips give a reading. Your nose cannot.",
      },
      {
        prompt: "How should washed dishes dry?",
        options: ["With your apron", "Air dry", "With the hand towel"],
        answer: 1,
        why: "Towels can put germs back on clean items.",
      },
      {
        prompt: "Where do cleaning chemicals belong?",
        options: ["Above the spices", "Next to the produce", "Below and apart from food"],
        answer: 2,
        why: "Stored low and apart, they cannot spill into food.",
      },
    ],
  },
  {
    id: "sauteing",
    unit: 3,
    title: "Sautéing",
    summary: "Cook quickly in a hot pan with a little hot fat while keeping the food moving.",
    minutes: 45,
    levels: [1, 5],
    icon: "skillet",
    sections: [
      {
        heading: "Hot pan, hot fat, moving food",
        body: "Sautéing is fast cooking over fairly high heat in a small amount of fat. Heat the pan first, then add the fat and let it get hot. Add food cut to an even size so the pieces cook at the same pace. Keep it moving with a spoon or a toss so it browns without scorching. Have everything cut and within reach before the burner goes on.",
      },
      {
        heading: "Shimmer or smoke",
        body: "Watch the fat. When oil ripples and shimmers, it is ready for most sautéing. When it smokes, it has gone past that point and can taste bitter or catch fire. Pull the pan off the heat and turn the burner down. If oil flames, never use water. Turn off the heat if you can do it safely and slide a lid on. If it does not go out at once, get out and call emergency services.",
      },
      {
        heading: "Give it room",
        body: "A crowded pan loses heat and traps moisture, so the food steams instead of browning. Keep food in a single layer with a little space around it. Cook in batches if you need to. Pat wet food dry before it goes in, because water makes hot fat spit. Lay pieces in away from you, so any splash travels away from your body.",
      },
      {
        heading: "Handle control",
        body: "Turn the pan handle inward, away from the edge of the stove, so nobody bumps it. Use a dry towel on a hot handle. Practice the toss with dry beans in a cold pan before you try it over heat. Stirring with a spoon works just as well while you learn. Tell Cap what you hear and smell, Chef. A lively sizzle means the pan is still hot.",
      },
    ],
    practice: [
      "Toss a handful of dry beans in a cold pan.",
      "Turn your pan handle inward on a cold stove.",
      "Cut one onion half into pieces of an even size using your claw hand.",
    ],
    quiz: [
      {
        prompt: "What usually happens when you crowd the pan?",
        options: ["The food browns faster", "The food steams", "The pan gets hotter"],
        answer: 1,
        why: "Trapped moisture and lost heat lead to steaming.",
      },
      {
        prompt: "What does shimmering oil tell you?",
        options: ["It is hot and ready for most sautéing", "It is still cold", "It is on fire"],
        answer: 0,
        why: "Shimmer is the cue. Smoke means too far.",
      },
      {
        prompt: "Your oil starts smoking. What do you do?",
        options: ["Add water", "Turn the heat up", "Pull it off the heat and turn the burner down"],
        answer: 2,
        why: "Smoking oil is overheating and needs less heat.",
      },
      {
        prompt: "Why pat food dry before it goes in?",
        options: ["To cool it", "Water makes hot fat spit and slows browning", "To add salt"],
        answer: 1,
        why: "A dry surface spatters less and browns better.",
      },
      {
        prompt: "Which way should the pan handle point?",
        options: ["Inward, away from the edge", "Out over the floor", "Over another burner"],
        answer: 0,
        why: "A handle turned inward is hard to bump.",
      },
    ],
  },
  {
    id: "grilling",
    unit: 3,
    title: "Grilling",
    summary: "Build two heat zones, handle flare-ups and let a thermometer decide doneness.",
    minutes: 45,
    levels: [2, 5],
    icon: "outdoor_grill",
    sections: [
      {
        heading: "Outdoors only",
        body: "A grill gives off carbon monoxide, a gas you cannot see or smell that can kill. Use charcoal and gas grills outdoors only. Never in a house, garage, tent or porch that is closed in, even with a door open. Set the grill on level ground, away from walls, railings and overhanging branches. Keep children and pets back, and stay with the fire while it burns.",
      },
      {
        heading: "Build two zones",
        body: "A two-zone fire gives you choices. One side is hot for searing. The other side is cooler for gentle cooking. With charcoal, bank the coals to one side. With gas, run the burners on one side higher and leave the other low or off. Brown food over the hot side and move it to the cool side to finish. The cool side is also your escape spot.",
      },
      {
        heading: "Handle flare-ups",
        body: "Fat drips onto the fire and flames jump. Move the food to the cool side with long tongs and let the flare settle. Closing the lid can help cut the air. Do not spray water on a grease flare, because it can spatter and throw ash onto your food. Trim loose fat and clean the grates to cut down on flare-ups. Keep your face and sleeves back.",
      },
      {
        heading: "Read the number",
        body: "Pressing meat with a finger or judging grill marks cannot tell you the inside temperature. Put a clean thermometer into the thickest part, away from bone. Poultry needs 165°F. Ground beef and pork need 160°F. Whole beef and pork steaks and chops need 145°F and a 3 minute rest. Put cooked food on a clean plate, never the raw one. Read me the number, Chef.",
      },
    ],
    practice: [
      "Pick a level outdoor spot for a grill, clear of walls and branches.",
      "Set a clean plate aside for cooked food before you start.",
      "Read the lighting and shutoff directions in your grill manual.",
    ],
    quiz: [
      {
        prompt: "Where can you use a charcoal grill?",
        options: ["In a garage with the door open", "Outdoors only", "In the kitchen with a fan"],
        answer: 1,
        why: "Carbon monoxide can build up in any closed-in space.",
      },
      {
        prompt: "What is the cool zone for?",
        options: ["Gentle cooking and escaping flare-ups", "Storing raw meat", "Lighting the fire"],
        answer: 0,
        why: "It lets food finish without burning.",
      },
      {
        prompt: "A flare-up starts under your chicken. What do you do?",
        options: ["Spray it with water", "Press the chicken down", "Move the chicken to the cool side"],
        answer: 2,
        why: "Moving the food away is the calm, controlled fix.",
      },
      {
        prompt: "How do you decide a burger is ready?",
        options: ["Press it with your finger", "Read a thermometer showing 160°F", "Count the grill marks"],
        answer: 1,
        why: "Only the reading tells you the inside temperature of ground beef.",
      },
      {
        prompt: "Where does cooked food go?",
        options: ["A clean plate", "The plate that held it raw", "The grill's side rack with the raw food"],
        answer: 0,
        why: "A clean plate keeps raw juices off cooked food.",
      },
    ],
  },
  {
    id: "frying",
    unit: 3,
    title: "Frying",
    summary: "Fry with a thermometer, a lid and your full attention.",
    minutes: 45,
    levels: [2, 5],
    icon: "local_fire_department",
    sections: [
      {
        heading: "Set up before the heat",
        body: "Hot oil causes serious burns and fires, so set up first. Use a deep, heavy pot on a stable burner and leave plenty of space above the oil, because it bubbles up when food goes in. Have the lid right beside the pot. Turn the handle inward. Keep water, children and pets away. Lay out a slotted tool and a rack or lined tray for the finished food.",
      },
      {
        heading: "Hold the temperature",
        body: "Clip a frying thermometer to the pot and keep the oil between 350°F and 375°F. Too cool and food soaks up oil. Too hot and the outside burns before the inside catches up. The temperature drops when food goes in, so fry small batches and let it climb back. Never leave hot oil, not even for a phone call. If you must step away, turn the heat off.",
      },
      {
        heading: "Lower food gently",
        body: "Dry the food well, since water makes oil erupt and spit. Lower each piece with a tool, close to the surface, laying it away from you. Do not drop it from high up. Do not reach over the pot. Cook in batches. When food comes out, use your thermometer on meat, poultry and fish. A golden crust does not tell you the inside temperature.",
      },
      {
        heading: "If the oil catches fire",
        body: "Never put water on an oil fire. Turn off the heat if you can do it safely. Slide a lid on and leave it covered. Do not lift it to check. Do not carry the pot outside. If the fire does not go out at once, get out and call emergency services. Practice saying these steps out loud before you ever fry, Chef. Calm comes from rehearsal.",
      },
    ],
    practice: [
      "Find the lid that fits your frying pot and set it beside the cold pot.",
      "Say the oil fire steps out loud from memory.",
      "Clip your frying thermometer to an empty cold pot to check the fit.",
    ],
    quiz: [
      {
        prompt: "What oil temperature range do you hold for frying?",
        options: ["200°F to 250°F", "350°F to 375°F", "450°F to 500°F"],
        answer: 1,
        why: "That range browns the outside without burning it.",
      },
      {
        prompt: "The oil catches fire. What never goes on it?",
        options: ["Water", "A lid", "Nothing is off limits"],
        answer: 0,
        why: "Water makes burning oil erupt and spread.",
      },
      {
        prompt: "What happens to oil temperature when food goes in?",
        options: ["It shoots up", "It stays exactly the same", "It drops"],
        answer: 2,
        why: "That is why you fry in small batches.",
      },
      {
        prompt: "You need to leave the room while frying. What do you do first?",
        options: ["Turn the heat down a little", "Turn the heat off", "Set a timer and go"],
        answer: 1,
        why: "Hot oil is never left on unattended.",
      },
      {
        prompt: "How do you add food to hot oil?",
        options: ["Drop it from high up", "Toss it in all at once", "Lower it gently with a tool, away from you"],
        answer: 2,
        why: "A gentle lay keeps splashes small and aimed away.",
      },
    ],
  },
  {
    id: "expediting",
    unit: 4,
    title: "Expediting",
    summary: "Learn the calls of the pass and how to send out correct, consistent plates.",
    minutes: 40,
    levels: [3, 5],
    icon: "campaign",
    sections: [
      {
        heading: "What the expeditor does",
        body: "The expeditor stands at the pass, between the cooks and the servers. They read the tickets, call the orders, time the food so a table's plates finish together and check each plate before it leaves. One clear voice keeps the line moving. Speak plainly, say table numbers and counts, and wait to hear the call back. An unanswered call is not yet a heard call.",
      },
      {
        heading: "Speak the language",
        body: "\"Fire\" means start cooking that item now. \"On the fly\" means make it right away, ahead of the normal flow. \"All day\" is the total count of an item on order: two tickets with three burgers each is six burgers all day. \"In the weeds\" means a cook is badly behind and needs help. \"86'd\" means an item is out and cannot be sold.",
      },
      {
        heading: "Portion control",
        body: "Guests who order the same dish should get the same plate. Use scales, scoops, ladles and counts that match the house recipe. Even portions keep cooking times steady and keep food cost where the kitchen planned it. Portion during prep when you can, then label and chill it. If something runs low, speak up early so the item can be 86'd before more orders land.",
      },
      {
        heading: "The plating check",
        body: "Before a plate goes out, run the same short check. Does it match the ticket, including changes and allergy notes? Is every item there, in the right portion? Is the rim wiped? Is hot food hot and cold food cold? Flag allergy orders clearly and confirm with the cook how they were made. Never promise a plate is free of an allergen on a guess, Chef.",
      },
    ],
    practice: [
      "Say the all day count out loud for two made-up tickets.",
      "Weigh out one portion of dry rice on a kitchen scale.",
      "Write a short plating checklist on a card.",
    ],
    quiz: [
      {
        prompt: "What does \"86'd\" mean?",
        options: ["The item is out", "The item is a best seller", "Make it right away"],
        answer: 0,
        why: "An 86'd item cannot be sold until it is restocked.",
      },
      {
        prompt: "One ticket has 2 salads and another has 4. How many all day?",
        options: ["2", "4", "6"],
        answer: 2,
        why: "All day is the total across the tickets.",
      },
      {
        prompt: "What does \"Fire\" mean on the line?",
        options: ["Call emergency services", "Start cooking that item now", "Throw the item out"],
        answer: 1,
        why: "Fire is the expeditor's signal to start cooking.",
      },
      {
        prompt: "A cook says they are in the weeds. What does that mean?",
        options: ["They are badly behind", "They are picking herbs", "They are on break"],
        answer: 0,
        why: "It is a signal to send help.",
      },
      {
        prompt: "Why measure portions?",
        options: ["To slow the line", "So plates and food cost stay consistent", "So tickets are not needed"],
        answer: 1,
        why: "Scales and scoops keep every plate alike.",
      },
    ],
  },
  {
    id: "stocking-receiving",
    unit: 4,
    title: "Stocking & Receiving",
    summary: "Inspect deliveries, label everything and rotate stock so older food is used first.",
    minutes: 40,
    levels: [3, 5],
    icon: "inventory_2",
    sections: [
      {
        heading: "Inspect at the door",
        body: "Check a delivery before you accept it. Match it to the order. Use a clean thermometer on cold items, looking for 41°F or below in a professional kitchen, and check your local code. Frozen food should be hard frozen. Refuse swollen, leaking or badly dented cans, torn packaging, signs of pests and food that smells wrong. Note what you refuse and tell the manager.",
      },
      {
        heading: "Put it away fast",
        body: "Cold food warms while it sits on the dock. Put refrigerated items away first, then frozen, then dry goods, unless your kitchen sets a different order. In the cooler, shelve from top to bottom: ready-to-eat, whole fish, whole beef and pork, ground meat, poultry on the bottom. Keep food off the floor and leave room around it for cold air to move.",
      },
      {
        heading: "Label it",
        body: "A container with no label is a mystery. Write the product name and the date on everything you open, prep or move out of its original box. Add a use-by date based on your kitchen's rules. Use labels or tape that stay on in the cold. Keep allergen information with the food when you transfer it, so nobody has to guess later.",
      },
      {
        heading: "FIFO",
        body: "FIFO means first in, first out. When new stock arrives, pull the older stock forward and place the new stock behind it. Cooks reach for what is in front, so the older food gets used first. Read the dates as you rotate, since a late delivery can carry an earlier date. Throw out anything past your kitchen's limit. When in doubt, ask, Chef.",
      },
    ],
    practice: [
      "Label one container in your refrigerator with its name and today's date.",
      "Pull the oldest can of one item to the front of your pantry shelf.",
      "Check the cans in your pantry for swelling, leaks or deep dents.",
    ],
    quiz: [
      {
        prompt: "What does FIFO stand for?",
        options: ["Food in, food out", "First in, first out", "Freeze it, fry it over"],
        answer: 1,
        why: "Older stock is used before newer stock.",
      },
      {
        prompt: "Where do you put new stock?",
        options: ["In front of the old", "On the floor", "Behind the old"],
        answer: 2,
        why: "That way the older food gets grabbed first.",
      },
      {
        prompt: "A delivered can is swollen. What do you do?",
        options: ["Refuse it", "Use it first", "Shelve it at the back"],
        answer: 0,
        why: "A swollen can is a warning sign and should not be accepted.",
      },
      {
        prompt: "Which goes on the bottom shelf of the cooler?",
        options: ["Cut fruit", "Raw poultry", "Cooked soup"],
        answer: 1,
        why: "Poultry goes lowest so it cannot drip onto other food.",
      },
      {
        prompt: "What belongs on a label at minimum?",
        options: ["The cook's favorite dish", "The supplier's phone number", "The product name and date"],
        answer: 2,
        why: "Name and date tell the next cook what it is and how old it is.",
      },
    ],
  },
  {
    id: "brigade-system",
    unit: 5,
    title: "The Brigade System",
    summary: "See how a professional kitchen divides the work into stations with clear roles.",
    minutes: 25,
    levels: [1, 5],
    icon: "groups",
    sections: [
      {
        heading: "An organized kitchen",
        body: "The brigade system gives each cook a defined job and a clear person to answer to. Auguste Escoffier developed it, drawing on his military experience. Instead of everyone doing a bit of everything on one dish, the work is split into stations. Each station builds its part, and the parts come together on the plate. Less crossing and less confusion means calmer service.",
      },
      {
        heading: "Who leads",
        body: "The chef de cuisine is the head of the kitchen, responsible for the menu, the standards and the team. The sous chef is second in charge and often runs the service when the chef is away. A chef de partie runs one station. Helpers and apprentices learn under a chef de partie. You answer up the line, and you help along it.",
      },
      {
        heading: "Classic stations",
        body: "The saucier makes sauces and often sautéed dishes. The poissonnier handles fish. The garde manger looks after the cold kitchen, such as salads and cold platters. The pâtissier makes pastry and desserts. These are French names that many kitchens still use. Learn what each one owns, and you will know where to take a question during service.",
      },
      {
        heading: "Your kitchen today",
        body: "Many kitchens are small, so one cook covers several stations. The idea still works at any size. Decide who owns each job before the cooking starts. At home, you might say one person chops and another watches the stove. Say out loud when you hand a job over. Clear ownership stops two people doing one task while another gets forgotten, Chef.",
      },
    ],
    practice: [
      "Say the names of four brigade stations out loud.",
      "Write down the jobs for one home meal and put a name beside each.",
      "Pick one station and write one sentence about what it owns.",
    ],
    quiz: [
      {
        prompt: "Who developed the brigade system?",
        options: ["Fernand Point", "Auguste Escoffier", "James Beard"],
        answer: 1,
        why: "Escoffier developed it, drawing on military experience.",
      },
      {
        prompt: "What does the saucier make?",
        options: ["Sauces", "Pastry", "Cold salads"],
        answer: 0,
        why: "The saucier owns the sauces.",
      },
      {
        prompt: "Which station handles fish?",
        options: ["Garde manger", "Pâtissier", "Poissonnier"],
        answer: 2,
        why: "Poissonnier is the fish cook.",
      },
      {
        prompt: "Who is second in charge of the kitchen?",
        options: ["The garde manger", "The sous chef", "The apprentice"],
        answer: 1,
        why: "The sous chef backs up the chef de cuisine.",
      },
      {
        prompt: "What does the garde manger look after?",
        options: ["The cold kitchen", "The dessert oven", "The fish grill"],
        answer: 0,
        why: "Garde manger covers cold food.",
      },
    ],
  },
  {
    id: "escoffier-point",
    unit: 5,
    title: "Escoffier & Point",
    summary: "Meet two French chefs whose work and teaching still shape how cooks learn.",
    minutes: 25,
    levels: [1, 5],
    icon: "menu_book",
    sections: [
      {
        heading: "Auguste Escoffier",
        body: "Auguste Escoffier lived from 1846 to 1935. He was a French chef who brought order to professional cooking and helped simplify the grand French style of his time. He is closely tied to the brigade system, which splits a kitchen into stations. Cooks still study him because he treated cooking as a craft that can be organized, written down and taught.",
      },
      {
        heading: "Hotels and a great book",
        body: "Escoffier led the kitchens at the Savoy in London from 1890. In 1898 he helped César Ritz open the Paris Ritz. In 1903 he published Le Guide Culinaire, a large reference of recipes and method. It gave cooks a shared language. When a kitchen agrees on what a sauce or a cut means, everyone can work from the same page.",
      },
      {
        heading: "Fernand Point",
        body: "Fernand Point lived from 1897 to 1955. His restaurant, La Pyramide, was in Vienne, France. He is remembered as a great teacher of cooks, and cooks who trained with him went on to lead nouvelle cuisine. That movement favored lighter cooking and fresh ingredients. His example shows that a chef's reach can travel far through the people they train.",
      },
      {
        heading: "What you can take with you",
        body: "From Escoffier, take order: set your station, know your job and write down what works. From Point, take teaching: share what you know and help the next cook grow. You do not need a grand hotel for either one. Start with your own counter. Read your recipe, set out your tools and teach one thing to one person, Chef.",
      },
    ],
    practice: [
      "Write down one recipe you know well in clear, numbered lines.",
      "Set out every tool for one simple task before you begin it.",
      "Tell someone one thing you learned about Fernand Point.",
    ],
    quiz: [
      {
        prompt: "What book did Escoffier publish in 1903?",
        options: ["Le Guide Culinaire", "La Pyramide", "I Love to Eat"],
        answer: 0,
        why: "Le Guide Culinaire is his well-known reference.",
      },
      {
        prompt: "Where was Fernand Point's restaurant, La Pyramide?",
        options: ["London", "Vienne, France", "New York"],
        answer: 1,
        why: "La Pyramide was in Vienne, France.",
      },
      {
        prompt: "From 1890, Escoffier led the kitchens at which London hotel?",
        options: ["The Plaza", "La Pyramide", "The Savoy"],
        answer: 2,
        why: "He worked at the Savoy in London.",
      },
      {
        prompt: "Point is especially remembered for what?",
        options: ["Inventing the microwave", "Teaching cooks who led nouvelle cuisine", "Hosting the first TV show"],
        answer: 1,
        why: "His students carried his influence forward.",
      },
      {
        prompt: "Which system is closely tied to Escoffier?",
        options: ["The brigade system", "FIFO labeling", "The two-zone fire"],
        answer: 0,
        why: "He developed the brigade system of kitchen stations.",
      },
    ],
  },
  {
    id: "american-cuisine",
    unit: 5,
    title: "Evolution of American Cuisine",
    summary: "Trace how many peoples, places and ingredients shaped the food of the United States.",
    minutes: 25,
    levels: [1, 5],
    icon: "public",
    sections: [
      {
        heading: "Indigenous foundations",
        body: "Native peoples farmed, gathered, hunted and fished here long before the United States existed. Corn, beans and squash are central foods, often grown together and called the Three Sisters by a number of Native nations. Foodways differ widely from region to region and nation to nation. Many of these foods and methods are alive today and still cooked by Native communities.",
      },
      {
        heading: "West African roots",
        body: "Enslaved West Africans brought cooking knowledge and skill that deeply shaped American food, especially in the South. Ingredients such as okra and black-eyed peas are tied to that story. Black cooks, enslaved and later free, fed households and built dishes and techniques that spread widely. When you cook these foods, give credit for the hands and knowledge behind them.",
      },
      {
        heading: "Waves of newcomers",
        body: "Immigrants from Europe and Asia brought their own breads, noodles, sauces, spices and methods. They cooked with what they found, so old recipes changed. Family kitchens, bakeries and small restaurants carried these foods to their neighbors. Over time, many dishes that once seemed new became everyday American food. Newcomers from all over the world keep adding to the table.",
      },
      {
        heading: "Regions and farm-to-table",
        body: "Land and water shape regional cooking. Seafood leads in many coastal places. Barbecue styles change from one area to the next. The Southwest leans on chiles and corn. Farm-to-table cooking puts attention on where food comes from, often using local and seasonal ingredients. You can try the idea by picking one item in season and cooking it simply, Chef.",
      },
    ],
    practice: [
      "Name one dish from your family and where it comes from.",
      "Find one in-season ingredient at a market or store.",
      "Ask someone about a food they grew up eating.",
    ],
    quiz: [
      {
        prompt: "Which three crops are often called the Three Sisters?",
        options: ["Wheat, rice and oats", "Corn, beans and squash", "Okra, rice and peas"],
        answer: 1,
        why: "These three are central Indigenous foods.",
      },
      {
        prompt: "Okra and black-eyed peas are tied to which cooks' story?",
        options: ["West African cooks", "Scandinavian cooks", "No one in particular"],
        answer: 0,
        why: "West African cooks and ingredients deeply shaped American food.",
      },
      {
        prompt: "What happened to many immigrant recipes?",
        options: ["They never changed", "They were all forgotten", "They adapted to local ingredients"],
        answer: 2,
        why: "Cooks worked with what they could find.",
      },
      {
        prompt: "What does farm-to-table put attention on?",
        options: ["The size of the table", "Where food comes from", "How fast it is served"],
        answer: 1,
        why: "It often favors local and seasonal ingredients.",
      },
      {
        prompt: "What helps shape regional cooking?",
        options: ["Local land and water", "Only the price of pans", "The day of the week"],
        answer: 0,
        why: "Cooks build on what grows and swims nearby.",
      },
    ],
  },
  {
    id: "tv-chefs",
    unit: 5,
    title: "How TV Changed Cooking",
    summary: "See how television brought cooking lessons home and how to learn from them wisely.",
    minutes: 20,
    levels: [1, 5],
    icon: "tv",
    sections: [
      {
        heading: "Cooking comes on screen",
        body: "In 1946, James Beard hosted I Love to Eat on NBC, an early network cooking show. Television let a viewer see hands, pans and timing in a way a printed recipe cannot. You could watch dough being handled or a sauce being whisked from your own living room. Cooking lessons were no longer only in family kitchens, books and classrooms.",
      },
      {
        heading: "What screens teach well",
        body: "A good cooking show teaches by showing. Notice how the cook holds the knife, how food is cut and what the pan sounds like. Notice the color and texture they point to. Pause and describe the move in your own words. Then try one small skill at your own pace. Watching builds ideas, and your own practice builds the skill.",
      },
      {
        heading: "Edited time and swaps",
        body: "Shows are edited. Chopping may happen off camera, and a long bake can pass in seconds. A finished dish may be swapped in for the one just started. So do not judge your speed against the screen, Chef. Find a written recipe for the real amounts and times, read it through and allow extra time for prep and cleanup.",
      },
      {
        heading: "Do not copy what is missing",
        body: "A show may skip handwashing, clean boards and thermometer readings to save time. You may see a cook taste with a spoon and keep going. Do not take what is left out as permission to skip it. Keep your own habits: wash your hands for 20 seconds, keep raw and ready-to-eat food apart and let your thermometer decide when meat reaches its number.",
      },
    ],
    practice: [
      "Watch one short cooking clip and write down the one skill it shows.",
      "Pause a cooking clip and describe the hand position in your own words.",
      "Read one full recipe and write down the prep a show might skip.",
    ],
    quiz: [
      {
        prompt: "Who hosted I Love to Eat on NBC in 1946?",
        options: ["Auguste Escoffier", "James Beard", "Fernand Point"],
        answer: 1,
        why: "James Beard hosted this early network cooking show.",
      },
      {
        prompt: "Why might a dish seem to cook very fast on a show?",
        options: ["The show is edited", "TV ovens are always faster", "Heat does not matter"],
        answer: 0,
        why: "Waiting time is cut and finished dishes are swapped in.",
      },
      {
        prompt: "A show skips handwashing. What do you do?",
        options: ["Skip it too", "Wash only at the end", "Keep washing your hands"],
        answer: 2,
        why: "What a show leaves out is not permission to skip it.",
      },
      {
        prompt: "Where do you get the real amounts and times?",
        options: ["Guess from the screen", "A written recipe", "The theme music"],
        answer: 1,
        why: "A written recipe gives the full details to follow.",
      },
      {
        prompt: "What is one thing screens show better than print?",
        options: ["How hands move", "How food tastes", "How food smells"],
        answer: 0,
        why: "You can watch technique in motion.",
      },
    ],
  },
  {
    id: "rice-around-the-world",
    unit: 5,
    title: "Rice Around the World",
    summary: "Meet the grains behind risotto, sushi and paella, and learn why each one cooks its own way.",
    minutes: 15,
    levels: [1, 3],
    icon: "rice_bowl",
    sections: [
      {
        heading: "One grain, many tables",
        body: "Rice is a staple food for more than half of the world's people. About 90% of it is grown in Asia, and it is a daily food in much of Latin America and Africa too. When you learn how another family cooks rice, you learn a little about their table. Come to it curious, Chef.",
      },
      {
        heading: "Know your grain",
        body: "Basmati from India is very long and fragrant. Jasmine from Thailand is also fragrant, but softer and a little sticky. Japanese sushi rice is a sticky short grain. Italian arborio is oval and sticky, which suits risotto. Spanish bomba goes into paella and stays less sticky than most short grains.",
      },
      {
        heading: "Why some rice sticks",
        body: "Rice holds two kinds of starch, amylose and amylopectin. The balance between them shapes the texture. More amylose tends to give firm, separate grains. More amylopectin tends to give soft, sticky ones. That is why swapping one rice for another can change the whole dish.",
      },
      {
        heading: "Match the method to the dish",
        body: "Rinsing washes off loose starch, which helps grains stay separate. Risotto skips the rinse because that starch helps make it creamy. Risotto wants regular stirring. Paella is left alone so the bottom can crisp. For a covered pot, keep the lid on while it cooks. Follow the water amount on your own package, because it changes with the grain.",
      },
      {
        heading: "Treat leftovers with care",
        body: "Cooked rice can carry spores that survive cooking. Left warm, they can make a toxin that reheating does not destroy. Do not leave cooked rice at room temperature for more than 2 hours, or 1 hour above 90°F. Spread it in a shallow pan so it cools faster, then refrigerate it. When you are unsure how long it sat out, throw it out.",
      },
    ],
    practice: [
      "Read the water amount on a package of rice in your kitchen.",
      "Rinse one cup of long-grain rice until the water runs clearer.",
      "Ask someone about a rice dish they grew up with.",
    ],
    quiz: [
      {
        prompt: "About how many of the world's people rely on rice as a staple?",
        options: ["One in ten", "More than half", "Nearly everyone"],
        answer: 1,
        why: "Rice is a staple for over half of the world's population.",
      },
      {
        prompt: "Which rice is used for risotto here?",
        options: ["Basmati", "Jasmine", "Arborio"],
        answer: 2,
        why: "Arborio's starch helps make risotto creamy.",
      },
      {
        prompt: "Why rinse long-grain rice?",
        options: ["To wash off loose starch", "To cook it early", "To add flavor"],
        answer: 0,
        why: "Less loose starch helps the grains stay separate.",
      },
      {
        prompt: "At 70°F, how long can cooked rice sit out?",
        options: ["Overnight", "No more than 2 hours", "Up to 6 hours"],
        answer: 1,
        why: "Refrigerate promptly. Above 90°F the limit drops to 1 hour.",
      },
      {
        prompt: "Rice sat out all night. Does reheating fix it?",
        options: ["Yes, if it steams", "Yes, if you add water", "No, throw it out"],
        answer: 2,
        why: "The toxin can survive reheating.",
      },
    ],
  },
  {
    id: "following-recipes",
    unit: 6,
    title: "Following Recipes",
    summary: "Read ahead, set up your ingredients, weigh them and cook by cues.",
    minutes: 30,
    levels: [1, 5],
    icon: "receipt_long",
    sections: [
      {
        heading: "Read it twice",
        body: "Read the whole recipe once to learn where it is going. Read it again for the details. Look for waits, such as chilling or resting, and for words like divided, which means an ingredient is used in more than one place. Check that you have the tools and the pan size. Surprises are easier to fix before the stove is on, Chef.",
      },
      {
        heading: "Mise en place",
        body: "Mise en place is French for putting in place. Measure, chop and set out your ingredients before you cook. Line them up in the order you will use them. Keep raw meat, poultry, fish and eggs apart from ready-to-eat items, and chill them until you need them. With everything ready, your attention can stay on the pan.",
      },
      {
        heading: "Weigh when you can",
        body: "A cup of flour can hold more or less depending on how it is filled. A scale gives the same amount every time, which matters most in baking. Set the bowl on the scale and press tare to zero it before you add the ingredient. When a recipe gives cups and spoons only, spoon dry ingredients in and level the top.",
      },
      {
        heading: "Cues over the clock",
        body: "Stoves, ovens and pans differ, so a recipe time is a guide. Use your senses for cues like golden color, a lively sizzle or a sauce thick enough to coat a spoon. Start checking before the listed time is up. For meat, poultry, fish and egg dishes, the thermometer reading decides, not the clock and not the color. Tell me what you see.",
      },
    ],
    practice: [
      "Read one recipe all the way through twice.",
      "Set a bowl on a kitchen scale and press tare.",
      "Line up the ingredients for one recipe in the order it uses them.",
    ],
    quiz: [
      {
        prompt: "What does mise en place mean in practice?",
        options: ["Cooking as you chop", "Setting everything out before you cook", "Cleaning up after dinner"],
        answer: 1,
        why: "Everything is measured, cut and in place first.",
      },
      {
        prompt: "Why weigh flour?",
        options: ["A scale gives a consistent amount", "It makes flour lighter", "It saves washing"],
        answer: 0,
        why: "Cups can hold different amounts depending on the fill.",
      },
      {
        prompt: "The listed time is up but your chicken reads below 165°F. What now?",
        options: ["Serve it, the clock says so", "Judge it by color", "Keep cooking and read it again"],
        answer: 2,
        why: "The reading decides for poultry, not the clock.",
      },
      {
        prompt: "What does \"divided\" mean in an ingredient list?",
        options: ["Cut it in half", "It is used in more than one place", "Leave it out"],
        answer: 1,
        why: "Read ahead so you do not use it all at once.",
      },
      {
        prompt: "How many times do you read a recipe before starting?",
        options: ["Twice", "Not at all", "Only the title"],
        answer: 0,
        why: "Once for the shape, once for the details.",
      },
    ],
  },
  {
    id: "teaching-others",
    unit: 6,
    title: "Teaching Others",
    summary: "Pass on a kitchen skill by showing it, letting them practice and giving kind feedback.",
    minutes: 30,
    levels: [3, 5],
    icon: "school",
    sections: [
      {
        heading: "Demonstrate",
        body: "Pick one small skill and set up before your learner arrives. Say why it matters in one sentence. Then show it at a slow pace, with your hands where they can see them from their side of the counter. Name each move as you make it. Point out the safety habit inside the skill, such as the claw hand. Show the finished result so they know the goal.",
      },
      {
        heading: "Let them practice",
        body: "Hand over the tool and step to the side. Their hands learn what your hands cannot give them. Give time to try more than once. Stay close when there is a blade or heat. Stop the task at once if something is unsafe and make the station safe first. Resist taking over, even when you could do it faster, Chef.",
      },
      {
        heading: "Close the feedback loop",
        body: "Ask what they noticed first. Then name one thing they did well, and be specific: \"Your fingertips stayed tucked.\" Give one thing to change and show it again if that helps. Let them try that change right away. Then ask them to say the key point back in their own words. That tells you what landed and what needs another pass.",
      },
      {
        heading: "One action at a time",
        body: "A long string of instructions is hard to hold while working with a knife or a pan. Give one action. Wait until they tell you it is done. Then give the next. If they get lost, back up one step and start again from there. Stay warm and patient. A small win early builds the nerve to try the harder part.",
      },
    ],
    practice: [
      "Explain the pinch grip out loud to an empty chair.",
      "Write one simple skill as a list with one action per line.",
      "Give one person one specific compliment about something they did in the kitchen.",
    ],
    quiz: [
      {
        prompt: "What comes right after you demonstrate a skill?",
        options: ["A written test", "Their turn to practice", "A harder skill"],
        answer: 1,
        why: "The learner needs to use their own hands.",
      },
      {
        prompt: "How many actions do you give at once?",
        options: ["One", "Three", "The whole recipe"],
        answer: 0,
        why: "Give one, wait, then give the next.",
      },
      {
        prompt: "Which feedback helps most?",
        options: ["\"Fine.\"", "\"Do it all differently.\"", "\"Your fingertips stayed tucked. Now slow the blade.\""],
        answer: 2,
        why: "Specific praise plus one change is easy to act on.",
      },
      {
        prompt: "Your learner gets lost. What do you do?",
        options: ["Take over the task", "Back up one step", "Talk faster"],
        answer: 1,
        why: "Going back one step gives them solid footing again.",
      },
      {
        prompt: "How do you check what landed?",
        options: ["Ask them to say the key point back", "Assume they got it", "Ask if you talked too much"],
        answer: 0,
        why: "Their own words show what they understood.",
      },
    ],
  },
  {
    id: "food-truck-concept",
    unit: 7,
    title: "Food Truck Concept",
    summary: "Shape a food truck idea with a clear name, a short menu and a customer in mind.",
    minutes: 20,
    levels: [2, 5],
    icon: "local_shipping",
    sections: [
      {
        heading: "Do one thing well",
        body: "A food truck is a small kitchen with a big purpose. Space is tight, so focus pays. Say your idea in one sentence. If it takes three, trim it. A focused truck is easier to run, easier to remember and easier to stock, Chef.",
      },
      {
        heading: "Five parts of a concept",
        body: "A strong concept has a name, an idea, a menu, a customer and a service promise. The name should be easy to say. The idea is the one thing you do well. The menu proves it. The customer is who you cook for. The promise is how you treat them. Each part should support the others.",
      },
      {
        heading: "Start with three items",
        body: "Sketch three menu items first. Pick dishes that share ingredients, so less goes to waste. Pick dishes you can serve quickly from a small line. Pick food that still eats well a few minutes later, out of a box. Cook each one several times before you call it ready.",
      },
      {
        heading: "Know the legal side early",
        body: "Expect to need permits and health inspections before you sell. Many places also require a licensed kitchen base, often called a commissary, and cooking at home for the truck may not be allowed. Fire rules can apply to fryers and cooktops. The rules change by state and city. Call your local health department and fire department before you buy a truck.",
      },
    ],
    practice: [
      "Write your food truck idea in one sentence.",
      "List three menu items that share at least two ingredients.",
      "Find the phone number of your local health department.",
    ],
    quiz: [
      {
        prompt: "What makes a small truck easier to run?",
        options: ["A huge menu", "A clear focus", "Loud music"],
        answer: 1,
        why: "A tight space rewards doing one thing well.",
      },
      {
        prompt: "Why choose dishes that share ingredients?",
        options: ["Less waste and less to stock", "They all taste the same", "They need no prep"],
        answer: 0,
        why: "Shared ingredients save space and money.",
      },
      {
        prompt: "What is a commissary?",
        options: ["A type of fryer", "A parking ticket", "A licensed kitchen base for the truck"],
        answer: 2,
        why: "Many places require a truck to work from one.",
      },
      {
        prompt: "Who should you call before you buy a truck?",
        options: ["Your local health department", "A sign painter", "A radio station"],
        answer: 0,
        why: "Their rules can shape which truck and kitchen you need.",
      },
      {
        prompt: "What does the service promise describe?",
        options: ["The size of the truck", "How you treat your customers", "The price of fuel"],
        answer: 1,
        why: "It is the care you want every customer to get.",
      },
    ],
  },
  {
    id: "restaurant-hospitality",
    unit: 7,
    title: "Restaurant Hospitality",
    summary: "Learn what makes a guest feel welcome, and sketch a restaurant built around that feeling.",
    minutes: 20,
    levels: [2, 5],
    icon: "storefront",
    sections: [
      {
        heading: "Welcome comes first",
        body: "Hospitality is genuine care for the person in front of you. Greet guests soon after they walk in. Look at them when they speak. Guests may forget a side dish, but they remember being ignored. Good food brings people in. Good care gives them a reason to return, Chef.",
      },
      {
        heading: "Four legs of the table",
        body: "A strong restaurant stands on hospitality, team, cleanliness and concept. Hospitality is how guests feel. The team is who makes it happen. Cleanliness shows in every corner. The concept is what you serve and why. Take one leg away and the table tips.",
      },
      {
        heading: "One team, front and back",
        body: "The front of house cares for guests. The back of house cooks and cleans. They need each other all night. Share changes early, such as a dish that has run out. Keep words short and respectful when it gets busy. Thank people by name at the end of the shift.",
      },
      {
        heading: "When something goes wrong",
        body: "Mistakes happen in every restaurant. Listen to the guest without cutting in. Say you are sorry. Offer a fix you can deliver, then check back. Treat an allergy question differently from a complaint. Never guess. Take the question to the kitchen, and tell the guest plainly if you cannot be sure.",
      },
      {
        heading: "Put it on one page",
        body: "Sketch your restaurant on one page. Write the name, the concept, the promise and the menu. Add the team, how you keep it clean, the guest you serve and the community around you. Read it as one story. If a line does not fit the story, change it.",
      },
    ],
    practice: [
      "Write down one time a restaurant made you feel welcome.",
      "Write a one-sentence promise to your guests.",
      "Show your one-page concept to someone you trust.",
    ],
    quiz: [
      {
        prompt: "What is hospitality?",
        options: ["A fancy uniform", "Genuine care for the guest", "A long wine list"],
        answer: 1,
        why: "It is about how people feel in your care.",
      },
      {
        prompt: "What are the four legs in this class?",
        options: ["Hospitality, team, cleanliness, concept", "Food, wine, music, lights", "Price, speed, size, signs"],
        answer: 0,
        why: "Each one holds up the others.",
      },
      {
        prompt: "The kitchen runs out of a dish. When do you tell the front of house?",
        options: ["At closing", "Only if a guest complains", "Right away"],
        answer: 2,
        why: "Early news keeps servers from selling a dish you cannot make.",
      },
      {
        prompt: "A guest asks if a dish contains nuts and you are not sure. What do you do?",
        options: ["Ask the kitchen", "Say it is probably fine", "Change the subject"],
        answer: 0,
        why: "A guess about an allergy can put someone in danger.",
      },
      {
        prompt: "A guest is unhappy with a meal. What comes first?",
        options: ["Explain why they are wrong", "Listen without cutting in", "Bring the bill"],
        answer: 1,
        why: "You cannot fix a problem you have not heard.",
      },
    ],
  },
];

const levelNames = ["", "Can't Boil Water", "Home Cook", "Cook", "Pro", "Expert"];

/** Shows who a class is for, using the five levels in the curriculum spec. */
export function levelLabel([from, to]: [number, number]): string {
  return from === 1 && to === 5 ? "All levels" : `${levelNames[from]} to ${levelNames[to]}`;
}
