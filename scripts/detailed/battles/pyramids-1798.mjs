// Battle of the Pyramids (Embabeh), 21 July 1798. Side a = French Republic, side b = the Mamluk beys.
// Positions generalised from David G. Chandler, The Campaigns of Napoleon (1966), Paul Strathern,
// Napoleon in Egypt (2007) and the Wikipedia account. The squares are drawn in the order the
// sources give, from the right: Desaix, Reynier, Dugua, Vial and Bon, with Bon by the Nile.
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "pyramids-1798",
  bbox: [31.05, 29.95, 31.35, 30.2],
  places: [
    ["Embabeh", "Imbaba, Giza", "town", "left"],
    ["Cairo", "Cairo, Egypt", "capital", "right"],
    ["Giza", "Giza, Egypt", "town", "right"],
    ["Pyramids of Giza", [29.9792, 31.1342], "point", "left"],
  ],
  relief: { exaggerate: 3, keepNeRivers: true },
};

export function build(P) {
  const L = (a, b) => P([a, b]);
  const units = [
    u("desaix", "a", "Desaix's division", "inf", "div", { short: "Desaix", commander: "Louis Desaix", info: "The right-hand square, furthest from the Nile. It took the first and heaviest Mamluk charge." }),
    u("reynier", "a", "Reynier's division", "inf", "div", { short: "Reynier", commander: "Jean Reynier" }),
    u("dugua", "a", "Dugua's division", "inf", "div", { short: "Dugua", commander: "Charles Dugua" }),
    u("vial", "a", "Vial's division", "inf", "div", { short: "Vial", commander: "Honoré Vial" }),
    u("bon", "a", "Bon's division", "inf", "div", { short: "Bon", commander: "Louis André Bon", info: "The square nearest the Nile. In the evening it attacked Embabeh in columns along the river." }),
    u("murad", "b", "Murad Bey", "hq", null, { short: "Murad Bey", commander: "Murad Bey", info: "Commanded the Mamluk army on the west bank. After the battle he withdrew to Upper Egypt with his surviving cavalry." }),
    u("ayyub", "b", "Mamluk cavalry", "cav", null, { short: "Mamluk horse (Ayyub Bey)", commander: "Ayyub Bey", info: "The Mamluk horsemen, more than 6,000 of them. Ayyub Bey led the great charge of the afternoon and was killed." }),
    u("cav2", "b", "Mamluk cavalry (second line)", "cav", null, { short: "Mamluk horse", info: "Further Mamluk cavalry under Murad's direct command." }),
    u("emb", "b", "Garrison of Embabeh", "inf", null, { short: "Embabeh entrenchments", info: "Infantry and guns behind field works around the village. When the French broke in, many of the defenders drowned trying to escape across the Nile." }),
    u("ibrahim", "b", "Ibrahim Bey", "inf", null, { short: "Ibrahim Bey (east bank)", commander: "Ibrahim Bey", info: "Watched the battle from the east bank with a large force that never crossed the river, then retreated towards Syria." }),
  ];

  // Squares in echelon, the Nile on the left (east) of the French advance.
  const sq = (n) => ({ desaix: at(L(30 + n + 0.0, 31.118)), reynier: at(L(30 + n + 0.007, 31.138)), dugua: at(L(30 + n + 0.014, 31.158)), vial: at(L(30 + n + 0.021, 31.178)), bon: at(L(30 + n + 0.028, 31.198)) });
  const events = [
    {
      t: "1798-07-21T08:00", phase: 0, title: "Embabeh in sight",
      caption: "After a night march up the west bank of the Nile, the French army came in sight of Murad Bey's position. His infantry and guns held entrenchments around the village of Embabeh, by the river; his Mamluk cavalry waited on the open plain to the west. Ibrahim Bey's men were across the river on the Cairo side.",
      units: { ...sq(0.15), murad: at(L(30.06, 31.15)), ayyub: at(L(30.075, 31.13)), cav2: at(L(30.06, 31.17)), emb: at(L(30.075, 31.205)), ibrahim: at(L(30.06, 31.25)) },
    },
    {
      t: "1798-07-21T13:00", phase: 0, title: "The squares",
      caption: "Bonaparte formed his five divisions into squares and advanced south in echelon. From the right they were Desaix, Reynier, Dugua, Vial and Bon, whose square was nearest the Nile.",
      units: sq(0.112),
      arrows: [arrow("a", "move", L(30.15, 31.118), L(30.115, 31.118)), arrow("a", "move", L(30.175, 31.198), L(30.143, 31.198))],
    },
    {
      t: "1798-07-21T15:30", phase: 1, title: "Ayyub Bey's charge",
      caption: "At about 15:30 Murad sent his Mamluk cavalry under Ayyub Bey against the right-hand squares of Desaix, Reynier and Dugua.",
      units: { ayyub: at(L(30.1, 31.125)), cav2: at(L(30.085, 31.15)) },
      arrows: [arrow("b", "attack", L(30.075, 31.13), L(30.105, 31.12)), arrow("b", "attack", L(30.07, 31.145), L(30.11, 31.14)), arrow("b", "attack", L(30.065, 31.165), L(30.115, 31.16))],
    },
    {
      t: "1798-07-21T16:30", phase: 1, title: "The charges break",
      caption: "Charge after charge broke against the squares' musketry and cannon. The Mamluks lost heavily, Ayyub Bey among the dead; the survivors fell back, some towards Embabeh and some south-west across the plain.",
      units: { ayyub: at(L(30.06, 31.115), "routed"), cav2: at(L(30.055, 31.14), "routed"), murad: at(L(30.045, 31.155)) },
      arrows: [arrow("b", "retreat", L(30.095, 31.125), L(30.06, 31.11)), arrow("b", "retreat", L(30.09, 31.15), L(30.07, 31.19))],
    },
    {
      t: "1798-07-21T18:00", phase: 2, title: "Storming Embabeh",
      caption: "Bon's division attacked Embabeh in columns along the Nile and broke into the entrenchments. The defenders gave way; many drowned trying to escape across the river.",
      units: { bon: at(L(30.083, 31.205)), emb: at(L(30.072, 31.212), "routed") },
      arrows: [arrow("a", "attack", L(30.14, 31.2), L(30.08, 31.206))],
    },
    {
      t: "1798-07-21T21:00", phase: 2, title: "Murad and Ibrahim withdraw",
      caption: "Murad fled south with his remaining cavalry, towards Upper Egypt. Ibrahim Bey, who had watched from the east bank, retreated towards Syria. French losses were about 300; the Mamluk losses were in the thousands, though the figures are estimates.",
      units: { emb: at(L(30.075, 31.205), "gone"), murad: at(L(29.975, 31.17)), ayyub: at(L(29.985, 31.15), "gone"), cav2: at(L(29.97, 31.18), "routed"), ibrahim: at(L(30.08, 31.32)), bon: at(L(30.075, 31.205)) },
      arrows: [arrow("b", "retreat", L(30.045, 31.155), L(29.965, 31.175)), arrow("b", "retreat", L(30.06, 31.25), L(30.085, 31.33))],
    },
  ];
  return {
    note: "Positions are approximate, generalised from David G. Chandler, The Campaigns of Napoleon (1966), Paul Strathern, Napoleon in Egypt (2007) and the Wikipedia account. The order of the squares follows the sources; distances between them are schematic. Today the whole battlefield lies under Greater Cairo.",
    scope: "tactical",
    clock: "day",
    labels: [
      { text: "Nile", at: L(30.0, 31.226), kind: "river", rotate: -80 },
      { text: "Western Desert", at: L(30.17, 31.08), kind: "region" },
    ],
    units,
    events,
  };
}
