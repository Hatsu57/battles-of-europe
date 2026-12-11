// Battle of Hattin, 3–4 July 1187. Side a = Ayyubid Sultanate, side b = Crusader states.
// Positions generalised from John France, Hattin (2015) and the Wikipedia account of the battle.
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "hattin-1187",
  bbox: [35.24, 32.69, 35.6, 32.89],
  places: [
    ["Tiberias", "Tiberias", "town", "right"],
    ["Sepphoris", "Tzippori", "village", "below"],
    ["Turan", "Tur'an", "village", "below"],
    ["Kafr Kanna", "Kafr Kanna", "village", "left"],
    ["Horns of Hattin", [32.8036, 35.4447], "point", "above"],
    ["Kfar Kama", "Kfar Kama", "ref"],
    ["Golani Junction", [32.7786, 35.4028], "ref"],
  ],
  relief: { exaggerate: 2.0 },
};

export function build(P) {
  const L = (a, b) => P([a, b]);
  const units = [
    u("saladin", "a", "Saladin's centre", "cav", null, { short: "Saladin", commander: "Saladin", info: "Sultan of Egypt and Syria. He had assembled the largest army of his reign, estimated at 20,000–40,000 men including about 12,000 regular cavalry." }),
    u("taqi", "a", "Right wing", "cav", null, { short: "Taqi al-Din", commander: "Taqi al-Din (al-Muzaffar Umar)", info: "Saladin's nephew. His wing barred the way to the springs of Hattin and the lake." }),
    u("gok", "a", "Left wing", "cav", null, { short: "Gökböri", commander: "Gökböri", info: "His mounted archers harassed the Crusader rear on the march and on the morning of 4 July." }),
    u("siege", "a", "Force besieging Tiberias", "inf", null, { short: "Siege of Tiberias", info: "Took the town of Tiberias on 2 July and besieged the citadel." }),
    u("guy", "b", "King's division", "cav", null, { short: "King Guy", commander: "Guy of Lusignan", info: "King of Jerusalem. He led the centre, with the relic of the True Cross carried before the army." }),
    u("raymond", "b", "Vanguard", "cav", null, { short: "Raymond of Tripoli", commander: "Raymond III of Tripoli", info: "Count of Tripoli and lord of Tiberias through his wife. He had advised against the march; his division broke out on 4 July." }),
    u("rear", "b", "Rearguard and Military Orders", "cav", null, { short: "Templars & rearguard", commander: "Balian of Ibelin; Gerard de Ridefort", info: "The Templars and Hospitallers and Balian of Ibelin's knights, under constant attack throughout the march." }),
    u("inf", "b", "Infantry", "inf", null, { short: "Infantry", info: "About 15,000 foot soldiers, who shielded the knights and their horses from archery. Exhausted and without water, they broke on 4 July and fled up the Horns." }),
    u("eschiva", "b", "Tiberias citadel", "inf", null, { short: "Eschiva's garrison", commander: "Eschiva of Bures", info: "Raymond's wife, who held the citadel of Tiberias until 5 July." }),
  ];
  const events = [
    {
      t: "1187-07-02T12:00", phase: 0, title: "Saladin at Tiberias",
      caption: "Saladin's army waited near Kafr Sabt while a detachment stormed the town of Tiberias; Countess Eschiva held out in the citadel. The Crusader army was gathered at the springs of Sepphoris (La Saphorie). That night King Guy's council decided to march to the relief of Tiberias.",
      units: { saladin: at(P("Kfar Kama", 0, 1.5)), taqi: at(P("Kfar Kama", 3, 3.5)), gok: at(P("Kfar Kama", -3, 2)), siege: at(P("Tiberias", -0.8, -0.4)), eschiva: at(P("Tiberias", 0.4, 0.4)),
        guy: at(P("Sepphoris", 1, 0)), raymond: at(P("Sepphoris", 2.5, 0.8)), rear: at(P("Sepphoris", -0.5, -0.8)), inf: at(P("Sepphoris", 1.2, -1.2)) },
      arrows: [arrow("a", "attack", P("Kfar Kama", 4, 4), P("Tiberias", -1.5, -1))],
    },
    {
      t: "1187-07-03T08:00", phase: 1, title: "The march east",
      caption: "At dawn the army marched east, Raymond in the van, the king in the centre and the Military Orders in the rear. Ayyubid horse archers attacked it all the way. It passed the springs of Turan without stopping long enough to water the whole army.",
      units: { raymond: at(P("Turan", 3, 0.5)), guy: at(P("Turan", 1, 0)), rear: at(P("Turan", -1.5, -0.5)), inf: at(P("Turan", 1, -0.8)), gok: at(P("Turan", 0, -3.5)), saladin: at(P("Golani Junction", 2.5, -2.5)), taqi: at(P("Horns of Hattin", 1.5, -1)) },
      arrows: [arrow("b", "move", P("Sepphoris", 2, 0), P("Turan", 2.5, 0.3)), arrow("a", "attack", P("Turan", 0, -3), P("Turan", -1, -1))],
    },
    {
      t: "1187-07-03T13:00", phase: 1, title: "Turn towards Hattin",
      caption: "About midday Raymond and the king turned left towards the springs of Kafr Hattin, some six miles away. Saladin's wings closed in: Taqi al-Din barred the way ahead while the rest of the army pressed on the flanks and rear.",
      units: { raymond: at(P("Golani Junction", 1.8, 0.8)), guy: at(P("Golani Junction", 0.3, 0.2)), rear: at(P("Golani Junction", -1.8, -0.3)), inf: at(P("Golani Junction", 0.5, -0.6)), gok: at(P("Golani Junction", -2.5, -2.5)), saladin: at(P("Golani Junction", 2.5, -2.2)), taqi: at(P("Horns of Hattin", 0.8, 0.3)) },
      arrows: [arrow("b", "move", P("Turan", 3, 0.5), P("Golani Junction", 1.5, 0.6)), arrow("a", "attack", P("Golani Junction", -2.5, -2.3), P("Golani Junction", -1.8, -0.8))],
    },
    {
      t: "1187-07-03T21:00", phase: 1, title: "A night without water",
      caption: "Cut off from water, the army camped on the dry plateau near Maskana. The Ayyubids surrounded it through the night and set fire to the dry brush around the camp.",
      units: { raymond: at(P("Golani Junction", 2, 0.5)), guy: at(P("Golani Junction", 0.8, 0)), rear: at(P("Golani Junction", -0.6, -0.2)), inf: at(P("Golani Junction", 0.8, -0.7)), gok: at(P("Golani Junction", -1.5, -2)), saladin: at(P("Golani Junction", 3, -1.8)), taqi: at(P("Horns of Hattin", -0.4, 0.6)) },
    },
    {
      t: "1187-07-04T08:00", phase: 2, title: "Smoke and arrows",
      caption: "In the morning smoke from the fires blew over the exhausted, thirsty army. Gökböri's mounted archers shot into it, and Ayyubid troops attacked. The Crusaders tried to push on towards the springs of Hattin.",
      units: { raymond: at(P("Horns of Hattin", -1.2, -0.6)), guy: at(P("Horns of Hattin", -2.4, -0.9)), rear: at(P("Golani Junction", 1, -0.1)), inf: at(P("Horns of Hattin", -2.2, -1.5)), gok: at(P("Golani Junction", 0, -1.8)), saladin: at(P("Horns of Hattin", 0.5, -2.2)), taqi: at(P("Horns of Hattin", 0.6, 0.6)) },
      arrows: [arrow("a", "attack", P("Golani Junction", 0, -1.6), P("Golani Junction", 0.8, -0.5)), arrow("b", "move", P("Golani Junction", 2, 0.4), P("Horns of Hattin", -1.4, -0.6))],
    },
    {
      t: "1187-07-04T12:00", phase: 2, title: "Raymond breaks out",
      caption: "Raymond's division charged the Ayyubids in front of it. The second charge broke through towards the Sea of Galilee, and Raymond rode away with his knights; he later reached Tyre. The army he left behind was now completely surrounded.",
      units: { raymond: at(P("Tiberias", -3, 3.5), "routed"), taqi: at(P("Horns of Hattin", 3.4, 1.36)), guy: at(P("Horns of Hattin", -2.04, -0.85)), inf: at(P("Horns of Hattin", -1.02, -0.51)), rear: at(P("Horns of Hattin", -3.74, -1.36)), gok: at(P("Horns of Hattin", -5.1, -3.4)), saladin: at(P("Horns of Hattin", 1.02, -2.72)) },
      arrows: [arrow("b", "attack", P("Horns of Hattin", -1.7, -0.68), P("Horns of Hattin", 2.55, 1.36), P("Tiberias", -3, 3.3))],
    },
    {
      t: "1187-07-04T16:00", phase: 2, title: "The Horns of Hattin",
      caption: "The infantry fled up the twin hill of the Horns of Hattin and would not come down. The knights around the king made repeated charges against Saladin's troops, but when the royal tent fell the battle was over. King Guy, Raynald of Châtillon and many lords were captured, and the True Cross was taken. Saladin executed Raynald himself.",
      units: { inf: at(P("Horns of Hattin", 0.51, 0.68), "routed"), guy: at(P("Horns of Hattin", -0.51, -0.34), "surrendered"), rear: at(P("Horns of Hattin", -1.53, -0.68), "surrendered"), saladin: at(P("Horns of Hattin", 0.34, -2.04)), gok: at(P("Horns of Hattin", -3.06, -1.36)), taqi: at(P("Horns of Hattin", 2.38, 1.36)) },
      arrows: [arrow("a", "attack", P("Horns of Hattin", -3.06, -1.36), P("Horns of Hattin", -1.7, -0.68)), arrow("a", "attack", P("Horns of Hattin", 0.34, -1.87), P("Horns of Hattin", -0.17, -0.68))],
    },
    {
      t: "1187-07-05T12:00", phase: 2, title: "Tiberias surrenders",
      caption: "On 5 July Saladin marched to Tiberias, and Eschiva surrendered the citadel. With the kingdom's field army gone, Acre and most of the coastal towns fell within weeks. Jerusalem surrendered on 2 October.",
      units: { eschiva: at(P("Tiberias", 0.4, 0.4), "surrendered"), saladin: at(P("Tiberias", -1, -0.8)), guy: at(P("Horns of Hattin", -0.3, -0.2), "gone"), rear: at(P("Horns of Hattin", -0.9, -0.4), "gone"), inf: at(P("Horns of Hattin", 0.3, 0.4), "gone"), siege: at(P("Tiberias", -0.8, -0.4), "gone"), raymond: at(P("Tiberias", -3, 3.5), "gone") },
      arrows: [arrow("a", "move", P("Horns of Hattin", 0.5, -0.5), P("Tiberias", -1.2, -0.8))],
    },
  ];
  events[5].view = { center: P("Horns of Hattin", -0.5, 0), zoom: 2.4 };
  events[6].view = { center: P("Horns of Hattin", -0.4, 0), zoom: 3 };
  return {
    note: "Positions are approximate, generalised from John France, Hattin (2015) and R. C. Smail, Crusading Warfare (1956). The route of the march and the camp site near Maskana are reconstructions. Modern place names are used where the medieval villages no longer exist.",
    scope: "tactical",
    clock: "day",
    labels: [
      { text: "Sea of Galilee", at: L(32.8, 35.575), kind: "sea", rotate: -80 },
      { text: "GALILEE", at: L(32.86, 35.33), kind: "region" },
      { text: "Wadi Hamam", at: L(32.835, 35.48), kind: "river", rotate: 30 },
    ],
    units,
    events,
  };
}
