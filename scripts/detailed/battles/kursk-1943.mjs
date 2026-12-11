// Battle of Kursk: Operation Citadel and the Soviet counter-offensives, 5 July – 23 August 1943.
// Side a = Soviet Union, side b = Germany. Positions generalised from the maps in
// David M. Glantz and Jonathan M. House, The Battle of Kursk (1999).
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "kursk-1943",
  bbox: [33.3, 49.8, 39.3, 53.6],
  places: [
    ["Kursk", "Kursk, Russia", "city", "below"],
    ["Orel", "Oryol, Russia", "city", "above"],
    ["Belgorod", "Belgorod, Russia", "city", "below"],
    ["Kharkov", "Kharkiv, Ukraine", "city", "below"],
    ["Prokhorovka", "Prokhorovka, Belgorod Oblast", "town", "right"],
    ["Oboyan", "Oboyan", "town", "left"],
    ["Ponyri", "Ponyri, Kursk Oblast", "village", "right"],
    ["Olkhovatka", [52.0986, 36.2742], "village", "left"],
    ["Maloarkhangelsk", "Maloarkhangelsk", "village", "right"],
    ["Bryansk", "Bryansk", "city", "below"],
    ["Mtsensk", "Mtsensk", "town", "right"],
    ["Bolkhov", "Bolkhov", "town", "above"],
    ["Kromy", "Kromy", "village", "left"],
    ["Karachev", "Karachev", "town", "below"],
    ["Fatezh", "Fatezh", "village", "left"],
    ["Sumy", "Sumy, Ukraine", "city", "left"],
    ["Akhtyrka", "Okhtyrka", "town", "left"],
    ["Bogodukhov", "Bohodukhiv", "town", "below"],
    ["Stary Oskol", "Stary Oskol", "city", "right"],
    ["Rylsk", "Rylsk", "town", "left"],
    ["Sevsk", "Sevsk", "village", "left"],
    ["Novosil", "Novosil", "village", "right"],
  ],
  relief: { exaggerate: 6 },
};

export function build(P) {
  const F = (...pts) => pts.map(([a, b]) => P([a, b]));
  const L = (a, b) => P([a, b]);

  const units = [
    u("central", "a", "Central Front", "inf", "army-group", { short: "Central Front", commander: "Konstantin Rokossovsky", info: "Defended the northern face of the salient in deep belts of trenches, minefields and anti-tank strongpoints." }),
    u("a13", "a", "13th Army", "inf", "army", { short: "13th Army", commander: "Nikolai Pukhov", info: "Took the main weight of the German 9th Army's attack around Ponyri and Olkhovatka." }),
    u("ta2", "a", "2nd Tank Army", "armor", "army", { short: "2nd Tank Army", commander: "Alexei Rodin", info: "Counter-attacked in the north to seal off the German penetration." }),
    u("voronezh", "a", "Voronezh Front", "inf", "army-group", { short: "Voronezh Front", commander: "Nikolai Vatutin", info: "Defended the southern face of the salient against the strongest German force." }),
    u("ga6", "a", "6th Guards Army", "inf", "army", { short: "6th Gds Army", commander: "Ivan Chistyakov", info: "Held the first belts of defence on the road to Oboyan." }),
    u("ta1", "a", "1st Tank Army", "armor", "army", { short: "1st Tank Army", commander: "Mikhail Katukov", info: "Dug in its tanks along the Oboyan road and fought the XLVIII Panzer Corps to a halt. In August it led the drive on Bogodukhov." }),
    u("steppe", "a", "Steppe Front", "inf", "army-group", { short: "Steppe Front", commander: "Ivan Konev", info: "The strategic reserve east of the salient. It retook Belgorod and Kharkov in August." }),
    u("gta5", "a", "5th Guards Tank Army", "armor", "army", { short: "5th Gds Tank Army", commander: "Pavel Rotmistrov", info: "Brought up from the reserve and thrown against the II SS Panzer Corps at Prokhorovka on 12 July, at very heavy cost in tanks." }),
    u("bryansk", "a", "Bryansk Front", "inf", "army-group", { short: "Bryansk Front", commander: "Markian Popov", info: "Attacked the Orel salient from the east in Operation Kutuzov." }),
    u("ga11", "a", "11th Guards Army (Western Front)", "inf", "army", { short: "11th Gds Army", commander: "Ivan Bagramyan", info: "Opened Operation Kutuzov on 12 July by breaking into the northern side of the Orel salient." }),
    u("a9", "b", "9th Army", "inf", "army", { short: "9th Army", commander: "Walter Model", info: "Attacked the northern face with infantry leading and panzers behind. It advanced only a short way before being stopped." }),
    u("pz41", "b", "XLI Panzer Corps", "armor", "corps", { short: "XLI Pz Corps", commander: "Josef Harpe", info: "Fought for the village and railway station of Ponyri, taken and lost several times." }),
    u("pz47", "b", "XLVII Panzer Corps", "armor", "corps", { short: "XLVII Pz Corps", commander: "Joachim Lemelsen", info: "Tried to break through to the Olkhovatka heights, the key to the northern defences." }),
    u("pa2", "b", "2nd Panzer Army", "inf", "army", { short: "2nd Pz Army", info: "Held the Orel salient. When the Soviet offensive struck it on 12 July, Model was put in command of both it and the 9th Army." }),
    u("pa4", "b", "4th Panzer Army", "armor", "army", { short: "4th Pz Army", commander: "Hermann Hoth", info: "The main striking force in the south, under Manstein's Army Group South." }),
    u("pz48", "b", "XLVIII Panzer Corps", "armor", "corps", { short: "XLVIII Pz Corps", commander: "Otto von Knobelsdorff", info: "Included the Grossdeutschland Division and new Panther tanks, many of which broke down or were lost in minefields." }),
    u("ss2", "b", "II SS Panzer Corps", "armor", "corps", { short: "II SS Pz Corps", commander: "Paul Hausser", info: "Three SS panzer-grenadier divisions that made the deepest German advance, towards Prokhorovka." }),
    u("kempf", "b", "Army Detachment Kempf", "inf", "army", { short: "Det. Kempf", commander: "Werner Kempf", info: "Covered the eastern flank of the southern attack; its III Panzer Corps crossed the Donets near Belgorod." }),
    u("pz3", "b", "III Panzer Corps", "armor", "corps", { short: "III Pz Corps", commander: "Hermann Breith", info: "Pushed north from the Donets to protect the SS corps' flank but arrived too late to join it at Prokhorovka." }),
  ];

  const north0 = [[53.6, 35.3], [53.55, 35.95], [53.48, 36.35], [53.3, 36.52], [53.05, 36.9], [52.75, 36.95], [52.45, 36.8], [52.37, 36.5], [52.34, 36.2], [52.3, 35.85], [52.22, 35.4], [52.15, 34.9]];
  const west0 = [[51.95, 34.6], [51.6, 34.55], [51.25, 34.85], [50.95, 35.2], [50.8, 35.7]];
  const south0 = [[50.68, 36.1], [50.66, 36.5], [50.55, 36.68], [50.3, 36.9], [50.05, 37.2], [49.85, 37.45]];
  const n = (lines) => north0.slice(0, 7).concat(lines);
  const f0 = F(...north0, ...west0, ...south0);
  const f1 = F(...n([[52.37, 36.5], [52.32, 36.3], [52.3, 36.1], [52.32, 35.85], [52.22, 35.4], [52.15, 34.9]]), ...west0, [50.72, 36.1], [50.79, 36.17], [50.8, 36.4], [50.7, 36.55], [50.55, 36.74], [50.3, 36.9], [50.05, 37.2], [49.85, 37.45]);
  const f2 = F(...n([[52.37, 36.5], [52.28, 36.35], [52.22, 36.2], [52.24, 36.0], [52.3, 35.85], [52.22, 35.4], [52.15, 34.9]]), ...west0, [50.72, 36.02], [50.88, 36.1], [50.98, 36.25], [51.0, 36.5], [50.85, 36.66], [50.62, 36.8], [50.4, 36.92], [50.05, 37.2], [49.85, 37.45]);
  const f3 = F(...n([[52.37, 36.5], [52.28, 36.35], [52.22, 36.2], [52.24, 36.0], [52.3, 35.85], [52.22, 35.4], [52.15, 34.9]]), ...west0, [50.72, 36.0], [50.95, 36.05], [51.1, 36.2], [51.07, 36.45], [51.02, 36.62], [50.85, 36.8], [50.7, 36.95], [50.45, 37.0], [50.05, 37.2], [49.85, 37.45]);
  const kutuzov1 = [[53.6, 35.3], [53.45, 35.75], [53.35, 36.1], [53.2, 36.5], [53.0, 36.8], [52.75, 36.92], [52.45, 36.8]];
  const f4 = F(...kutuzov1, [52.37, 36.5], [52.28, 36.35], [52.22, 36.2], [52.24, 36.0], [52.3, 35.85], [52.22, 35.4], [52.15, 34.9], ...west0, [50.72, 36.0], [50.95, 36.05], [51.12, 36.2], [51.1, 36.45], [51.05, 36.68], [50.95, 36.9], [50.75, 37.0], [50.45, 37.0], [50.05, 37.2], [49.85, 37.45]);
  const kutuzov2 = [[53.6, 35.2], [53.35, 35.6], [53.25, 35.95], [53.15, 36.35], [53.0, 36.6], [52.75, 36.75], [52.45, 36.7]];
  const f5 = F(...kutuzov2, [52.36, 36.45], [52.33, 36.2], [52.3, 35.85], [52.22, 35.4], [52.15, 34.9], ...west0, [50.72, 36.0], [50.92, 36.05], [51.05, 36.2], [51.03, 36.45], [50.98, 36.65], [50.88, 36.85], [50.7, 36.95], [50.45, 37.0], [50.05, 37.2], [49.85, 37.45]);
  const kutuzov3 = [[53.6, 35.1], [53.3, 35.45], [53.15, 35.85], [53.05, 36.2], [52.85, 36.4], [52.6, 36.45], [52.4, 36.3]];
  const f6 = F(...kutuzov3, [52.32, 36.1], [52.3, 35.85], [52.22, 35.4], [52.15, 34.9], ...west0, ...south0);
  const f7 = F([53.6, 34.95], [53.3, 35.2], [53.0, 35.6], [52.75, 35.85], [52.45, 35.85], [52.3, 35.7], [52.2, 35.4], [52.15, 34.9], ...west0.slice(0, 4), [50.7, 35.6], [50.5, 35.75], [50.4, 36.1], [50.45, 36.5], [50.35, 36.8], [50.05, 37.2], [49.85, 37.45]);
  const f8 = F([53.6, 34.6], [53.3, 34.8], [53.0, 34.95], [52.6, 35.1], [52.3, 35.2], [52.15, 34.9], [51.95, 34.6], [51.6, 34.55], [51.25, 34.75], [50.85, 34.95], [50.55, 35.05], [50.33, 34.95], [50.2, 35.4], [50.1, 35.7], [50.08, 36.1], [50.04, 36.5], [49.95, 36.9], [49.85, 37.45]);
  const f9 = F([53.6, 34.5], [53.3, 34.7], [53.0, 34.85], [52.6, 35.0], [52.3, 35.1], [52.15, 34.85], [51.95, 34.55], [51.6, 34.5], [51.25, 34.7], [50.85, 34.9], [50.4, 34.8], [50.15, 35.2], [49.98, 35.7], [49.88, 36.1], [49.83, 36.5], [49.82, 37.0], [49.8, 37.45]);

  const events = [
    {
      t: "1943-07-04T12:00",
      title: "The salient",
      caption: "After the spring thaw the front around Kursk bulged deep into the German lines. Warned by intelligence of a coming attack, the Soviets chose to defend first: they built belts of trenches, minefields and anti-tank strongpoints many kilometres deep and held a whole front in reserve. Hitler delayed the attack repeatedly to wait for new tanks.",
      units: {
        central: at(L(51.95, 35.9)), a13: at(L(52.24, 36.4)), ta2: at(L(52.0, 36.2)), voronezh: at(L(51.3, 36.4)), ga6: at(L(50.85, 36.3)), ta1: at(L(51.12, 36.22)),
        steppe: at(L(51.35, 37.85)), gta5: at(L(51.0, 38.6)), bryansk: at(L(53.0, 37.35)), ga11: at(L(53.6, 35.55)),
        a9: at(L(52.62, 36.05)), pz41: at(L(52.45, 36.35)), pz47: at(L(52.45, 36.05)), pa2: at(L(53.15, 35.75)), pa4: at(L(50.6, 35.95)), pz48: at(L(50.74, 36.12)), ss2: at(L(50.73, 36.45)), kempf: at(L(50.38, 36.6)), pz3: at(L(50.55, 36.65)),
      },
      fronts: { main: f0 },
    },
    {
      t: "1943-07-05T12:00",
      phase: 0,
      title: "Citadel begins",
      caption: "In the early hours Soviet artillery fired a pre-emptive bombardment on the German assembly areas. Then the attack began from both sides of the salient: the 9th Army towards Olkhovatka and Ponyri, the 4th Panzer Army towards Oboyan, while Army Detachment Kempf crossed the Donets near Belgorod.",
      units: { pz41: at(L(52.36, 36.33)), pz47: at(L(52.36, 36.1)), pz48: at(L(50.84, 36.16)), ss2: at(L(50.8, 36.43)), pz3: at(L(50.56, 36.74)) },
      fronts: { main: f1 },
      arrows: [
        arrow("b", "attack", L(52.45, 36.33), L(52.3, 36.3)),
        arrow("b", "attack", L(52.45, 36.07), L(52.28, 36.15)),
        arrow("b", "attack", L(50.72, 36.12), L(50.86, 36.18), L(50.95, 36.2)),
        arrow("b", "attack", L(50.72, 36.45), L(50.85, 36.45)),
        arrow("b", "attack", L(50.55, 36.62), L(50.56, 36.8), L(50.65, 36.85)),
      ],
    },
    {
      t: "1943-07-07T12:00",
      phase: 0,
      title: "Ponyri and Olkhovatka",
      caption: "In the north the 9th Army was held at Ponyri, where the village and railway station changed hands repeatedly, and below the Olkhovatka heights. In the south the panzers broke through the first belts but were slowed by mines, anti-tank guns and counter-attacks.",
      units: { pz41: at(P("Ponyri", 1, 1)), pz47: at(P("Olkhovatka", -2, 7)), a13: at(P("Ponyri", 6, -6)), ta2: at(P("Olkhovatka", -2, -6)), ss2: at(L(51.0, 36.48)), pz48: at(L(50.98, 36.18)), ga6: at(L(51.05, 36.3), "routed"), ta1: at(L(51.14, 36.27)), pz3: at(L(50.62, 36.86)) },
      fronts: { main: f2 },
      arrows: [arrow("b", "attack", L(52.35, 36.1), P("Olkhovatka", 0, 3)), arrow("b", "attack", L(50.88, 36.42), L(51.02, 36.52))],
    },
    {
      t: "1943-07-10T12:00",
      phase: 0,
      title: "Towards Prokhorovka",
      caption: "Unable to reach Oboyan, the 4th Panzer Army turned the II SS Panzer Corps north-east towards the rail junction of Prokhorovka. The Soviets moved the 5th Guards Tank Army up from the reserve to meet it. That day the Western Allies landed in Sicily.",
      units: { ss2: at(L(51.0, 36.6)), pz48: at(L(51.08, 36.2)), pz3: at(L(50.82, 36.9)), gta5: at(L(51.12, 37.05)), steppe: at(L(51.3, 37.6)), ta1: at(L(51.17, 36.1)), ga6: at(L(51.13, 36.45), "ok"), voronezh: at(L(51.42, 36.35)) },
      fronts: { main: f3 },
      arrows: [arrow("a", "move", L(51.0, 38.5), L(51.1, 37.6), L(51.12, 37.1)), arrow("b", "attack", L(50.95, 36.5), L(51.01, 36.62))],
    },
    {
      t: "1943-07-12T12:00",
      phase: 1,
      title: "Prokhorovka",
      caption: "The 5th Guards Tank Army attacked the SS divisions near Prokhorovka in one of the largest tank battles of the war. Soviet tank losses were far heavier, but the German advance was stopped. The same day the Soviets opened Operation Kutuzov against the Orel salient, behind the 9th Army.",
      units: { gta5: at(P("Prokhorovka", 3, 1)), ss2: at(P("Prokhorovka", -8, -2)), pz3: at(L(50.92, 36.95)), bryansk: at(L(53.0, 36.95)), ga11: at(L(53.45, 35.65)), pa2: at(L(53.15, 35.95)), a9: at(L(52.55, 36.05)) },
      fronts: { main: f4 },
      arrows: [
        arrow("a", "attack", P("Prokhorovka", 4, 1), P("Prokhorovka", -3, -1)),
        arrow("a", "attack", L(53.6, 35.45), L(53.4, 35.7)),
        arrow("a", "attack", L(53.1, 37.1), L(53.05, 36.75)),
      ],
    },
    {
      t: "1943-07-16T12:00",
      phase: 1,
      title: "Citadel called off",
      caption: "With the Orel salient under attack and the Allies in Sicily, Hitler ordered Citadel stopped on 13 July. Manstein kept attacking for a few more days, then began to withdraw. In the north, the 9th Army's divisions were hurried back to defend Orel.",
      units: { ss2: at(L(50.98, 36.6)), pz48: at(L(51.02, 36.2)), pz41: at(L(52.4, 36.3)), pz47: at(L(52.38, 36.05)), a9: at(L(52.95, 36.15)), ga11: at(L(53.3, 35.6)), bryansk: at(L(52.98, 36.65)) },
      fronts: { main: f5 },
      arrows: [arrow("b", "move", L(52.45, 36.1), L(52.75, 36.1), L(52.92, 36.12))],
    },
    {
      t: "1943-07-23T12:00",
      phase: 2,
      title: "Back to the start line",
      caption: "By 23 July the Germans in the south were back roughly where they had started; the II SS Panzer Corps was pulled out to other fronts. In the north the Soviet armies pressed in on Orel from three sides.",
      units: {
        ss2: at(L(50.6, 36.4), "gone"), pz48: at(L(50.75, 36.08)), pz3: at(L(50.58, 36.72)), gta5: at(L(50.9, 36.55)), ta1: at(L(50.95, 36.2)), voronezh: at(L(51.05, 36.4)),
        a9: at(L(52.95, 35.95)), ga11: at(L(53.15, 35.5)), bryansk: at(L(52.95, 36.4)), central: at(L(52.45, 35.95)), pz41: at(L(52.6, 36.2)), pz47: at(L(52.55, 35.9)),
      },
      fronts: { main: f6 },
    },
    {
      t: "1943-08-05T12:00",
      phase: 2,
      title: "Orel and Belgorod",
      caption: "On 3 August the Voronezh and Steppe Fronts opened Operation Rumyantsev. Orel and Belgorod were both liberated on 5 August, and that evening Moscow fired its first artillery salute of the war to mark a victory.",
      units: {
        bryansk: at(P("Orel", 2, 2)), a9: at(L(52.95, 35.6)), pa2: at(L(53.05, 35.3)), ga11: at(L(53.15, 35.3)), central: at(L(52.6, 35.7)), pz41: at(L(52.75, 35.55), "gone"), pz47: at(L(52.5, 35.6), "gone"),
        steppe: at(P("Belgorod", 3, -2)), kempf: at(L(50.38, 36.4)), voronezh: at(L(50.65, 36.0)), ta1: at(L(50.45, 35.85)), gta5: at(L(50.47, 36.1)), pa4: at(L(50.42, 35.5)), pz48: at(L(50.38, 35.3)), pz3: at(L(50.22, 36.3)),
      },
      fronts: { main: f7 },
      arrows: [arrow("a", "attack", L(50.85, 36.0), L(50.55, 35.85), L(50.4, 35.8)), arrow("a", "attack", L(50.75, 36.6), P("Belgorod", 1, -2))],
    },
    {
      t: "1943-08-18T12:00",
      phase: 2,
      title: "The Orel salient is gone",
      caption: "Operation Kutuzov ended on 18 August with the Germans back on the prepared Hagen line before Bryansk. In the south, German panzer divisions counter-attacked at Bogodukhov and Akhtyrka and slowed the Soviet advance on Kharkov.",
      units: {
        a9: at(L(53.05, 34.82)), pa2: at(L(53.0, 35.0), "gone"), bryansk: at(L(53.05, 35.1)), ga11: at(L(53.3, 34.95)), central: at(L(52.4, 35.2)),
        ta1: at(P("Bogodukhov", 1, 2)), pz3: at(P("Bogodukhov", 3, -8)), pa4: at(P("Akhtyrka", 4, 1)), gta5: at(L(50.2, 35.9)), steppe: at(L(50.12, 36.3)), kempf: at(L(50.0, 36.15)), voronezh: at(L(50.6, 35.3)),
      },
      fronts: { main: f8 },
      arrows: [arrow("b", "attack", L(50.25, 34.9), L(50.33, 35.08)), arrow("a", "attack", L(50.25, 36.4), L(50.08, 36.3))],
    },
    {
      t: "1943-08-23T12:00",
      phase: 2,
      title: "Kharkov",
      caption: "The Steppe Front liberated Kharkov on 23 August, the fourth and last time the city changed hands. The Germans had lost the strategic initiative in the East for good. Losses on both sides were enormous; the Soviet figures in particular are disputed.",
      units: { steppe: at(P("Kharkov", 2, 3)), kempf: at(L(49.85, 35.95)), ta1: at(L(50.12, 35.3)), pa4: at(L(50.3, 34.7)), voronezh: at(L(50.4, 35.1)), gta5: at(L(50.0, 35.8)), pz3: at(L(49.95, 35.55)) },
      fronts: { main: f9 },
      arrows: [arrow("a", "attack", L(50.15, 36.35), P("Kharkov", 1, 2))],
    },
  ];

  // Story camera: centre and zoom for close-up events.
  const VIEWS = {2: [[52.25, 36.25], 2.2], 3: [[50.9, 36.5], 2], 4: [[51.0, 36.65], 2.4]};
  for (const [i, [c, zoom]] of Object.entries(VIEWS)) events[i].view = { center: P(c), zoom };

  return {
    note: "Positions are approximate, generalised from the maps in David M. Glantz and Jonathan M. House, The Battle of Kursk (1999). Only fronts, armies and panzer corps are shown; the front line is simplified.",
    scope: "operational",
    clock: "day",
    labels: [
      { text: "Seym", at: L(51.55, 35.6), kind: "river" },
      { text: "Psel", at: L(51.0, 35.9), kind: "river", rotate: 30 },
      { text: "Donets", at: L(50.38, 36.82), kind: "river", rotate: -60 },
      { text: "Oka", at: L(53.25, 36.15), kind: "river", rotate: -50 },
      { text: "KURSK SALIENT", at: L(51.55, 35.25), kind: "region" },
      { text: "OREL SALIENT", at: L(53.25, 35.2), kind: "region" },
    ],
    units,
    events,
  };
}
