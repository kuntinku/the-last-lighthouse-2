// Every word in the game lives here, so the story can be re-read in one place.
// One job: the lines Wren and Tam say, and how Tam remembers what you did.
// A line is { speaker, text }. Tam's lines branch on the flags he remembers.
export const SPEAKER_WREN = 'Wren';
export const SPEAKER_TAM = 'Old Tam';
export const SPEAKER_NARRATOR = '';

// What Wren says when she looks at things: the scene, worth re-reading.
export const LOOK_LINES = {
  lighthouse:
    'Our lighthouse. Forty years she has stood here, and tonight her lamp is as dark as a shut eye.',
  lampDark:
    'The great lamp, cold and black. Forty years she has guided ships home. Tonight she guides nothing.',
  lampOiled:
    'The lamp is full of oil now, but her glass is still black with soot. No light gets through that.',
  lampCleaned:
    'The glass is clear as river water. One spark and she would burn — if the wick were in.',
  lampWicked:
    'Oil in, glass clean, a fresh wick waiting. One spark, and she will burn.',
  lampPrism:
    'The lens is whole again, the spare prism shining in its ring. This is a lamp that can throw a beam for miles.',
  cottage:
    "Tam's cottage. Peat smoke, old rope, and a kettle that is always almost on.",
  sea: 'The sea is black glass tonight, and somewhere out there the Meridian is coming in, blind.',
  ship: 'The Meridian, out of Falmouth. Her captain trusts our light. Tonight there is no light.',
  tam: 'Old Tam, keeper of this light for forty years. His beard is white as gull feathers, and his lantern never shakes, even when his hands do.',
  gull: 'A gull, circling the lamp as if it could peck it awake.',
  cat: 'Marmalade, the lighthouse cat. She has slept through three storms and one shipwreck, and she is not impressed by tonight.',
  workbench:
    'Tam’s workbench. Every tool has its place, and every place has forty years of grease.',
  shelf:
    'The shelf: a jar of wicks, a tin of tea, and the oil can, right where Tam left it.',
  chart:
    'Tam’s chart of the coast. Every rock is marked in his careful hand — including the one the Meridian is sailing toward.',
  cupboard:
    'The lamp room cupboard. Spare wicks, spare glass, and somewhere in here, the lens cloth.',
  winch:
    'The winch that hauls the lamp up into the lens. It needs its crank handle to turn at all.',
  stairs:
    'The stairs wind down into the dark tower. Ninety-seven steps. I counted them once, when I was small.',
  logbook:
    'The logbook, in Tam’s hand: “Wind NE. Sea rising. Lamp lit at dusk, as ever.” Until tonight.',
  kettle:
    'The kettle, still warm. Tam made tea before he went out to stare at the dark lamp.',
  mat: 'The doormat. Worn thin in the middle, forty years of boots.',
  door: 'The lamp room door. Locked, and the lock is older than I am.',
  jettySteps:
    'Wooden steps down to the jetty, worn smooth by forty years of boots and salt.',
  jetty:
    'The old jetty, creaking over black water. Tam’s rowboat bobs at its end, and the tackle box sits where it always sits.',
  tacklebox:
    'Tam’s tackle box. Hooks, line, a spare wick or two — a keeper keeps spares of everything.',
  rowboat:
    'The rowboat. Tam rows out to the lobster pots in it on calm mornings, and to stranded ships on bad nights.',
  telescope:
    'Tam’s brass telescope, on its tripod at the jetty’s end. Through it the Meridian looks close enough to touch.',
  rope:
    'A coil of rope, salt-stiff and smelling of tar. It has held this jetty together longer than I have been alive.',
  gullpost:
    'A gull on a post, watching the sea the way Tam watches the lamp: like it owes him something.',
  wick: 'A spare wick, white as new rope. The lamp is waiting for it.',
  trapdoor:
    'The trapdoor to the cellar, under the rug. Tam keeps the spares down there, where the damp cannot reach the lamp.',
  cellar:
    'The cellar: cold stone, old barrels, and the smell of salt and lamp oil. Something glints on the far shelf.',
  chest:
    'A sea chest, banded in iron, its padlock rusted shut. Tam’s spares live in here.',
  chestOpen:
    'The sea chest, standing open. Inside, wrapped in sailcloth, the spare lens prism.',
  prism:
    'The spare lens prism, cut glass that catches even the dark and throws it back as light.',
  barrel:
    'A barrel of lamp oil, and another of rainwater, and a third that Tam says is none of my business.',
  cobweb:
    'Cobwebs in the corner, thick as fishing net. Something small lives down here and minds its own business.',
  drip:
    'Water dripping somewhere in the dark, counting the seconds like a slow clock.',
  flagpole:
    'The signal flagpole at the jetty’s end. Tam flies the green flag when the light is lit, so the ships know.',
  flags:
    'Signal flags, folded neat in their locker: green for all is well, red for danger. The Meridian will be watching for one of them.',
};

// Tam remembers what you have done. Each branch is the first line whose
// condition holds; the conditions are checked in order, top first.
export const TAM_DIALOGUE = [
  {
    when: (flags) => flags.lampRaised,
    lines: [
      { speaker: SPEAKER_TAM, text: 'There she burns! Look at her go, Wren. The Meridian will see us from ten miles out.' },
      { speaker: SPEAKER_WREN, text: 'We did it, Tam. The light is lit.' },
      { speaker: SPEAKER_TAM, text: 'No — you did it. I only stood here and worried, which is a keeper’s other job.' },
    ],
  },
  {
    when: (flags) => flags.lampLit,
    lines: [
      { speaker: SPEAKER_TAM, text: 'She’s lit! Oh, she’s lit. Now haul her up into the lens — the winch needs its crank handle.' },
      { speaker: SPEAKER_WREN, text: 'The crank is on the workbench. I’m on it.' },
    ],
  },
  {
    when: (flags) => flags.prismFitted && flags.lampCleaned && flags.wickFitted,
    lines: [
      { speaker: SPEAKER_TAM, text: 'Oil in, glass clean, fresh wick, new prism. You’ve got the matches, haven’t you? Strike one and give her a spark.' },
      { speaker: SPEAKER_WREN, text: 'Standing by.' },
    ],
  },
  {
    when: (flags) => flags.lampCleaned && flags.wickFitted,
    lines: [
      { speaker: SPEAKER_TAM, text: 'Nearly there — but look at the lens. The prism is cracked clean through; the beam would scatter like spilt milk. The spare is in the sea chest, down in the cellar.' },
      { speaker: SPEAKER_WREN, text: 'The cellar. Under the cottage rug. On my way.' },
    ],
  },
  {
    when: (flags) => flags.lampCleaned,
    lines: [
      { speaker: SPEAKER_TAM, text: 'Glass clean — good. But the old wick is burnt to a stump. There’s a spare in the tackle box, down on the jetty.' },
      { speaker: SPEAKER_WREN, text: 'The jetty. On my way.' },
    ],
  },
  {
    when: (flags) => flags.lampOiled,
    lines: [
      { speaker: SPEAKER_TAM, text: 'Oil’s in. But look at that glass — black as a chimney. It’ll never burn through that soot. The lens cloth’s in the lamp room cupboard.' },
      { speaker: SPEAKER_WREN, text: 'Clean first, then light. Got it.' },
    ],
  },
  {
    when: (flags) => flags.hasPrism,
    lines: [
      { speaker: SPEAKER_TAM, text: 'You’ve got the spare prism! Mind you fit it after the glass is clean — cut glass deserves clean glass.' },
      { speaker: SPEAKER_WREN, text: 'Oil, clean, wick, prism, spark. I’ve got the order.' },
    ],
  },
  {
    when: (flags) => flags.hasWick,
    lines: [
      { speaker: SPEAKER_TAM, text: 'You’ve got the spare wick! Mind you fit it after the glass is clean — a new wick deserves clean glass.' },
      { speaker: SPEAKER_WREN, text: 'Oil, clean, wick, spark. I’ve got the order.' },
    ],
  },
  {
    when: (flags) => flags.hasKey,
    lines: [
      { speaker: SPEAKER_TAM, text: 'You found the key! I knew the mat was a terrible hiding place, and I used it for forty years anyway.' },
      { speaker: SPEAKER_WREN, text: 'The lamp room’s open. Now for the oil — and that wick on the jetty.' },
    ],
  },
  {
    when: (flags) => flags.hasOil,
    lines: [
      { speaker: SPEAKER_TAM, text: 'There’s the oil. Now the lamp room door — the key’s under the cottage mat, where it always is. Don’t tell the gulls.' },
      { speaker: SPEAKER_WREN, text: 'Under the mat. On my way.' },
    ],
  },
  {
    when: (flags) => flags.metTam,
    lines: [
      { speaker: SPEAKER_TAM, text: 'Well? The oil’s in the cottage, on the shelf. The Meridian won’t wait for us to find our feet.' },
      { speaker: SPEAKER_WREN, text: 'I’m going, I’m going.' },
    ],
  },
  {
    when: () => true,
    lines: [
      { speaker: SPEAKER_TAM, text: 'Wren! The lamp’s gone out, and the Meridian is coming in blind. If she hits the rocks tonight, it’s on us.' },
      { speaker: SPEAKER_WREN, text: 'What do I do?' },
      { speaker: SPEAKER_TAM, text: 'Fill the lamp with oil — the can’s on the cottage shelf. Mind the crank handle on the workbench too; you’ll need it to raise her. The old wick is burnt black: fetch a spare from the tackle box, down on the jetty. And the lens prism is cracked: the spare is in the sea chest, in the cellar under the cottage rug. Oh, and take these matches. Don’t lose them.' },
      { speaker: SPEAKER_WREN, text: 'Oil, crank, wick, prism, matches. I can do this.' },
    ],
  },
];

// Tam's tales: the stories he tells when Wren talks to him twice in a row
// about nothing in particular. They change nothing, and they are the point.
export const TAM_TALES = [
  { speaker: SPEAKER_TAM, text: 'Forty years I have kept this light, Wren. The sea has thrown three storms, two wrecks and one very rude admiral at me, and the light is still here.' },
  { speaker: SPEAKER_TAM, text: 'Your grandmother kept this light before me. She could strike a match in a gale with one hand and hold the logbook with the other. You have her hands, girl.' },
  { speaker: SPEAKER_TAM, text: 'The Meridian’s captain once sent me a letter: “Your light is the first thing my crew looks for, and the last thing they forget.” Keep that in your pocket tonight.' },
];

// Lines for the small moments: taking things, using them wrong, the cat.
export const ACTION_LINES = {
  takeOil: { speaker: SPEAKER_WREN, text: 'The oil can, full to the brim. It sloshes like the sea.' },
  takeCrank: { speaker: SPEAKER_WREN, text: 'The crank handle. Heavy, brass, and exactly what the winch is missing.' },
  takeKey: { speaker: SPEAKER_WREN, text: 'Under the mat, just like Tam said. A brass key, warm from the house.' },
  takeCloth: { speaker: SPEAKER_WREN, text: 'The lens cloth, soft as a cloud. This will take the soot right off.' },
  takeWick: { speaker: SPEAKER_WREN, text: 'A spare wick, white as new rope. The lamp is waiting for it.' },
  takePrism: { speaker: SPEAKER_WREN, text: 'The spare prism, wrapped in sailcloth. It catches the lamplight and throws it back in colours.' },
  takeRustyKey: { speaker: SPEAKER_WREN, text: 'A rusty little key, tucked behind the barrel. It has to be the chest’s — nothing else down here locks.' },
  takeMatches: { speaker: SPEAKER_TAM, text: 'Matches, Wren. Strike them away from your coat — you’re the only apprentice I’ve got.' },
  catAsleep: { speaker: SPEAKER_WREN, text: 'Marmalade is sitting on the crank handle, guarding it like treasure. Of course she is.' },
  catMoves: { speaker: SPEAKER_NARRATOR, text: 'Marmalade stretches, yawns a great cat yawn, and pads off to the rug. The crank handle is free.' },
  catPurr: { speaker: SPEAKER_NARRATOR, text: 'Marmalade purrs like a small engine. She has decided you may pass.' },
  doorLocked: { speaker: SPEAKER_WREN, text: 'Locked. The keyhole is old and brass, and it wants its key.' },
  doorUnlocked: { speaker: SPEAKER_NARRATOR, text: 'The key turns with a clunk that echoes up the tower. The lamp room is open.' },
  chestLocked: { speaker: SPEAKER_WREN, text: 'Locked, and the padlock is rusted solid. I need its key — Tam hides keys the way other people hide money.' },
  chestOpened: { speaker: SPEAKER_NARRATOR, text: 'The rusty key turns, stiff as a winter hinge — and the chest sighs open. Inside, wrapped in sailcloth, the spare lens prism.' },
  oilPoured: { speaker: SPEAKER_NARRATOR, text: 'You pour the oil in, slow and steady. The lamp drinks it down.' },
  lampCleanedLine: { speaker: SPEAKER_NARRATOR, text: 'You wipe the glass until it shines. Your own face looks back at you, determined.' },
  wickFittedLine: { speaker: SPEAKER_NARRATOR, text: 'You fit the fresh wick and trim it straight. The lamp is ready for a spark.' },
  prismFittedLine: { speaker: SPEAKER_NARRATOR, text: 'You set the spare prism into its ring and it seats with a click, like a puzzle piece finding home. The lens is whole again.' },
  lampLitLine: { speaker: SPEAKER_NARRATOR, text: 'The match flares — and the wick catches. The great lamp burns again, gold as sunrise.' },
  crankAttached: { speaker: SPEAKER_NARRATOR, text: 'The crank handle slots onto the winch with a satisfying clunk.' },
  winchTurned: { speaker: SPEAKER_NARRATOR, text: 'You heave the crank around. Chain by chain, the burning lamp rises into the lens — and the beam sweeps out to sea.' },
  lightBeforeOil: { speaker: SPEAKER_WREN, text: 'No good — the lamp is dry as a bone. It needs oil first.' },
  lightBeforeClean: { speaker: SPEAKER_WREN, text: 'The match hisses and dies. The glass is too black with soot to let any light through.' },
  lightBeforeWick: { speaker: SPEAKER_WREN, text: 'The match catches nothing — the old wick is burnt to a stump. Fit the spare wick first.' },
  lightBeforePrism: { speaker: SPEAKER_WREN, text: 'The match would light her, but the cracked prism would scatter the beam. Fit the spare prism first.' },
  wickBeforeOil: { speaker: SPEAKER_WREN, text: 'The lamp is dry. Oil first, then the wick.' },
  wickBeforeClean: { speaker: SPEAKER_WREN, text: 'Clean the soot first — a new wick deserves clean glass.' },
  prismBeforeOil: { speaker: SPEAKER_WREN, text: 'The lamp is dry. Oil first, then the prism.' },
  prismBeforeClean: { speaker: SPEAKER_WREN, text: 'Clean the soot first — cut glass deserves clean glass.' },
  prismBeforeWick: { speaker: SPEAKER_WREN, text: 'Fit the wick first — the prism sits above it, and I only want to reach in once.' },
  oilBeforeDoor: { speaker: SPEAKER_WREN, text: 'The lamp’s up there, behind a locked door. Key first.' },
  wrongUse: { speaker: SPEAKER_WREN, text: 'That won’t work here. Think, Wren — what does this actually need?' },
  combineNo: { speaker: SPEAKER_WREN, text: 'Those two don’t belong together. The lamp does, though.' },
  combineWickMatches: { speaker: SPEAKER_WREN, text: 'Light the wick in the lamp, not in my hand. One spark at a time.' },
  shipClose: { speaker: SPEAKER_TAM, text: 'Wren — the Meridian’s close now. I can see her lamps. Hurry, girl. Hurry.' },
  gullScare: { speaker: SPEAKER_NARRATOR, text: 'The gull scolds you, flaps once around the lamp, and settles back to its watch.' },
  logbookRead: { speaker: SPEAKER_NARRATOR, text: '“Wind NE. Sea rising. Lamp lit at dusk, as ever.” Forty years of dusk, in Tam’s careful hand. Tonight’s page is still blank.' },
  telescopeLook: { speaker: SPEAKER_NARRATOR, text: 'Through the brass telescope the Meridian fills the glass: her sails, her lamps, her captain on the bridge — all of them trusting a light that is not there yet.' },
  telescopeFlags: { speaker: SPEAKER_NARRATOR, text: 'Through the telescope you can read her flags now: two red, one white. “Is the light coming?” she asks. The green flag on the pole will be your answer — when the lamp burns.' },
  rowboatLook: { speaker: SPEAKER_WREN, text: 'The old rowboat. Tam rows out to the lobster pots in it on calm mornings, and to stranded ships on bad nights.' },
  flagHoisted: { speaker: SPEAKER_NARRATOR, text: 'You haul the green flag up the pole and it snaps in the wind. Out on the water, the Meridian’s stern lamp blinks twice: she saw it. She knows.' },
  flagTooSoon: { speaker: SPEAKER_WREN, text: 'Not yet — the green flag means the light is lit, and the lamp is still dark. Fly it when she burns, not before.' },
  flagAlready: { speaker: SPEAKER_WREN, text: 'The green flag is already flying, snapping in the wind. The Meridian saw it.' },
};

export const WIN_LINES = [
  { speaker: SPEAKER_NARRATOR, text: 'The beam sweeps out across the water — and out on the dark sea, the Meridian turns. She is safe.' },
  { speaker: SPEAKER_TAM, text: 'You lit the last lighthouse, Wren. I couldn’t have done it without you. Well — I couldn’t have done it at all, my knees being what they are.' },
  { speaker: SPEAKER_WREN, text: 'Same time tomorrow, Tam? Dusk, oil, matches?' },
  { speaker: SPEAKER_TAM, text: 'Same time tomorrow, keeper.' },
];

export const FAIL_LINES = [
  { speaker: SPEAKER_NARRATOR, text: 'Out on the water, the Meridian’s lamps swing wide — too late. She grinds onto the rocks with a sound like the world tearing.' },
  { speaker: SPEAKER_TAM, text: 'No, no, no. The lifeboats are away — the crew will make it to shore. But the ship is lost, and the night is ours to answer for.' },
  { speaker: SPEAKER_WREN, text: 'Again. From the top. Faster this time — I know the way now.' },
];

export const HINT_LINES = {
  start: 'Talk to Old Tam — he is waiting by the lighthouse door, lantern in hand.',
  oil: 'The oil can is on the shelf in the cottage, through the cottage door.',
  key: 'The lamp room key is under the doormat in the cottage.',
  crank: 'The crank handle is on the workbench — but Marmalade the cat is asleep on it. Click her first.',
  wick: 'The spare wick is in the tackle box at the end of the jetty, down the wooden steps on the cliff.',
  rustykey: 'The sea chest in the cellar is locked. The rusty key is tucked behind a barrel, down in the cellar under the cottage rug.',
  prism: 'The spare lens prism is in the sea chest, in the cellar under the cottage rug.',
  oilLamp: 'Unlock the lamp room door with the brass key, then pour the oil into the lamp.',
  cloth: 'The lens cloth is in the cupboard in the lamp room.',
  wickFit: 'Fit the spare wick into the lamp — use it on the lamp.',
  prismFit: 'Fit the spare prism into the lamp — use it on the lamp.',
  light: 'Oil in, glass clean, wick and prism fitted — now use the matches on the lamp.',
  raise: 'Slot the crank handle onto the winch, then turn it.',
};
