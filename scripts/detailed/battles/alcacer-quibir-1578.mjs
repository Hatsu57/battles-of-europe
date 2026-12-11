// Battle of Alcácer Quibir (Battle of the Three Kings, Wadi al-Makhazin), 4 August 1578.
// Side a = Saadi Morocco, side b = Portugal and its allies. The sequence follows Jamil M. Abun-Nasr,
// A History of the Maghrib in the Islamic Period (1987) and the Wikipedia account. The site is known
// only approximately and the sources give little detail of the Portuguese order of battle, so the
// positions are schematic.
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "alcacer-quibir-1578",
  bbox: [-6.1, 34.98, -5.84, 35.15],
  places: [
    ["Ksar el-Kebir", "Ksar El Kebir", "town", "right"],
  ],
  relief: { exaggerate: 3 },
};

export function build(P) {
  const L = (a, b) => P([a, b]);
  const units = [
    u("malik", "a", "Sultan Abd al-Malik", "hq", null, { short: "Abd al-Malik", commander: "Sultan Abd al-Malik I", info: "Gravely ill, he directed the battle from a litter and died during it. His brother Ahmad al-Mansur succeeded him." }),
    u("andalusi", "a", "Centre", "inf", null, { short: "Centre (Andalusis)", info: "The centre included Andalusi Moors, descendants of Muslims expelled from Spain." }),
    u("lwing", "a", "Left wing cavalry", "cav", null, { short: "Left wing (Zarqun)", commander: "Mohamed Zarqun" }),
    u("rwing", "a", "Right wing cavalry", "cav", null, { short: "Right wing cavalry", info: "The Moroccan army had about 12,000 cavalry, placed on both wings of a crescent-shaped line." }),
    u("sebastian", "b", "King Sebastian and the Portuguese cavalry", "cav", null, { short: "Sebastian", commander: "King Sebastian I of Portugal", info: "He disappeared leading a last charge; his body was never found." }),
    u("stukley", "b", "Centre: infantry and mercenaries", "inf", null, { short: "Centre (Stukley)", commander: "Thomas Stukley", info: "The army included about 3,000 German and Flemish mercenaries, 2,000 Castilian volunteers and 600 Italians. Stukley, commanding the centre, was killed early by a cannonball." }),
    u("pwings", "b", "Portuguese infantry", "inf", null, { short: "Portuguese foot" }),
    u("abu", "b", "Abu Abdallah's Moroccans", "cav", null, { short: "Abu Abdallah", commander: "Abu Abdallah Mohammed II", info: "The deposed sultan, with about 6,000 Moroccan followers. He drowned trying to escape across the river." }),
  ];

  const events = [
    {
      t: "1578-08-03T12:00", phase: 0, title: "The march inland",
      caption: "After landing at Arzila, where Abu Abdallah joined him, Sebastian marched inland instead of following the coast to Larache. Near Ksar el-Kebir his army met Abd al-Malik's, much larger, and the two camped on opposite sides of the river.",
      units: { sebastian: at(L(35.11, -6.0)), stukley: at(L(35.115, -5.99)), pwings: at(L(35.12, -6.005)), abu: at(L(35.105, -6.015)),
        malik: at(L(35.025, -5.92)), andalusi: at(L(35.035, -5.93)), lwing: at(L(35.03, -5.95)), rwing: at(L(35.04, -5.905)) },
      arrows: [arrow("b", "move", L(35.15, -6.05), L(35.12, -6.0))],
    },
    {
      t: "1578-08-04T08:00", phase: 1, title: "Battle array",
      caption: "On the morning of 4 August both armies drew up. The Moroccans advanced on a broad front in a crescent, cavalry on both wings, threatening to surround the smaller Portuguese army.",
      units: { sebastian: at(L(35.079, -5.983)), stukley: at(L(35.073, -5.97)), pwings: at(L(35.083, -5.963)), abu: at(L(35.089, -5.992)),
        malik: at(L(35.055, -5.94)), andalusi: at(L(35.062, -5.955)), lwing: at(L(35.058, -5.99)), rwing: at(L(35.075, -5.935)) },
      arrows: [arrow("a", "move", L(35.045, -5.98), L(35.058, -5.99)), arrow("a", "move", L(35.055, -5.92), L(35.075, -5.935))],
    },
    {
      t: "1578-08-04T09:00", phase: 1, title: "Volleys and cannon",
      caption: "The fighting opened with artillery fire and volleys of musketry from both sides. Thomas Stukley, commanding the Portuguese centre, was killed early on by a cannonball.",
      arrows: [arrow("a", "attack", L(35.062, -5.955), L(35.072, -5.967)), arrow("b", "attack", L(35.075, -5.97), L(35.065, -5.958))],
    },
    {
      t: "1578-08-04T10:00", phase: 1, title: "Encircled",
      caption: "The Moroccan cavalry swept round both flanks and enveloped the Portuguese army, and the battle became a general melee.",
      units: { lwing: at(L(35.09, -6.0)), rwing: at(L(35.095, -5.955)), andalusi: at(L(35.068, -5.962)) },
      arrows: [arrow("a", "attack", L(35.058, -5.99), L(35.08, -6.005), L(35.092, -5.99)), arrow("a", "attack", L(35.075, -5.935), L(35.095, -5.945), L(35.093, -5.965))],
    },
    {
      t: "1578-08-04T11:30", phase: 2, title: "The army breaks",
      caption: "The Portuguese flanks gave way and then the centre was overcome. Sebastian led a last charge, was cut off and disappeared. Most of his army was killed or captured; about 15,000 prisoners were taken, by one count.",
      units: { sebastian: at(L(35.072, -5.955), "gone"), stukley: at(L(35.075, -5.97), "surrendered"), pwings: at(L(35.083, -5.965), "surrendered") },
      arrows: [arrow("b", "attack", L(35.08, -5.975), L(35.07, -5.955))],
    },
    {
      t: "1578-08-04T12:30", phase: 2, title: "Three kings dead",
      caption: "Abu Abdallah drowned trying to escape across the river. Abd al-Malik, gravely ill, had died during the battle, and his brother Ahmad al-Mansur became sultan. The battle had lasted about four hours.",
      units: { abu: at(L(35.095, -6.03), "gone"), malik: at(L(35.055, -5.94), "gone") },
      arrows: [arrow("b", "retreat", L(35.089, -5.992), L(35.095, -6.03))],
    },
  ];
  return {
    note: "Positions are schematic. The site is known only approximately, and the sources give little detail of the Portuguese order of battle. The sequence follows Jamil M. Abun-Nasr, A History of the Maghrib in the Islamic Period (1987) and the Wikipedia account.",
    scope: "tactical",
    clock: "day",
    labels: [],
    units,
    events,
  };
}
