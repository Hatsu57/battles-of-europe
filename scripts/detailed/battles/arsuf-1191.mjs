// Battle of Arsuf, 7 September 1191. Side a = Crusaders, side b = Ayyubid Sultanate.
// Generalised from Charles Oman, A History of the Art of War in the Middle Ages (1924), John Gillingham,
// Richard the Lionheart (1978) and the Wikipedia account of the battle.
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "arsuf-1191",
  bbox: [34.74, 32.15, 34.97, 32.33],
  places: [
    ["Arsuf", [32.1947, 34.8072], "town", "left"],
    ["Nahr al-Falik", [32.2717, 34.8400], "point", "left"],
    ["Herzliya", "Herzliya", "ref"],
    ["Ra'anana", "Ra'anana", "ref"],
  ],
  relief: { exaggerate: 3 },
};

export function build(P) {
  const L = (a, b) => P([a, b]);
  // The coast runs north-north-east: shift positions east as they go north so the column stays on the shore.
  const A = (e, n) => P("Arsuf", e + 0.19 * n, n);
  const units = [
    u("templars", "a", "Knights Templar (vanguard)", "cav", null, { short: "Templars", commander: "Robert de Sablé", info: "Led the column on the morning of 7 September." }),
    u("bretons", "a", "Bretons, Angevins and Poitevins", "cav", null, { short: "Angevins & Poitevins", commander: "Guy of Lusignan", info: "Knights from Richard's French lands, with Guy of Lusignan's men." }),
    u("normans", "a", "Normans and English", "cav", null, { short: "Normans & English", info: "Guarding the dragon standard in the centre of the column." }),
    u("french", "a", "French knights", "cav", null, { short: "French", commander: "Hugh III of Burgundy", info: "The contingent of the King of France, who had gone home after Acre." }),
    u("hosp", "a", "Knights Hospitaller (rearguard)", "cav", null, { short: "Hospitallers", commander: "Garnier de Nablus", info: "The rearguard took the main weight of the Ayyubid attacks. Their marshal and Baldwin le Carron charged before Richard's signal." }),
    u("richard", "a", "King Richard", "hq", null, { short: "Richard I", commander: "Richard I of England", info: "Rode up and down the column with Hugh of Burgundy, holding the knights back until the Ayyubids were committed and tired." }),
    u("inf", "a", "Infantry and crossbowmen", "inf", null, { short: "Infantry screen", info: "Marched on the landward side of the knights, shielding them and their horses from archery. The baggage marched between the knights and the sea." }),
    u("fleet", "a", "Crusader fleet", "ship", null, { short: "Fleet", info: "Sailed alongside the army down the coast, carrying supplies." }),
    u("saladin", "b", "Saladin", "hq", null, { short: "Saladin", commander: "Saladin" }),
    u("bright", "b", "Ayyubid right wing", "cav", null, { short: "Right wing", info: "Horse archers and lancers who pressed the Hospitaller rearguard; the first to be broken by the charge." }),
    u("bcentre", "b", "Ayyubid centre", "cav", null, { short: "Centre", info: "Mounted archers, Bedouin and infantry." }),
    u("bleft", "b", "Ayyubid left wing", "cav", null, { short: "Left wing" }),
    u("taqi", "b", "Taqi al-Din's guard", "cav", null, { short: "Taqi al-Din", commander: "Taqi al-Din", info: "Led a counter-attack with about 700 men of Saladin's guard after the first charges." }),
  ];
  // Column along the coast (north = rear). Offsets in km from Arsuf.
  const col = (n) => ({ templars: A(1.0, n), bretons: A(1.0, n + 0.8), normans: A(1.0, n + 1.6), french: A(1.0, n + 2.4), hosp: A(1.0, n + 3.2), inf: A(2.6, n + 2.0), fleet: A(-1.5, n + 1.5), richard: A(1.6, n + 1.6) });
  const S = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, at(v)]));
  const events = [
    {
      t: "1191-09-06T18:00", phase: 0, title: "Camp at the Nahr al-Falik",
      caption: "After two weeks of marching south from Acre under constant attack, the Crusaders camped by the marshes at the mouth of the Nahr al-Falik. Saladin's army watched them from the wooded hills inland and prepared to fight before they reached Arsuf.",
      units: { ...S(col(9.4)), saladin: at(A(8, 4)), bright: at(A(6.5, 7)), bcentre: at(A(7, 4.5)), bleft: at(A(6.5, 2)), taqi: at(A(8.5, 3)) },
    },
    {
      t: "1191-09-07T07:00", phase: 1, title: "The column moves off",
      caption: "At dawn the army set out on the last few miles to Arsuf in a tight column: the Templars in front, then Bretons, Angevins and Poitevins, the Normans and English with the dragon standard, the French, and the Hospitallers at the rear. The infantry marched on the landward side, the fleet offshore.",
      units: S(col(6)),
      arrows: [arrow("a", "move", A(1.2, 6), A(1.2, 4))],
    },
    {
      t: "1191-09-07T10:00", phase: 1, title: "Out of the forest",
      caption: "Saladin's army burst out of the Forest of Arsuf. Horse archers rode up to the column, shot, and withdrew; the heaviest pressure fell on the Hospitallers at the rear. The column kept marching, the infantry shooting back with crossbows.",
      units: { ...S(col(3)), bright: at(A(3.6, 6.4)), bcentre: at(A(3.8, 4.4)), bleft: at(A(3.8, 2.6)), saladin: at(A(6, 4)) },
      arrows: [arrow("b", "attack", A(3.6, 6.4), A(2.4, 6)), arrow("b", "attack", A(3.8, 4.4), A(2.4, 4.4)), arrow("b", "attack", A(3.8, 2.6), A(2.4, 3))],
    },
    {
      t: "1191-09-07T14:00", phase: 1, title: "The rearguard under pressure",
      caption: "As the vanguard neared Arsuf, the rearguard was being worn down; the Hospitaller crossbowmen were losing cohesion. Garnier de Nablus asked Richard for leave to charge and was told to wait for the signal.",
      units: { ...S(col(1)), bright: at(A(3.1, 4.3)), bcentre: at(A(3.2, 2.5)), bleft: at(A(3.2, 0.8)) },
      arrows: [arrow("b", "attack", A(3.1, 4.3), A(1.6, 4.2)), arrow("b", "attack", A(3.2, 2.5), A(2.3, 2.6))],
    },
    {
      t: "1191-09-07T15:00", phase: 2, title: "The Hospitallers charge",
      caption: "The Hospitaller marshal and Baldwin le Carron could wait no longer and charged; the other Hospitallers and the French knights nearby followed them.",
      units: { hosp: at(A(2.6, 4.3)), french: at(A(2.4, 3.4)) },
      arrows: [arrow("a", "attack", A(1.4, 4.2), A(2.8, 4.4)), arrow("a", "attack", A(1.4, 3.4), A(2.6, 3.5))],
    },
    {
      t: "1191-09-07T15:30", phase: 2, title: "Richard's charge",
      caption: "Rather than leave them unsupported, Richard sounded the general charge. The Ayyubid right was routed, then the centre and the left. Richard stopped the pursuit after about a mile and re-formed his knights.",
      units: { hosp: at(A(4.3, 4.5)), french: at(A(4.2, 3.5)), normans: at(A(4, 2.6)), bretons: at(A(4, 1.8)), templars: at(A(4, 1)), richard: at(A(3.6, 2.6)),
        bright: at(A(6, 5.2), "routed"), bcentre: at(A(6, 3), "routed"), bleft: at(A(6, 1), "routed") },
      arrows: [arrow("a", "attack", A(1.6, 4.2), A(4.3, 4.5)), arrow("a", "attack", A(1.6, 2.6), A(4, 2.6)), arrow("a", "attack", A(1.6, 1), A(4, 1))],
    },
    {
      t: "1191-09-07T16:30", phase: 2, title: "The last counter-attack",
      caption: "Taqi al-Din led some 700 of Saladin's guard against the re-forming knights. A third charge broke them too and drove the Ayyubid army back into the hills.",
      units: { taqi: at(A(5.6, 2), "routed"), saladin: at(A(9, 3.5)), richard: at(A(4.2, 2.4)), bright: at(A(8, 6), "gone"), bcentre: at(A(8.2, 3.5), "routed"), bleft: at(A(8, 1.2), "routed") },
      arrows: [arrow("b", "attack", A(7, 2.2), A(4.8, 2.3)), arrow("a", "attack", A(4.3, 2.4), A(6, 2))],
    },
    {
      t: "1191-09-07T20:00", phase: 2, title: "Night at Arsuf",
      caption: "Richard returned to Arsuf, where the infantry had pitched camp. Saladin never again risked a pitched battle against Richard's army, which went on to occupy Jaffa.",
      units: { templars: at(A(1, -0.4)), bretons: at(A(1.6, 0)), normans: at(A(1.2, 0.6)), french: at(A(2, 0.8)), hosp: at(A(1.8, 1.4)), inf: at(A(2.4, -0.2)), richard: at(A(1.5, 0.3)), fleet: at(A(-1.5, 0.2)),
        taqi: at(A(9, 2.5), "gone"), bcentre: at(A(9.5, 4), "gone"), bleft: at(A(9.5, 1.5), "gone"), saladin: at(A(10, 3.5)) },
      arrows: [arrow("a", "move", A(4, 2.2), A(1.8, 0.6))],
    },
  ];
  return {
    note: "Positions are approximate, generalised from Charles Oman, A History of the Art of War in the Middle Ages (1924), John Gillingham, Richard the Lionheart (1978) and the Wikipedia account. The order of the column follows the chroniclers; distances are schematic.",
    scope: "tactical",
    clock: "day",
    labels: [
      { text: "Mediterranean Sea", at: L(32.25, 34.765), kind: "sea", rotate: -80 },
      { text: "Forest of Arsuf", at: L(32.24, 34.9), kind: "region" },
    ],
    units,
    events,
  };
}
