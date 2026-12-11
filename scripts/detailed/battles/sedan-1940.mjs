// Battle of Sedan and the Ardennes breakthrough, 10–15 May 1940.
// Side a = Nazi Germany, side b = France. Positions generalised from the maps in
// Karl-Heinz Frieser, The Blitzkrieg Legend (2005) and Alistair Horne, To Lose a Battle (1969).
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "sedan-1940",
  bbox: [3.7, 49.35, 6.4, 50.6],
  places: [
    ["Sedan", "Sedan, Ardennes", "town", "below"],
    ["Donchery", "Donchery", "village", "left"],
    ["Bulson", "Bulson", "village", "right"],
    ["Stonne", "Stonne", "village", "below"],
    ["Charleville-Mézières", "Charleville-Mézières", "town", "left"],
    ["Monthermé", "Monthermé", "village", "left"],
    ["Givet", "Givet", "village", "left"],
    ["Dinant", "Dinant, Belgium", "town", "left"],
    ["Philippeville", "Philippeville, Belgium", "village", "left"],
    ["Bouillon", "Bouillon, Belgium", "village", "above"],
    ["Neufchâteau", "Neufchâteau, Luxembourg, Belgium", "town", "above"],
    ["Bastogne", "Bastogne", "town", "above"],
    ["Martelange", "Martelange", "village", "right"],
    ["Arlon", "Arlon", "town", "right"],
    ["Luxembourg", "Ville de Luxembourg", "capital", "right"],
    ["Marche", "Marche-en-Famenne", "town", "above"],
    ["Rethel", "Rethel", "town", "below"],
    ["Montmédy", "Montmédy", "village", "below"],
    ["Carignan", "Carignan, Ardennes", "village", "below"],
    ["Le Chesne", "Le Chesne, Ardennes", "village", "below"],
    ["Bodange", "Bodange, Fauvillers", "ref"],
    ["Omicourt", "Omicourt", "ref"],
  ],
  relief: { exaggerate: 2.4 },
};

export function build(P) {
  const F = (...pts) => pts.map(([a, b]) => P([a, b]));
  const L = (a, b) => P([a, b]);

  const units = [
    u("kleist", "a", "Panzer Group Kleist", "hq", null, { short: "Pz Group Kleist", commander: "Ewald von Kleist", info: "The armoured spearhead of Army Group A: three panzer corps sent through the Ardennes, which the French thought unsuitable for large tank forces." }),
    u("g19", "a", "XIX Panzer Corps", "armor", "corps", { short: "XIX Pz Corps", commander: "Heinz Guderian", info: "Three panzer divisions and the Grossdeutschland regiment, aimed at Sedan." }),
    u("pz1", "a", "1st Panzer Division", "armor", "div", { short: "1st Pz", commander: "Friedrich Kirchner", trail: true, info: "Crossed the Meuse west of Sedan on 13 May. Its 1st Rifle Regiment, under Hermann Balck, pushed on through the night to the heights beyond." }),
    u("pz2", "a", "2nd Panzer Division", "armor", "div", { short: "2nd Pz", commander: "Rudolf Veiel", info: "Crossed at Donchery, where flanking fire held it up until late on 13 May." }),
    u("pz10", "a", "10th Panzer Division", "armor", "div", { short: "10th Pz", commander: "Ferdinand Schaal", info: "Crossed at Wadelincourt south of Sedan; an assault pioneer section under Feldwebel Walter Rubarth broke into the French bunkers. It later covered the southern flank at Stonne." }),
    u("gd", "a", "Infantry Regiment Grossdeutschland", "mech", "regt", { short: "GD Regt", info: "Crossed with the 1st Panzer Division at Sedan, then fought the long battle for Stonne." }),
    u("g41", "a", "XLI Panzer Corps", "armor", "corps", { short: "XLI Pz Corps", commander: "Georg-Hans Reinhardt", info: "Stuck behind Guderian on the Ardennes roads, it reached the Meuse at Monthermé, where French fortress troops held it until 15 May." }),
    u("pz7", "a", "7th Panzer Division", "armor", "div", { short: "7th Pz", commander: "Erwin Rommel", trail: true, info: "Part of Hoth's XV Panzer Corps, further north. Its motorcyclists crossed the Meuse on a weir at Houx near Dinant on the night of 12–13 May." }),
    u("lw", "a", "Luftwaffe bombers and Stukas", "air", null, { short: "Luftwaffe", info: "On 13 May German aircraft attacked the French positions at Sedan for hours on end. Physical damage was limited, but the effect on the defenders' morale was severe." }),
    u("fr55", "b", "French 55th Infantry Division", "inf", "div", { short: "55th Div", commander: "Gen. Pierre Lafontaine", info: "A reserve division of older men, holding the Meuse at Sedan with a thin line of bunkers, some unfinished." }),
    u("fr10c", "b", "French X Corps", "inf", "corps", { short: "X Corps", commander: "Gen. Pierre-Paul-Jacques Grandsard", info: "Part of Huntziger's Second Army. Its counter-attack with infantry and tanks on 14 May started late and was beaten back." }),
    u("cav", "b", "French 5th Light Cavalry Division", "cav", "div", { short: "5th DLC", commander: "Gen. Chanoine", info: "Mixed horse and motorised cavalry sent forward into the Ardennes to delay the Germans. It fell back behind the Semois and the Meuse." }),
    u("fr102", "b", "French 102nd Fortress Division", "inf", "div", { short: "102nd Fortress Div", info: "Held the Meuse at Monthermé, part of Corap's Ninth Army, until 15 May." }),
    u("fr3dcr", "b", "French 3rd Armoured Division (3e DCR)", "armor", "div", { short: "3rd DCR", commander: "Gen. Antoine Brocard", info: "Ordered to counter-attack the Sedan bridgehead on 14 May. Slowed by refuelling and changes of orders, its tanks were dispersed in a defensive screen and fought at Stonne." }),
    u("fr3dim", "b", "French 3rd Motorised Infantry Division", "mech", "div", { short: "3rd DIM", info: "Fought for the village of Stonne, which changed hands many times between 15 and 17 May." }),
  ];

  const tailS = [[49.62, 5.25], [49.55, 5.5], [49.52, 5.8]];
  const f0 = F([50.6, 6.2], [50.3, 6.15], [50.1, 6.13], [49.95, 6.18], [49.82, 6.3], [49.7, 6.38]);
  const f1 = F([50.6, 6.0], [50.45, 5.95], [50.28, 5.68], [50.05, 5.62], [49.85, 5.7], [49.7, 5.85], [49.55, 5.98]);
  const f2 = F([50.6, 5.6], [50.45, 5.45], [50.25, 5.28], [50.05, 5.3], [49.85, 5.2], [49.78, 5.07], [49.7, 5.3], [49.6, 5.55], [49.52, 5.8]);
  const f3 = F([50.6, 5.0], [50.45, 4.95], [50.27, 4.93], [50.14, 4.84], [49.95, 4.76], [49.87, 4.74], [49.78, 4.85], [49.715, 4.95], [49.68, 5.05], ...tailS);
  const f5 = F([50.6, 5.0], [50.45, 4.95], [50.28, 4.9], [50.26, 4.88], [50.14, 4.84], [49.95, 4.76], [49.87, 4.74], [49.75, 4.82], [49.71, 4.82], [49.66, 4.86], [49.635, 4.93], [49.645, 5.0], [49.68, 5.06], ...tailS);
  const f6 = F([50.6, 5.0], [50.4, 4.92], [50.29, 4.86], [50.23, 4.82], [50.14, 4.82], [49.95, 4.76], [49.87, 4.74], [49.75, 4.8], [49.72, 4.78], [49.62, 4.8], [49.58, 4.88], [49.59, 4.98], [49.63, 5.06], ...tailS);
  const f7 = F([50.6, 5.0], [50.4, 4.85], [50.3, 4.8], [50.2, 4.78], [50.1, 4.8], [49.95, 4.76], [49.87, 4.73], [49.76, 4.72], [49.68, 4.66], [49.6, 4.7], [49.55, 4.8], [49.55, 4.92], [49.58, 5.02], [49.63, 5.08], ...tailS);
  const f8 = F([50.6, 4.7], [50.35, 4.58], [50.2, 4.5], [50.0, 4.48], [49.85, 4.48], [49.72, 4.4], [49.62, 4.45], [49.56, 4.6], [49.54, 4.78], [49.55, 4.92], [49.58, 5.02], [49.63, 5.08], ...tailS);

  const events = [
    {
      t: "1940-05-10T05:35",
      phase: 0,
      title: "Into Luxembourg",
      caption: "While German airborne attacks and the advance into the Netherlands and northern Belgium drew the Allied armies north, Panzer Group Kleist crossed into Luxembourg and the Belgian Ardennes at dawn. The French expected any attack here to take far longer to reach the Meuse.",
      units: {
        kleist: at(L(50.12, 6.32)), g19: at(L(49.93, 6.33)), pz1: at(L(49.94, 6.2)), pz2: at(L(50.08, 6.2)), pz10: at(L(49.75, 6.33)), gd: at(L(49.85, 6.3)), g41: at(L(50.25, 6.33)), pz7: at(L(50.42, 6.2)),
        fr55: at(P("Sedan", 0, -3)), fr10c: at(L(49.55, 4.95)), cav: at(L(49.72, 4.95)), fr102: at(P("Monthermé", -3, -1)),
      },
      fronts: { main: f0 },
      arrows: [arrow("a", "move", L(49.94, 6.2), L(49.88, 5.95)), arrow("a", "move", L(50.08, 6.2), L(50.0, 5.9)), arrow("a", "move", L(49.75, 6.33), L(49.72, 6.05)), arrow("a", "move", L(50.42, 6.2), L(50.35, 5.95))],
    },
    {
      t: "1940-05-10T18:00",
      phase: 0,
      title: "Bodange",
      caption: "At Bodange a company of Belgian Chasseurs Ardennais held up the 1st Panzer Division for hours, as ordered, before being overwhelmed. French cavalry divisions rode and drove forward into Belgium to delay the advance.",
      units: { pz1: at(P("Bodange", 1, 0)), pz2: at(L(49.98, 5.68)), pz10: at(L(49.72, 5.88)), gd: at(L(49.78, 5.85)), pz7: at(L(50.28, 5.72)), g41: at(L(50.12, 6.05)), cav: at(L(49.85, 5.4)), g19: at(L(49.88, 5.95)) },
      fronts: { main: f1 },
      arrows: [arrow("b", "move", L(49.72, 4.95), L(49.82, 5.25), L(49.85, 5.38)), arrow("a", "attack", L(49.86, 5.85), P("Bodange", 1, 0))],
    },
    {
      t: "1940-05-11T18:00",
      phase: 0,
      title: "The cavalry falls back",
      caption: "Outnumbered, the French cavalry fell back behind the Semois. Guderian's divisions took Neufchâteau and reached Bouillon by evening. Behind them, huge traffic jams built up on the Ardennes roads, but Allied aircraft did not attack them in strength.",
      units: { pz1: at(P("Bouillon", 1, 1)), pz2: at(L(49.86, 5.3)), pz10: at(L(49.72, 5.35)), gd: at(L(49.75, 5.45)), pz7: at(P("Marche", 0, -2)), g41: at(L(49.97, 5.55)), cav: at(L(49.75, 4.97)), g19: at(L(49.85, 5.5)), kleist: at(L(49.98, 5.85)) },
      fronts: { main: f2 },
      arrows: [arrow("b", "retreat", L(49.82, 5.3), L(49.76, 5.0)), arrow("a", "attack", L(49.84, 5.43), P("Bouillon", 1, 1))],
    },
    {
      t: "1940-05-12T20:00",
      phase: 0,
      title: "On the Meuse",
      caption: "By the evening of 12 May the 1st Panzer Division had taken the town of Sedan on the north bank; the French blew the bridges. Further north, Rommel's motorcyclists found an intact weir at Houx and slipped across the Meuse that night. Reinhardt's corps reached Monthermé.",
      units: {
        pz1: at(P("Sedan", -1.5, 2.5)), gd: at(P("Sedan", 4, 5)), pz2: at(P("Donchery", 0, 3)), pz10: at(P("Sedan", 5, 1)), pz7: at(P("Dinant", 2, 0)), g41: at(P("Monthermé", 3, 1)),
        cav: at(L(49.6, 4.85), "routed"), g19: at(P("Sedan", 3, 9)), kleist: at(L(49.85, 5.3)),
      },
      fronts: { main: f3 },
    },
    {
      t: "1940-05-13T16:00",
      phase: 1,
      title: "Bombing and crossing",
      caption: "From late morning, waves of German aircraft bombed the French positions around Sedan. At about 16:00 German infantry and pioneers crossed the Meuse in rubber boats near Sedan and at Wadelincourt, covered by direct fire on the French bunkers.",
      units: { lw: at(P("Sedan", 7, 6)) },
      arrows: [
        arrow("a", "attack", P("Sedan", -1, 1.5), P("Sedan", -1, -1.5)),
        arrow("a", "attack", P("Sedan", 2, 1.5), P("Sedan", 2.5, -2)),
        arrow("a", "attack", P("Donchery", 0, 2), P("Donchery", 0, -1)),
        arrow("a", "air", L(49.85, 5.15), P("Sedan", 1, -2)),
      ],
    },
    {
      t: "1940-05-13T23:00",
      phase: 1,
      title: "Panic at Bulson",
      caption: "Balck's riflemen pushed on through the evening and took the heights of La Marfée. Around 18:30, a false rumour that German tanks were at Bulson set off a panic among French artillery and rear units, which streamed south. German engineers began bridging the river at Gaulier.",
      units: { pz1: at(L(49.65, 4.93)), gd: at(L(49.655, 4.885)), pz2: at(P("Donchery", 0, -1)), pz10: at(L(49.675, 5.0)), fr55: at(P("Bulson", 0, -3), "routed"), lw: at(P("Sedan", 7, 6), "gone"), fr10c: at(L(49.57, 4.9)) },
      fronts: { main: f5 },
      arrows: [arrow("b", "retreat", P("Bulson", 0, 1), P("Bulson", 0, -6))],
    },
    {
      t: "1940-05-14T08:00",
      phase: 2,
      title: "Counter-attack fails",
      caption: "The French X Corps' counter-attack towards the bridgehead began hours late. Near Bulson it met German tanks that had crossed the new bridge in the night, and it was beaten back. Allied bombers attacked the Meuse bridges all day and suffered heavy losses.",
      units: { pz1: at(P("Bulson", 0, 0.5)), fr10c: at(P("Bulson", -1, -5)), fr55: at(L(49.53, 4.88), "gone"), fr3dcr: at(P("Le Chesne", 0, 1)), pz7: at(P("Dinant", -5, -1)), pz2: at(L(49.68, 4.82)) },
      fronts: { main: f6 },
      arrows: [arrow("b", "attack", P("Bulson", -1, -6), P("Bulson", 0, -1)), arrow("b", "air", L(49.4, 4.4), P("Sedan", -1, 0))],
    },
    {
      t: "1940-05-14T18:00",
      phase: 2,
      title: "Turn west",
      caption: "Guderian turned the 1st and 2nd Panzer Divisions west across the Ardennes Canal, leaving the 10th Panzer and Grossdeutschland to guard the southern flank. The 3rd DCR's counter-attack was called off and its tanks spread out in a defensive screen.",
      units: { pz1: at(P("Omicourt", -2, 0)), pz2: at(L(49.7, 4.68)), pz10: at(L(49.57, 4.9)), gd: at(P("Stonne", 1, 1.5)), fr3dcr: at(L(49.5, 4.82)), fr3dim: at(P("Stonne", 0, -2.5)), fr10c: at(L(49.5, 4.95), "routed") },
      fronts: { main: f7 },
      arrows: [arrow("a", "attack", P("Bulson", -2, 0), P("Omicourt", 0, 0), P("Omicourt", -6, 0)), arrow("a", "attack", L(49.63, 4.88), P("Stonne", 0, 1))],
    },
    {
      t: "1940-05-15T18:00",
      phase: 2,
      title: "Breakout",
      caption: "At La Horgne a brigade of Spahis fought the 1st Panzer Division to a standstill for a day before being overrun. Reinhardt broke out at Monthermé and Rommel reached Philippeville; Corap's Ninth Army was collapsing. Stonne changed hands again and again, but to the west the road to the Channel lay open.",
      units: {
        pz1: at(L(49.62, 4.52)), pz2: at(L(49.72, 4.45)), pz7: at(P("Philippeville", 2, 0)), g41: at(L(49.82, 4.48)), gd: at(P("Stonne", 1, 1)), pz10: at(L(49.58, 4.98)), fr3dcr: at(P("Stonne", -2, -2)), fr3dim: at(P("Stonne", 1, -2.5)),
        fr102: at(L(49.86, 4.65), "routed"), fr10c: at(L(49.45, 4.95), "gone"), cav: at(L(49.5, 4.7), "gone"), g19: at(L(49.68, 4.75)), kleist: at(L(49.72, 5.0)),
      },
      fronts: { main: f8 },
      arrows: [arrow("a", "attack", P("Omicourt", -6, 0), L(49.62, 4.5), L(49.65, 4.25)), arrow("a", "attack", P("Monthermé", 2, 0), L(49.82, 4.48)), arrow("a", "attack", P("Dinant", -5, -1), P("Philippeville", 1, 0))],
    },
  ];

  // Story camera: centre and zoom for close-up events.
  const VIEWS = {3: [[49.95, 4.95], 1.6], 4: [[49.67, 4.92], 4], 5: [[49.66, 4.9], 3.6], 6: [[49.63, 4.87], 3], 7: [[49.6, 4.8], 2.4]};
  for (const [i, [c, zoom]] of Object.entries(VIEWS)) events[i].view = { center: P(c), zoom };

  return {
    note: "Positions are approximate, generalised from the maps in Karl-Heinz Frieser, The Blitzkrieg Legend (2005) and Alistair Horne, To Lose a Battle (1969). The 'front' before 13 May marks the leading German units, not a continuous line.",
    scope: "operational",
    clock: "hour",
    labels: [
      { text: "Meuse", at: L(50.05, 4.79), kind: "river", rotate: -70 },
      { text: "Semois", at: L(49.82, 5.15), kind: "river" },
      { text: "Ardennes Canal", at: L(49.6, 4.72), kind: "river", rotate: -70 },
      { text: "ARDENNES", at: L(50.0, 5.4), kind: "region" },
      { text: "La Marfée", at: L(49.66, 4.93), kind: "ridge" },
    ],
    units,
    events,
  };
}
