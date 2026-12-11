// Battle of Ain Jalut, 3 September 1260. Side a = Mamluk Sultanate, side b = Mongol Ilkhanate.
// The sources agree on the sequence (bait, ambush from the hills, near-collapse of the Mamluk left,
// Qutuz's charge, flight towards Bisan) but not on exact ground: the positions are a reconstruction,
// after Peter Thorau, The Lion of Egypt (1992), Reuven Amitai-Preiss, Mongols and Mamluks (1995)
// and the Wikipedia account.
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "ain-jalut-1260",
  bbox: [35.24, 32.45, 35.56, 32.66],
  places: [
    ["Ain Jalut (Ma'ayan Harod)", [32.551, 35.357], "point", "below"],
    ["Bisan (Beit She'an)", "Beit She'an", "town", "right"],
    ["Afula", "Afula", "ref", "right"],
  ],
  relief: { exaggerate: 2 },
};

export function build(P) {
  const L = (a, b) => P([a, b]);
  const units = [
    u("qutuz", "a", "Sultan Qutuz", "hq", null, { short: "Qutuz", commander: "Sultan al-Muzaffar Qutuz", info: "Had seized power in Egypt in 1259. When his left wing nearly broke he is said to have thrown off his helmet so his men could recognise him, and led his own troops into the fight." }),
    u("baybars", "a", "Vanguard", "cav", null, { short: "Baybars (vanguard)", commander: "Baybars al-Bunduqdari", info: "Led the smaller force that drew the Mongols on with hit-and-run attacks and a feigned retreat. He became sultan after Qutuz was assassinated on the way back to Egypt." }),
    u("mleft", "a", "Mamluk left wing", "cav", null, { short: "Mamluk left", info: "Almost destroyed by the Mongol attack before Qutuz came to its aid." }),
    u("mcentre", "a", "Mamluk centre", "cav", null, { short: "Mamluk centre" }),
    u("mright", "a", "Mamluk right wing", "cav", null, { short: "Mamluk right" }),
    u("kitbuqa", "b", "Kitbuqa", "hq", null, { short: "Kitbuqa", commander: "Kitbuqa Noyan", info: "Hulagu's commander in Syria, left with a much smaller army when Hulagu withdrew east. Killed in the battle." }),
    u("mon1", "b", "Mongol cavalry (right)", "cav", null, { short: "Mongol right" }),
    u("mon2", "b", "Mongol cavalry (left)", "cav", null, { short: "Mongol left" }),
    u("allies", "b", "Georgian and Armenian contingents", "cav", null, { short: "Georgians & Armenians", info: "Battalions from the Kingdom of Georgia and Armenian Cilicia served with Kitbuqa's army." }),
    u("ashraf", "b", "Troops of Homs", "cav", null, { short: "al-Ashraf (Homs)", commander: "al-Ashraf Musa", info: "The Ayyubid prince of Homs, who served with the Mongols. Wikipedia lists him as having surrendered." }),
  ];

  const M = { mleft: L(32.585, 35.3), mcentre: L(32.57, 35.295), mright: L(32.555, 35.3), qutuz: L(32.57, 35.283) };
  const events = [
    {
      t: "1260-09-02T12:00", phase: 0, title: "The armies meet",
      caption: "Kitbuqa came south and camped by the spring of Ain Jalut at the foot of Mount Gilboa. Qutuz's army, which had marched north from Egypt and passed by Acre with the Crusaders' agreement, came inland into the Jezreel Valley. Most of it was hidden in the hills.",
      units: { ...Object.fromEntries(Object.entries(M).map(([k, v]) => [k, at(v)])), baybars: at(L(32.565, 35.325)),
        kitbuqa: at(L(32.552, 35.39)), mon1: at(L(32.57, 35.38)), mon2: at(L(32.545, 35.375)), allies: at(L(32.535, 35.4)), ashraf: at(L(32.56, 35.405)) },
      arrows: [arrow("a", "move", L(32.64, 35.25), L(32.59, 35.295))],
    },
    {
      t: "1260-09-03T06:00", phase: 1, title: "The bait",
      caption: "Baybars led a smaller force against the Mongols, harassing them with hit-and-run attacks to draw them out of their position.",
      units: { baybars: at(L(32.562, 35.35)), mon1: at(L(32.568, 35.365)), mon2: at(L(32.55, 35.362)) },
      arrows: [arrow("a", "attack", L(32.565, 35.33), L(32.563, 35.355)), arrow("b", "attack", L(32.567, 35.375), L(32.564, 35.356))],
    },
    {
      t: "1260-09-03T08:00", phase: 1, title: "Into the ambush",
      caption: "Baybars's men feigned a final retreat and the Mongols followed them towards the hills. There the main Mamluk army came out of hiding among the trees, shooting arrows and charging with its cavalry.",
      units: { baybars: at(L(32.568, 35.31)), mon1: at(L(32.578, 35.325)), mon2: at(L(32.56, 35.322)), kitbuqa: at(L(32.565, 35.345)), allies: at(L(32.55, 35.34)), ashraf: at(L(32.575, 35.345)) },
      arrows: [arrow("a", "retreat", L(32.563, 35.348), L(32.568, 35.312)), arrow("b", "attack", L(32.567, 35.36), L(32.575, 35.33)), arrow("b", "attack", L(32.552, 35.358), L(32.558, 35.328))],
    },
    {
      t: "1260-09-03T10:00", phase: 2, title: "The left wing gives way",
      caption: "The Mongol attack fell hardest on the Mamluk left, which was almost destroyed. Qutuz saw it begin to break, threw off his helmet so that his men would know him, and rode to the weakened wing with his own troops.",
      units: { mleft: at(L(32.592, 35.29), "routed"), mon1: at(L(32.588, 35.307)), qutuz: at(L(32.585, 35.297)) },
      arrows: [arrow("b", "attack", L(32.58, 35.322), L(32.59, 35.298)), arrow("a", "move", L(32.57, 35.283), L(32.584, 35.295))],
    },
    {
      t: "1260-09-03T12:00", phase: 2, title: "Qutuz's charge",
      caption: "Rallied by the sultan, the Mamluks charged. The Mongols were driven back past the spring and fled east down the valley towards Bisan, with Qutuz following.",
      units: { mleft: at(L(32.588, 35.33)), mcentre: at(L(32.568, 35.35)), mright: at(L(32.538, 35.345)), baybars: at(L(32.58, 35.37)), qutuz: at(L(32.558, 35.322)),
        mon1: at(L(32.55, 35.43), "routed"), mon2: at(L(32.535, 35.42), "routed"), kitbuqa: at(L(32.545, 35.415)), allies: at(L(32.53, 35.44), "routed"), ashraf: at(L(32.575, 35.395), "surrendered") },
      arrows: [arrow("a", "attack", L(32.585, 35.3), L(32.565, 35.36)), arrow("b", "retreat", L(32.56, 35.33), L(32.545, 35.43))],
    },
    {
      t: "1260-09-03T16:00", phase: 2, title: "The end near Bisan",
      caption: "Near Bisan the Mongols turned and counter-attacked, but a last Mamluk charge broke them. Many Mongols were killed, Kitbuqa among them. Five days later the Mamluks retook Damascus.",
      units: { baybars: at(L(32.51, 35.47)), mcentre: at(L(32.515, 35.455)), mleft: at(L(32.525, 35.45)), mright: at(L(32.5, 35.455)), qutuz: at(L(32.515, 35.44)),
        kitbuqa: at(L(32.505, 35.485), "gone"), mon1: at(L(32.515, 35.5), "gone"), mon2: at(L(32.49, 35.49), "gone"), allies: at(L(32.5, 35.52), "routed") },
      arrows: [arrow("b", "attack", L(32.51, 35.49), L(32.513, 35.465)), arrow("a", "attack", L(32.515, 35.45), L(32.505, 35.49))],
    },
  ];
  return {
    note: "Positions are a reconstruction: the sources give the sequence of the battle but not the exact ground, and do not name the hills where the Mamluk army hid. Generalised from Peter Thorau, The Lion of Egypt (1992), Reuven Amitai-Preiss, Mongols and Mamluks (1995) and the Wikipedia account.",
    scope: "tactical",
    clock: "day",
    labels: [
      { text: "Mount Gilboa", at: L(32.48, 35.39), kind: "ridge", rotate: -35 },
      { text: "Hill of Moreh", at: L(32.615, 35.36), kind: "ridge" },
      { text: "Jezreel Valley", at: L(32.62, 35.27), kind: "region" },
    ],
    units,
    events,
  };
}
