// Battle of Caporetto (Twelfth Battle of the Isonzo), 24 October – 19 November 1917.
// Side a = Central Powers, side b = Kingdom of Italy. Positions generalised from
// Mark Thompson, The White War (2008) and the maps of the Italian and Austrian official histories
// as reproduced in John R. Schindler, Isonzo (2001).
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "caporetto-1917",
  bbox: [11.5, 45.3, 14.0, 46.6],
  places: [
    ["Caporetto", [46.2475, 13.5797], "village", "right"],
    ["Plezzo", [46.3378, 13.5522], "village", "right"],
    ["Tolmino", [46.1833, 13.7322], "village", "right"],
    ["Gorizia", "Gorizia", "town", "below"],
    ["Trieste", "Trieste", "city", "below"],
    ["Monfalcone", "Monfalcone", "town", "below"],
    ["Cividale", "Cividale del Friuli", "town", "left"],
    ["Udine", "Udine", "city", "below"],
    ["Gemona", "Gemona del Friuli", "town", "left"],
    ["Codroipo", "Codroipo", "town", "below"],
    ["Latisana", "Latisana", "town", "below"],
    ["Pordenone", "Pordenone", "town", "below"],
    ["Longarone", "Longarone", "village", "left"],
    ["Belluno", "Belluno", "town", "left"],
    ["Vittorio Veneto", "Vittorio Veneto", "town", "left"],
    ["Treviso", [45.6669, 12.243], "town", "below"],
    ["Venice", "Venezia", "city", "below"],
    ["Bassano", "Bassano del Grappa", "town", "left"],
    ["Monte Grappa", [45.8698, 11.8028], "point", "above"],
    ["Monte Matajur", [46.2117, 13.5303], "point", "left"],
    ["Asiago", "Asiago", "village", "left"],
  ],
  relief: { exaggerate: 1.6 },
};

export function build(P) {
  const F = (...pts) => pts.map(([a, b]) => P([a, b]));
  const L = (a, b) => P([a, b]);

  const units = [
    u("a14", "a", "German 14th Army", "inf", "army", { short: "14th Army", commander: "Otto von Below (chief of staff: Konrad Krafft von Dellmensingen)", info: "A mixed German and Austro-Hungarian army formed for the offensive, with German divisions trained in infiltration tactics." }),
    u("krauss", "a", "Group Krauss (I Austro-Hungarian Corps)", "mtn", "corps", { short: "Gr. Krauss", commander: "Alfred Krauss", info: "Attacked from Plezzo (Bovec) after a gas bombardment and pushed down the valley towards the Friulian plain." }),
    u("d12", "a", "12th (Silesian) Division", "inf", "div", { short: "12th Div", commander: "Arnold Lequis", info: "Advanced straight up the floor of the Isonzo valley from Tolmino and reached Caporetto on the first afternoon." }),
    u("wgb", "a", "Württemberg Mountain Battalion", "mtn", "bn", { short: "Württemberg Bn", commander: "Maj. Theodor Sprösser", info: "Part of the Alpine Corps. One of its detachments, led by Oberleutnant Erwin Rommel, climbed the Kolovrat ridge and took Monte Matajur, capturing thousands of Italians. It later took Longarone." }),
    u("stein", "a", "Group Stein", "inf", "corps", { short: "Gr. Stein", commander: "Hermann von Stein", info: "Attacked from the Tolmino bridgehead with the Alpine Corps and German divisions." }),
    u("berrer", "a", "Group Berrer", "inf", "corps", { short: "Gr. Berrer", commander: "Albert von Berrer", info: "Advanced on Cividale and Udine. Berrer was killed near Udine on 28 October." }),
    u("isonzo", "a", "Austro-Hungarian Isonzo armies", "inf", "army", { short: "Isonzo armies", commander: "Svetozar Boroević", info: "The 1st and 2nd Isonzo Armies attacked on the southern part of the front and followed the Italian Third Army's retreat." }),
    u("cs", "b", "Comando Supremo", "hq", null, { short: "Cadorna", commander: "Luigi Cadorna, then Armando Diaz (from 9 November)", info: "Italian general headquarters at Udine until the retreat. Cadorna, who blamed his troops for the defeat, was replaced by Diaz." }),
    u("it2", "b", "Italian Second Army", "inf", "army", { short: "2nd Army", commander: "Luigi Capello", info: "Holding the upper and middle Isonzo, it had been deployed for attack rather than defence. It disintegrated in the retreat." }),
    u("it4c", "b", "Italian IV Corps", "inf", "corps", { short: "IV Corps", commander: "Alberto Cavaciocchi", info: "Held the sector from Plezzo to Tolmino, where the main blow fell." }),
    u("it27c", "b", "Italian XXVII Corps", "inf", "corps", { short: "XXVII Corps", commander: "Pietro Badoglio", info: "Held the sector opposite Tolmino. Its artillery, waiting for orders, did little on the morning of the attack." }),
    u("it3", "b", "Italian Third Army", "inf", "army", { short: "3rd Army", commander: "Prince Emanuele Filiberto, Duke of Aosta", info: "Held the Carso near the sea and withdrew in good order to the Tagliamento and the Piave." }),
    u("it4", "b", "Italian Fourth Army", "inf", "army", { short: "4th Army", commander: "Mario Nicolis di Robilant", info: "Withdrew from the Cadore mountains to Monte Grappa, which became a key bastion of the new line." }),
    u("allies", "b", "French and British divisions", "inf", null, { short: "Allied divisions", info: "Sent from the Western Front after the defeat. They took over sectors of the line from late November and early December." }),
  ];

  const south0 = [[46.08, 13.7], [46.0, 13.66], [45.94, 13.65], [45.87, 13.6], [45.79, 13.63], [45.76, 13.6]];
  const f0 = F([46.58, 12.7], [46.52, 13.2], [46.45, 13.4], [46.36, 13.53], [46.33, 13.57], [46.27, 13.65], [46.2, 13.7], [46.15, 13.71], ...south0);
  const f1 = F([46.58, 12.7], [46.52, 13.2], [46.45, 13.4], [46.34, 13.5], [46.31, 13.53], [46.26, 13.56], [46.22, 13.6], [46.17, 13.62], [46.12, 13.66], ...south0);
  const f2 = F([46.58, 12.7], [46.52, 13.2], [46.44, 13.38], [46.33, 13.47], [46.29, 13.49], [46.24, 13.52], [46.19, 13.56], [46.13, 13.6], [46.06, 13.64], ...south0.slice(1));
  const f3 = F([46.56, 12.7], [46.48, 13.12], [46.39, 13.28], [46.3, 13.36], [46.24, 13.4], [46.17, 13.42], [46.1, 13.45], [46.02, 13.54], [45.94, 13.6], [45.86, 13.57], [45.78, 13.56], [45.74, 13.53]);
  const f4 = F([46.56, 12.7], [46.45, 12.98], [46.32, 13.08], [46.2, 13.12], [46.08, 13.18], [45.97, 13.26], [45.86, 13.3], [45.76, 13.34], [45.7, 13.3]);
  const f5 = F([46.56, 12.6], [46.42, 12.88], [46.3, 12.97], [46.2, 12.98], [46.08, 12.98], [45.96, 12.99], [45.83, 13.0], [45.74, 13.03], [45.65, 13.08]);
  const f6 = F([46.5, 12.4], [46.38, 12.7], [46.26, 12.84], [46.16, 12.88], [46.03, 12.92], [45.85, 12.97], [45.74, 13.01], [45.65, 13.08]);
  const f7 = F([45.95, 11.5], [45.88, 11.6], [45.86, 11.73], [45.88, 11.86], [45.91, 11.95], [45.86, 12.1], [45.83, 12.21], [45.76, 12.32], [45.71, 12.47], [45.63, 12.6], [45.54, 12.73]);
  const f8 = F([45.95, 11.5], [45.88, 11.6], [45.86, 11.72], [45.87, 11.84], [45.9, 11.93], [45.86, 12.1], [45.83, 12.21], [45.76, 12.32], [45.7, 12.46], [45.62, 12.6], [45.54, 12.73]);

  const events = [
    {
      t: "1917-10-23T12:00",
      title: "The Isonzo front",
      caption: "After eleven battles on the Isonzo, the Italians had pushed onto the Bainsizza plateau and the Carso. Austria-Hungary, near exhaustion, asked for German help. German and Austro-Hungarian divisions gathered in secret in the mountains around Plezzo and Tolmino, where the Italian line was weakest.",
      units: {
        a14: at(L(46.24, 13.85)), krauss: at(L(46.35, 13.6)), stein: at(L(46.2, 13.77)), d12: at(L(46.17, 13.75)), wgb: at(L(46.21, 13.76)), berrer: at(L(46.13, 13.78)), isonzo: at(L(45.88, 13.75)),
        cs: at(P("Udine", 0, 1.5)), it2: at(L(46.08, 13.5)), it4c: at(L(46.29, 13.57)), it27c: at(L(46.15, 13.66)), it3: at(L(45.85, 13.5)), it4: at(L(46.5, 12.4)),
      },
      fronts: { main: f0 },
    },
    {
      t: "1917-10-24T08:00",
      phase: 0,
      title: "Gas and infiltration",
      caption: "At 2 a.m. German gas projectors fired on the Italian positions near Plezzo; the gas killed many defenders whose masks gave little protection. After a short bombardment the infantry attacked at 8 a.m. in fog and rain, pushing along the valley floors and bypassing strongpoints on the heights.",
      units: { krauss: at(L(46.33, 13.55)), d12: at(L(46.19, 13.7)), wgb: at(L(46.215, 13.68)), stein: at(L(46.15, 13.79)) },
      fronts: { main: f1 },
      arrows: [
        arrow("a", "attack", L(46.35, 13.6), L(46.33, 13.52), L(46.3, 13.47)),
        arrow("a", "attack", L(46.18, 13.73), L(46.21, 13.66), L(46.24, 13.6)),
        arrow("a", "attack", L(46.17, 13.74), L(46.16, 13.66)),
        arrow("a", "attack", L(46.12, 13.75), L(46.1, 13.67)),
      ],
    },
    {
      t: "1917-10-24T18:00",
      phase: 0,
      title: "Caporetto falls",
      caption: "By the afternoon the 12th Division had marched up the Isonzo valley and taken Caporetto, behind the Italian front. Italian artillery, waiting for orders that never came, had barely fired. The IV Corps was broken.",
      units: { d12: at(P("Caporetto", 1, -1)), krauss: at(L(46.31, 13.5)), wgb: at(L(46.2, 13.62)), it4c: at(L(46.27, 13.48), "routed"), it27c: at(L(46.12, 13.58)) },
      fronts: { main: f2 },
      arrows: [arrow("a", "attack", L(46.19, 13.72), L(46.22, 13.64), P("Caporetto", 1, -1))],
    },
    {
      t: "1917-10-26T12:00",
      phase: 0,
      title: "Monte Matajur",
      caption: "Rommel's detachment of the Württemberg Mountain Battalion worked along the Kolovrat ridge behind the Italian positions and took the summit of Monte Matajur, capturing thousands of prisoners. The Italian Second Army began to dissolve.",
      units: { wgb: at(P("Monte Matajur", 0.5, 0.3)), d12: at(L(46.24, 13.42)), krauss: at(L(46.3, 13.38)), stein: at(L(46.2, 13.5)), berrer: at(L(46.12, 13.5)), it2: at(L(46.07, 13.35), "routed"), it27c: at(L(46.05, 13.45), "routed"), it4c: at(L(46.25, 13.3), "gone") },
      fronts: { main: f3 },
      arrows: [arrow("a", "attack", L(46.2, 13.6), L(46.21, 13.56), P("Monte Matajur", 0.4, 0.2)), arrow("a", "attack", L(46.14, 13.55), P("Cividale", 2, 1))],
    },
    {
      t: "1917-10-28T12:00",
      phase: 1,
      title: "Udine falls",
      caption: "On the night of 27 October Cadorna ordered a general retreat to the Tagliamento. Roads filled with soldiers, refugees and carts. German troops entered Udine, the former Italian headquarters, on 28 October; General von Berrer was killed nearby.",
      units: {
        berrer: at(P("Udine", 2, 0)), d12: at(P("Gemona", 4, -2)), krauss: at(L(46.33, 13.1)), stein: at(L(46.15, 13.25)), wgb: at(L(46.12, 13.3)), a14: at(L(46.15, 13.45)), isonzo: at(L(45.85, 13.45)),
        cs: at(P("Treviso", 0, 4)), it2: at(L(46.05, 13.05), "routed"), it27c: at(L(46.0, 13.1), "gone"), it3: at(L(45.82, 13.2)),
      },
      fronts: { main: f4 },
      arrows: [
        arrow("a", "attack", P("Cividale", 0, 0), P("Udine", 2, 0)),
        arrow("b", "retreat", L(46.05, 13.2), L(46.0, 13.05)),
        arrow("b", "retreat", L(45.85, 13.45), L(45.8, 13.1)),
      ],
    },
    {
      t: "1917-10-31T12:00",
      phase: 1,
      title: "Behind the Tagliamento",
      caption: "The Italians crossed the swollen Tagliamento and blew the bridges. The Third Army, retreating from the Carso, got across largely intact, but many men of the Second Army were cut off on the wrong bank. The number of prisoners taken in the offensive ran into the hundreds of thousands.",
      units: { it2: at(L(45.98, 12.85), "routed"), it3: at(L(45.8, 12.9)), krauss: at(L(46.28, 13.02)), d12: at(L(46.15, 13.02)), stein: at(L(46.02, 13.05)), berrer: at(L(45.95, 13.07)), isonzo: at(L(45.8, 13.12)) },
      fronts: { main: f5 },
      arrows: [arrow("b", "retreat", L(45.95, 13.1), L(45.95, 12.92)), arrow("b", "retreat", L(45.78, 13.12), L(45.8, 12.95))],
    },
    {
      t: "1917-11-04T12:00",
      phase: 1,
      title: "Crossing at Cornino",
      caption: "Austro-Hungarian troops crossed the Tagliamento near Cornino on the night of 2–3 November, turning the new line. On 4 November Cadorna ordered the retreat to continue to the Piave.",
      units: { krauss: at(L(46.22, 12.88)), d12: at(L(46.12, 12.9)), wgb: at(L(46.25, 12.75)), it2: at(L(45.95, 12.6), "routed"), it3: at(L(45.75, 12.75)), it4: at(L(46.35, 12.25)) },
      fronts: { main: f6 },
      arrows: [arrow("a", "attack", L(46.23, 13.0), L(46.22, 12.88), L(46.2, 12.75)), arrow("b", "retreat", L(45.95, 12.8), L(45.85, 12.4)), arrow("b", "retreat", L(46.4, 12.35), L(46.1, 12.0), L(45.92, 11.85))],
    },
    {
      t: "1917-11-10T12:00",
      phase: 2,
      title: "The Piave line",
      caption: "By 9–10 November the Italians stood on the Piave and Monte Grappa, with a much shorter front. Diaz replaced Cadorna on 9 November. At Longarone, Rommel's detachment cut off and captured a large Italian force retreating from the Cadore.",
      units: {
        cs: at(P("Treviso", 0, 4)), it3: at(L(45.68, 12.42)), it4: at(P("Monte Grappa", 0, -2)), it2: at(L(45.65, 12.1), "gone"),
        wgb: at(P("Longarone", 1.5, 0)), krauss: at(L(46.02, 11.95)), d12: at(L(45.9, 12.25)), stein: at(L(45.88, 12.22), "gone"), berrer: at(L(45.82, 12.4)), isonzo: at(L(45.75, 12.55)), a14: at(L(46.0, 12.3)),
      },
      fronts: { main: f7 },
      arrows: [arrow("a", "attack", L(46.1, 12.6), L(46.0, 12.3), L(45.95, 12.15))],
    },
    {
      t: "1917-11-19T12:00",
      phase: 2,
      title: "The line holds",
      caption: "Repeated attacks on Monte Grappa and across the Piave were held. French and British divisions arrived behind the line, and the Central Powers, short of supplies at the end of long roads, halted. The front stayed on the Piave and Grappa until the Italian victory at Vittorio Veneto a year later.",
      units: { allies: at(L(45.62, 11.95)), it4: at(P("Monte Grappa", 0, -2.5)), krauss: at(L(45.95, 11.85)), wgb: at(P("Longarone", 0, -4), "gone"), it3: at(L(45.66, 12.42)), d12: at(L(45.88, 12.2)) },
      fronts: { main: f8 },
      arrows: [arrow("a", "attack", L(45.97, 11.85), P("Monte Grappa", 0, 1)), arrow("a", "attack", L(45.78, 12.42), L(45.73, 12.46))],
    },
  ];

  // Story camera: centre and zoom for close-up events.
  const VIEWS = {1: [[46.22, 13.55], 2.6], 2: [[46.22, 13.52], 2.6], 3: [[46.18, 13.45], 2.2], 4: [[46.05, 13.3], 1.5]};
  for (const [i, [c, zoom]] of Object.entries(VIEWS)) events[i].view = { center: P(c), zoom };

  return {
    note: "Positions are approximate, generalised from Mark Thompson, The White War (2008) and the campaign maps in John R. Schindler, Isonzo: The Forgotten Sacrifice of the Great War (2001). The front line is simplified, especially during the retreat, when there was often no continuous front at all.",
    scope: "operational",
    clock: "day",
    labels: [
      { text: "Isonzo", at: L(46.06, 13.6), kind: "river", rotate: -70 },
      { text: "Tagliamento", at: L(45.95, 12.92), kind: "river", rotate: -80 },
      { text: "Piave", at: L(45.78, 12.28), kind: "river", rotate: 50 },
      { text: "ADRIATIC SEA", at: L(45.45, 13.0), kind: "sea" },
      { text: "JULIAN ALPS", at: L(46.42, 13.75), kind: "region" },
      { text: "Carso", at: L(45.82, 13.68), kind: "ridge" },
      { text: "FRIULI", at: L(46.0, 12.75), kind: "region" },
    ],
    units,
    events,
  };
}
