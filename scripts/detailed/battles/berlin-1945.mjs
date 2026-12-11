// Battle of Berlin, 16 April – 2 May 1945.
// Side a = Soviet Union and Poland, side b = Germany. Positions generalised from the maps in
// Antony Beevor, Berlin: The Downfall 1945 (2002) and Tony Le Tissier, Zhukov at the Oder (1996).
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "berlin-1945",
  bbox: [12.3, 51.4, 15.0, 53.0],
  places: [
    ["Berlin", "Berlin, Germany", "capital", "above"],
    ["Potsdam", "Potsdam", "city", "left"],
    ["Seelow", "Seelow", "village", "above"],
    ["Küstrin", [52.5862, 14.6458], "town", "right"],
    ["Frankfurt (Oder)", "Frankfurt (Oder)", "city", "right"],
    ["Müncheberg", "Müncheberg", "village", "above"],
    ["Fürstenwalde", "Fürstenwalde/Spree", "town", "below"],
    ["Wriezen", "Wriezen", "village", "above"],
    ["Eberswalde", "Eberswalde", "town", "above"],
    ["Bernau", "Bernau bei Berlin", "town", "right"],
    ["Oranienburg", "Oranienburg", "town", "left"],
    ["Brandenburg", "Brandenburg an der Havel", "city", "below"],
    ["Ketzin", "Ketzin/Havel", "village", "above"],
    ["Beelitz", "Beelitz", "village", "left"],
    ["Zossen", "Zossen", "village", "left"],
    ["Halbe", "Halbe", "village", "below"],
    ["Jüterbog", "Jüterbog", "town", "left"],
    ["Cottbus", "Cottbus", "city", "left"],
    ["Spremberg", "Spremberg", "town", "left"],
    ["Forst", "Forst (Lausitz)", "town", "right"],
    ["Torgau", "Torgau", "town", "left"],
    ["Reichstag", [52.5186, 13.3762], "ref"],
  ],
  relief: { exaggerate: 6, riverMinLength: 60 },
};

export function build(P) {
  const L = (a, b) => P([a, b]);
  const F = (...pts) => pts.map(([a, b]) => P([a, b]));
  const area = (side, pts, label) => ({ side, poly: F(...pts), ...(label ? { label } : {}) });

  const units = [
    u("bf1", "a", "1st Belorussian Front", "inf", "army-group", { short: "1st Belorussian", commander: "Georgy Zhukov", info: "Attacked from the Küstrin bridgehead straight at the Seelow Heights, the most direct route to Berlin." }),
    u("uf1", "a", "1st Ukrainian Front", "inf", "army-group", { short: "1st Ukrainian", commander: "Ivan Konev", info: "Crossed the Neisse to the south. Stalin let Konev turn his tank armies north towards Berlin, setting the two marshals racing for the city." }),
    u("bf2", "a", "2nd Belorussian Front", "inf", "army-group", { short: "2nd Belorussian", commander: "Konstantin Rokossovsky", info: "Attacked across the lower Oder from 20 April, north of this map, pinning the 3rd Panzer Army." }),
    u("ga8", "a", "8th Guards Army", "inf", "army", { short: "8th Gds Army", commander: "Vasily Chuikov", info: "The defenders of Stalingrad. Led the assault on the Seelow Heights, then fought into Berlin from the south-east. Weidling surrendered at Chuikov's headquarters." }),
    u("gta1", "a", "1st Guards Tank Army", "armor", "army", { short: "1st Gds Tank", commander: "Mikhail Katukov", info: "Thrown in early at Seelow, where its tanks jammed the roads; it then fought into Berlin alongside Chuikov's army." }),
    u("gta2", "a", "2nd Guards Tank Army", "armor", "army", { short: "2nd Gds Tank", commander: "Semyon Bogdanov", info: "Swung round the north of Berlin and attacked from the north-west." }),
    u("a5s", "a", "5th Shock Army", "inf", "army", { short: "5th Shock", commander: "Nikolai Berzarin", info: "Fought into the eastern districts and the government quarter. Berzarin became the first Soviet commandant of Berlin." }),
    u("a3s", "a", "3rd Shock Army", "inf", "army", { short: "3rd Shock", commander: "Vasily Kuznetsov", info: "Attacked from the north; its 150th Rifle Division stormed the Reichstag." }),
    u("a47", "a", "47th Army", "inf", "army", { short: "47th Army", commander: "Franz Perkhorovich", info: "Encircled Berlin from the north and west, meeting Konev's tanks near Ketzin on 25 April." }),
    u("pol1", "a", "Polish 1st Army", "inf", "army", { short: "Polish 1st Army", commander: "Stanisław Popławski", info: "Fought on the northern flank of Zhukov's front; Polish units also took part in the fighting in Berlin." }),
    u("gta3", "a", "3rd Guards Tank Army", "armor", "army", { short: "3rd Gds Tank", commander: "Pavel Rybalko", info: "Konev's tanks drove north through Zossen and broke into the southern districts of Berlin." }),
    u("gta4", "a", "4th Guards Tank Army", "armor", "army", { short: "4th Gds Tank", commander: "Dmitri Lelyushenko", info: "Swept west of Berlin to Potsdam and Ketzin, closing the ring, and held off the German 12th Army." }),
    u("agv", "b", "Army Group Vistula", "hq", "army-group", { short: "Heinrici", commander: "Gotthard Heinrici", info: "A defensive specialist. He pulled his troops back from the front line just before the Soviet bombardment, so that much of it fell on empty positions." }),
    u("a9", "b", "9th Army", "inf", "army", { short: "9th Army", commander: "Theodor Busse", info: "Held the Oder front east of Berlin. It was encircled south-east of the city and broke out west through the forests at Halbe, with very heavy losses among soldiers and civilians." }),
    u("lvi", "b", "LVI Panzer Corps", "armor", "corps", { short: "LVI Pz Corps", commander: "Helmuth Weidling", info: "Fought at Seelow and fell back into Berlin. Hitler made Weidling commandant of Berlin on 23 April; he surrendered the city on 2 May." }),
    u("pz3", "b", "3rd Panzer Army", "inf", "army", { short: "3rd Pz Army", commander: "Hasso von Manteuffel", info: "Held the lower Oder north of the Seelow Heights." }),
    u("pz4", "b", "4th Panzer Army", "inf", "army", { short: "4th Pz Army", commander: "Fritz-Hubert Gräser", info: "Held the Neisse against Konev and was split apart by his breakthrough." }),
    u("steiner", "b", "Army Detachment Steiner", "inf", "corps", { short: "Det. Steiner", commander: "Felix Steiner", info: "Ordered by Hitler to attack south and cut off the Soviet thrust north of Berlin; it had too few troops to do so, and the failure provoked Hitler's outburst of 22 April." }),
    u("a12", "b", "12th Army", "inf", "army", { short: "12th Army", commander: "Walther Wenck", info: "Facing the Americans on the Elbe. Ordered to relieve Berlin, Wenck instead attacked towards Beelitz to open an escape route for the 9th Army and civilians, then led them west to surrender to the Americans." }),
    u("bunker", "b", "Führerbunker", "hq", null, { short: "Führerbunker", info: "Hitler's shelter under the Reich Chancellery garden. He killed himself here on the afternoon of 30 April." }),
  ];

  const f0 = F([53.0, 14.35], [52.88, 14.15], [52.75, 14.25], [52.66, 14.42], [52.6, 14.43], [52.55, 14.48], [52.48, 14.55], [52.4, 14.58], [52.25, 14.68], [52.05, 14.73], [51.95, 14.72], [51.74, 14.66], [51.55, 14.75], [51.4, 14.95]);
  const f1 = F([53.0, 14.35], [52.88, 14.15], [52.75, 14.25], [52.66, 14.35], [52.58, 14.4], [52.5, 14.43], [52.45, 14.5], [52.37, 14.56], [52.25, 14.68], [52.05, 14.72], [51.85, 14.66], [51.75, 14.58], [51.62, 14.6], [51.5, 14.72], [51.4, 14.85]);
  const f2 = F([53.0, 14.35], [52.88, 14.15], [52.75, 14.2], [52.62, 14.3], [52.55, 14.34], [52.48, 14.4], [52.44, 14.48], [52.36, 14.55], [52.25, 14.66], [52.05, 14.7], [51.9, 14.68], [51.78, 14.5], [51.7, 14.38], [51.6, 14.34], [51.48, 14.45], [51.4, 14.6]);
  const f3 = F([53.0, 14.3], [52.85, 14.1], [52.75, 14.0], [52.62, 14.02], [52.52, 14.1], [52.42, 14.22], [52.36, 14.42], [52.25, 14.6], [52.08, 14.58], [51.98, 14.35], [51.9, 14.0], [51.78, 13.72], [51.62, 13.85], [51.5, 14.2], [51.4, 14.4]);
  const f4 = F([53.0, 14.0], [52.85, 13.75], [52.7, 13.6], [52.6, 13.55], [52.5, 13.62], [52.42, 13.76], [52.36, 13.96], [52.42, 14.3], [52.3, 14.5], [52.15, 14.5], [52.05, 14.2], [52.1, 13.8], [52.2, 13.5], [52.05, 13.3], [51.9, 13.15], [51.7, 13.08], [51.5, 13.1], [51.4, 13.1]);
  const f5 = F([53.0, 13.4], [52.8, 12.9], [52.55, 12.65], [52.3, 12.72], [52.05, 12.85], [51.75, 12.95], [51.56, 13.02], [51.4, 12.92]);
  const f6 = F([53.0, 13.35], [52.8, 12.92], [52.52, 12.68], [52.36, 12.82], [52.28, 13.0], [52.18, 12.94], [52.0, 12.88], [51.75, 12.95], [51.56, 13.02], [51.4, 12.92]);
  const f7 = F([53.0, 13.3], [52.8, 12.9], [52.5, 12.68], [52.32, 12.82], [52.26, 12.94], [52.12, 12.88], [51.75, 12.95], [51.56, 13.02], [51.4, 12.92]);
  const f8 = F([53.0, 12.45], [52.75, 12.4], [52.45, 12.38], [52.15, 12.45], [51.85, 12.65], [51.56, 12.98], [51.4, 12.92]);

  const events = [
    {
      t: "1945-04-15T12:00",
      title: "On the Oder",
      caption: "Zhukov's armies held a bridgehead across the Oder at Küstrin, about 80 km from Berlin; Konev's stood on the Neisse to the south. Facing them, the Germans had dug in along the Seelow Heights, a ridge above the marshy Oder valley.",
      units: {
        bf1: at(L(52.45, 14.88)), ga8: at(L(52.6, 14.52)), a5s: at(L(52.68, 14.5)), gta1: at(L(52.55, 14.78)), gta2: at(L(52.66, 14.78)), a3s: at(L(52.75, 14.62)), a47: at(L(52.82, 14.55)), pol1: at(L(52.9, 14.42)),
        uf1: at(L(51.62, 14.92)), gta3: at(L(51.78, 14.86)), gta4: at(L(51.5, 14.85)), bf2: at(L(52.97, 14.7)),
        agv: at(L(52.9, 13.85)), a9: at(L(52.38, 14.3)), lvi: at(L(52.56, 14.3)), pz3: at(L(52.95, 14.1)), pz4: at(L(51.68, 14.45)), a12: at(L(52.25, 12.4)),
      },
      fronts: { main: f0 },
    },
    {
      t: "1945-04-16T06:00",
      phase: 0,
      title: "Searchlights at Seelow",
      caption: "Before dawn thousands of Soviet guns opened fire, and searchlights were switched on to blind the defenders; in the smoke and dust they lit up the attackers instead. Heinrici had pulled his troops back to the heights, and the assault stalled below them. Konev's troops crossed the Neisse under a smoke screen.",
      units: { ga8: at(L(52.56, 14.45)), a5s: at(L(52.65, 14.42)), gta1: at(L(52.57, 14.55)), gta3: at(L(51.76, 14.63)), gta4: at(L(51.6, 14.68)) },
      fronts: { main: f1 },
      arrows: [
        arrow("a", "attack", L(52.6, 14.55), L(52.55, 14.42)),
        arrow("a", "attack", L(52.68, 14.52), L(52.65, 14.38)),
        arrow("a", "attack", L(51.78, 14.85), L(51.76, 14.6)),
        arrow("a", "attack", L(51.6, 14.85), L(51.6, 14.62)),
      ],
    },
    {
      t: "1945-04-17T18:00",
      phase: 0,
      title: "Zhukov stalls, Konev races",
      caption: "Impatient, Zhukov had sent his tank armies into the battle before the heights were taken, and they jammed the roads. Konev broke through on the Neisse; Stalin allowed him to turn his tank armies north towards Berlin.",
      units: { ga8: at(L(52.53, 14.4)), gta1: at(L(52.52, 14.44)), gta2: at(L(52.63, 14.37)), lvi: at(L(52.5, 14.28)), gta3: at(L(51.72, 14.4)), gta4: at(L(51.62, 14.33)), pz4: at(L(51.64, 14.18), "routed") },
      fronts: { main: f2 },
      arrows: [arrow("a", "attack", L(51.75, 14.6), L(51.75, 14.35), L(51.85, 14.1))],
    },
    {
      t: "1945-04-19T18:00",
      phase: 0,
      title: "The heights fall",
      caption: "After three days of costly fighting the Seelow Heights were broken and Zhukov's armies pushed west through Müncheberg. To the south, Konev's tank armies were already far behind the German front.",
      units: { gta1: at(P("Müncheberg", 1, 0)), ga8: at(P("Müncheberg", 3, -5)), gta2: at(L(52.66, 14.02)), a5s: at(L(52.6, 14.06)), a3s: at(L(52.72, 14.0)), pol1: at(L(52.8, 14.05)), a47: at(L(52.74, 14.1)), gta3: at(L(51.9, 13.85)), gta4: at(L(51.8, 13.6)), lvi: at(L(52.5, 13.95)), a9: at(L(52.3, 14.35)) },
      fronts: { main: f3 },
      arrows: [arrow("a", "attack", L(52.53, 14.35), P("Müncheberg", -2, 0)), arrow("a", "attack", L(51.8, 14.1), L(51.9, 13.85), L(52.05, 13.65))],
    },
    {
      t: "1945-04-21T12:00",
      phase: 1,
      title: "Berlin under fire",
      caption: "Soviet long-range guns began shelling Berlin on 20–21 April. Konev's tanks took Zossen, the headquarters of the German army high command. Hitler ordered Steiner's improvised force to attack and cut off the Soviet armies north of the city; the attack never came.",
      units: { gta2: at(P("Bernau", 2, 0)), a3s: at(P("Bernau", -2, -4)), a5s: at(L(52.55, 13.65)), gta1: at(L(52.45, 13.72)), ga8: at(L(52.41, 13.78)), gta3: at(P("Zossen", 2, 0)), gta4: at(P("Jüterbog", 2, 0)), lvi: at(L(52.5, 13.56)), a9: at(L(52.25, 14.15)), steiner: at(L(52.82, 13.35)), bunker: at(P("Reichstag", 0.4, -0.7)), pol1: at(L(52.82, 13.72)), a47: at(L(52.75, 13.35)), pz4: at(L(51.6, 13.9), "gone") },
      fronts: { main: f4 },
      arrows: [arrow("a", "attack", L(52.65, 13.9), P("Bernau", 1, 0)), arrow("a", "attack", L(52.0, 13.65), P("Zossen", 1, 0)), arrow("a", "attack", L(51.85, 13.4), P("Jüterbog", 1, 0))],
    },
    {
      t: "1945-04-25T12:00",
      phase: 1,
      title: "Encircled",
      caption: "Zhukov's and Konev's armies met west of Berlin near Ketzin, closing the ring around the city. South-east of Berlin the 9th Army was surrounded in the forests. The same day, Soviet and American troops met at Torgau on the Elbe.",
      units: {
        a47: at(P("Ketzin", 0, 3)), gta4: at(P("Ketzin", 2, -4)), gta2: at(L(52.6, 13.25)), a3s: at(L(52.57, 13.42)), a5s: at(L(52.5, 13.52)), ga8: at(L(52.45, 13.5)), gta1: at(L(52.43, 13.42)), gta3: at(L(52.41, 13.28)),
        lvi: at(P("Berlin", 0, 1)), a9: at(L(52.16, 13.9)), a12: at(L(52.2, 12.6)), uf1: at(L(51.8, 13.6)), bf1: at(L(52.55, 13.95)), steiner: at(L(52.82, 13.3)),
      },
      fronts: { main: f5 },
      areas: {
        berlin: area("b", [[52.64, 13.2], [52.62, 13.42], [52.56, 13.56], [52.45, 13.56], [52.37, 13.4], [52.35, 13.1], [52.42, 12.95], [52.54, 13.0]], "Berlin"),
        halbe: area("b", [[52.3, 13.7], [52.28, 14.0], [52.2, 14.2], [52.05, 14.1], [52.0, 13.85], [52.05, 13.65], [52.18, 13.6]], "9th Army"),
      },
    },
    {
      t: "1945-04-28T12:00",
      phase: 2,
      title: "Halbe and Wenck",
      caption: "The 9th Army, with crowds of civilians, tried to break out west through the forest around Halbe; tens of thousands died. Wenck's 12th Army, ordered to relieve Berlin, pushed east to Beelitz to hold open an escape route. Inside the city, Soviet troops fought street by street towards the centre.",
      units: { a9: at(P("Halbe", -1, 0), "routed"), a12: at(P("Beelitz", -1, 0)), lvi: at(P("Berlin", -1, 0.5)), a3s: at(L(52.54, 13.37)), ga8: at(L(52.48, 13.42)), gta1: at(L(52.47, 13.36)), gta3: at(L(52.47, 13.28)), a5s: at(L(52.515, 13.47)), gta2: at(L(52.56, 13.27)), steiner: at(L(52.8, 13.3), "gone"), gta4: at(L(52.33, 13.0)) },
      fronts: { main: f6 },
      areas: {
        berlin: area("b", [[52.57, 13.25], [52.56, 13.42], [52.53, 13.48], [52.48, 13.47], [52.46, 13.38], [52.47, 13.2], [52.52, 13.15]], "Berlin"),
        halbe: area("b", [[52.2, 13.55], [52.18, 13.75], [52.1, 13.85], [52.03, 13.75], [52.05, 13.55], [52.13, 13.45]], "9th Army"),
      },
      arrows: [arrow("b", "attack", P("Halbe", -2, 0), L(52.18, 13.35), P("Beelitz", 3, -1)), arrow("b", "attack", P("Beelitz", -4, 0), P("Beelitz", 2, 0))],
    },
    {
      t: "1945-04-30T15:30",
      phase: 2,
      title: "The Reichstag",
      caption: "In the afternoon of 30 April Hitler killed himself in the Führerbunker. Soviet soldiers fought their way into the Reichstag, raising a flag on the roof that night; fighting inside the building went on until 2 May. Survivors of the 9th Army reached Wenck's lines.",
      units: { a3s: at(P("Reichstag", 0, 1)), bunker: at(P("Reichstag", 0.4, -0.7)), lvi: at(P("Reichstag", 1, -0.3)), a9: at(P("Beelitz", 2, 0), "routed"), a12: at(P("Beelitz", -3, 1)), ga8: at(L(52.5, 13.4)), gta1: at(L(52.495, 13.35)), a5s: at(L(52.515, 13.43)), gta3: at(L(52.49, 13.3)) },
      fronts: { main: f7 },
      areas: { berlin: area("b", [[52.535, 13.3], [52.53, 13.4], [52.515, 13.42], [52.5, 13.4], [52.5, 13.33], [52.515, 13.28]], "Berlin"), halbe: null },
      arrows: [arrow("a", "attack", P("Reichstag", 0, 2.5), P("Reichstag", 0, 0.3))],
    },
    {
      t: "1945-05-02T12:00",
      phase: 2,
      title: "Surrender",
      caption: "Weidling surrendered the Berlin garrison to Chuikov on 2 May. The 12th Army, with the 9th Army's survivors and many civilians, withdrew to the Elbe and crossed to surrender to the Americans. Losses in the battle were very heavy on all sides, including among Berlin's civilians; the figures are disputed.",
      units: { lvi: at(P("Reichstag", 1, -0.3), "surrendered"), bunker: at(P("Reichstag", 0.4, -0.7), "gone"), a9: at(L(52.3, 12.5), "gone"), a12: at(L(52.35, 12.45), "gone"), ga8: at(L(52.49, 13.4)), a3s: at(P("Reichstag", 0, 1.2)), gta4: at(L(52.3, 12.7)) },
      fronts: { main: f8 },
      areas: { berlin: null },
      arrows: [arrow("b", "retreat", L(52.3, 12.9), L(52.35, 12.45))],
    },
  ];

  // Story camera: centre and zoom for close-up events.
  const VIEWS = {1: [[52.5, 14.45], 2.2], 2: [[52.2, 14.3], 1.4], 5: [[52.38, 13.3], 1.7], 6: [[52.3, 13.35], 1.9], 7: [[52.51, 13.37], 4], 8: [[52.45, 13.1], 1.6]};
  for (const [i, [c, zoom]] of Object.entries(VIEWS)) events[i].view = { center: P(c), zoom };

  return {
    note: "Positions are approximate, generalised from the maps in Antony Beevor, Berlin: The Downfall 1945 (2002) and Tony Le Tissier, Zhukov at the Oder (1996). Only fronts, armies and a few corps are shown; the front line is simplified, and after 25 April the line shown is the outer Soviet line facing west.",
    scope: "operational",
    clock: "day",
    labels: [
      { text: "Oder", at: L(52.75, 14.3), kind: "river", rotate: -70 },
      { text: "Neisse", at: L(51.62, 14.78), kind: "river", rotate: -80 },
      { text: "Spree", at: L(52.0, 14.15), kind: "river" },
      { text: "Havel", at: L(52.62, 13.12), kind: "river", rotate: -70 },
      { text: "Seelow Heights", at: L(52.5, 14.28), kind: "ridge", rotate: -70 },
    ],
    units,
    events,
  };
}
