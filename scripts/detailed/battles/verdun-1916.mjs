// Battle of Verdun, 21 February – 18 December 1916.
// Side a = France, side b = German Empire. Front lines generalised from the maps in
// Alistair Horne, The Price of Glory: Verdun 1916 (1962) and the French official history
// (Les Armées françaises dans la Grande Guerre, tome IV).
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "verdun-1916",
  bbox: [5.05, 48.98, 5.75, 49.36],
  places: [
    ["Verdun", "Verdun, Meuse", "city", "below"],
    ["Fort Douaumont", "Fort de Douaumont", "point", "right"],
    ["Fort Vaux", [49.2008, 5.4705], "point", "right"],
    ["Fort Souville", "Fort de Souville", "point", "left"],
    ["Fleury", "Fleury-devant-Douaumont", "village", "left"],
    ["Bois des Caures", "Bois des Caures", "point", "right"],
    ["Samogneux", "Samogneux", "village", "left"],
    ["Mort-Homme", [49.2395, 5.2585], "point", "above"],
    ["Hill 304", "Cote 304, Esnes-en-Argonne", "point", "left"],
    ["Avocourt", "Avocourt", "village", "left"],
    ["Ornes", "Ornes, Meuse", "village", "right"],
    ["Bezonvaux", "Bezonvaux", "village", "right"],
    ["Louvemont", "Louvemont-Côte-du-Poivre", "village", "above"],
    ["Étain", "Étain", "town", "right"],
    ["Souilly", "Souilly", "village", "left"],
    ["Dugny", "Dugny-sur-Meuse", "village", "right"],
    ["Les Éparges", "Les Éparges", "village", "right"],
    ["Charny", "Charny-sur-Meuse", "village", "left"],
    ["Consenvoye", "Consenvoye", "village", "right"],
  ],
  relief: { exaggerate: 5 },
};

export function build(P) {
  const F = (...pts) => pts.map(([a, b]) => P([a, b]));
  const L = (a, b) => P([a, b]);

  const units = [
    u("fr72", "a", "French 72nd Infantry Division", "inf", "div", { short: "72nd Div", commander: "Gen. Bapst", info: "Reservists holding the woods north of Verdun on the east bank of the Meuse when the attack fell on them." }),
    u("driant", "a", "56th and 59th Chasseur Battalions", "inf", "bn", { short: "Driant's chasseurs", commander: "Lt Col Émile Driant", info: "Held the Bois des Caures for two days. Driant, a deputy who had warned that the Verdun defences were too weak, was killed there on 22 February." }),
    u("fr20", "a", "French XX Corps", "inf", "corps", { short: "XX Corps", commander: "Gen. Maurice Balfourier", info: "Rushed to Verdun and thrown into the line as the front gave way on 25–26 February." }),
    u("fr2a", "a", "French Second Army", "hq", "army", { short: "2nd Army HQ", commander: "Philippe Pétain, then Robert Nivelle (from 1 May)", info: "Pétain took over at Verdun on 25 February, organised the artillery and kept the single road to Bar-le-Duc, the Voie Sacrée, open day and night. He rotated divisions through the battle." }),
    u("vaux", "a", "Garrison of Fort Vaux", "inf", "bn", { short: "Fort Vaux", commander: "Maj. Sylvain-Eugène Raynal", info: "Held out for a week in the corridors of the fort, fighting at barricades. It surrendered on 7 June when the water ran out." }),
    u("fr5", "a", "French 5th Infantry Division", "inf", "div", { short: "5th Div", commander: "Charles Mangin", info: "Mangin's attack on Fort Douaumont on 22 May briefly reached the fort but was driven back." }),
    u("fr38", "a", "French 38th Infantry Division", "inf", "div", { short: "38th Div", commander: "Gen. Guyot de Salins", info: "Its Moroccan Colonial Infantry Regiment (RICM) retook Fort Douaumont on 24 October." }),
    u("fr_west", "a", "French troops on the west bank", "inf", null, { short: "West bank", info: "Defended the Mort-Homme and Hill 304, which overlooked the Meuse valley, from March to May." }),
    u("g7r", "b", "German VII Reserve Corps", "inf", "corps", { short: "VII Res Corps", commander: "Hans von Zwehl", info: "Attacked on the right of the offensive, along the east bank of the Meuse." }),
    u("g18", "b", "German XVIII Corps", "inf", "corps", { short: "XVIII Corps", info: "Attacked in the centre, through the Bois des Caures." }),
    u("g3", "b", "German III Corps", "inf", "corps", { short: "III Corps", commander: "Ewald von Lochow", info: "Brandenburg corps that attacked on the left. Its 24th Infantry Regiment took Fort Douaumont." }),
    u("g24", "b", "24th (Brandenburg) Infantry Regiment", "inf", "regt", { short: "24th Regt", info: "On 25 February a small party of this regiment entered Fort Douaumont, which had been stripped of most of its guns and was held by only a handful of men, and took it without a fight." }),
    u("g6r", "b", "German VI Reserve Corps", "inf", "corps", { short: "VI Res Corps", info: "Led the attacks on the west bank, against the Mort-Homme and Hill 304, from March." }),
    u("galp", "b", "Alpine Corps", "mtn", "corps", { short: "Alpine Corps", commander: "Konrad Krafft von Dellmensingen", info: "Elite mountain troops that took Fleury in the June offensive." }),
    u("g5r", "b", "German V Reserve Corps", "inf", "corps", { short: "V Res Corps", info: "Attacked across the Woëvre plain towards the Meuse heights and Fort Vaux." }),
  ];

  const west0 = [[49.18, 5.07], [49.22, 5.13], [49.26, 5.21], [49.28, 5.28], [49.29, 5.315]];
  const west4 = [[49.18, 5.07], [49.22, 5.13], [49.25, 5.21], [49.25, 5.27], [49.245, 5.31]];
  const west5 = [[49.18, 5.07], [49.2, 5.13], [49.22, 5.2], [49.228, 5.25], [49.222, 5.29], [49.215, 5.305]];
  const woevre0 = [[49.25, 5.47], [49.21, 5.57], [49.15, 5.62], [49.08, 5.66], [48.99, 5.69]];
  const woevre3 = [[49.2, 5.5], [49.17, 5.53], [49.1, 5.57], [49.05, 5.6], [48.99, 5.62]];
  const front = (west, east) => F(...west, ...east);

  const f0 = front(west0, [[49.29, 5.36], [49.28, 5.4], [49.27, 5.44], ...woevre0]);
  const f1 = front(west0, [[49.283, 5.355], [49.275, 5.4], [49.266, 5.44], ...woevre0]);
  const f2 = front(west0, [[49.27, 5.33], [49.265, 5.38], [49.258, 5.43], ...woevre0]);
  const f3 = front(west0, [[49.258, 5.335], [49.24, 5.33], [49.232, 5.37], [49.222, 5.4], [49.214, 5.44], [49.208, 5.47], ...woevre3]);
  const f4 = front(west4, [[49.235, 5.335], [49.228, 5.37], [49.222, 5.4], [49.214, 5.44], [49.205, 5.47], ...woevre3]);
  const f5 = front(west5, [[49.226, 5.36], [49.212, 5.415], [49.21, 5.44], [49.2, 5.465], [49.19, 5.49], ...woevre3]);
  const f6 = front(west5, [[49.226, 5.36], [49.21, 5.41], [49.205, 5.44], [49.194, 5.456], [49.185, 5.48], ...woevre3.slice(1)]);
  const f7 = front(west5, [[49.226, 5.36], [49.206, 5.4], [49.198, 5.425], [49.19, 5.445], [49.184, 5.462], [49.178, 5.485], ...woevre3.slice(1)]);
  const f8 = front(west5, [[49.226, 5.36], [49.206, 5.4], [49.195, 5.42], [49.19, 5.435], [49.184, 5.455], [49.178, 5.48], ...woevre3.slice(1)]);
  const f9 = front(west5, [[49.226, 5.36], [49.218, 5.4], [49.222, 5.43], [49.215, 5.45], [49.2, 5.462], [49.19, 5.485], ...woevre3.slice(1)]);
  const f10 = front(west5, [[49.226, 5.36], [49.222, 5.43], [49.212, 5.46], [49.205, 5.48], [49.19, 5.51], ...woevre3.slice(1)]);
  const f11 = front(west5, [[49.24, 5.33], [49.24, 5.38], [49.236, 5.4], [49.232, 5.44], [49.226, 5.47], [49.21, 5.5], ...woevre3.slice(1)]);

  const events = [
    {
      t: "1916-02-20T12:00",
      title: "The salient",
      caption: "Verdun sat in a salient ringed by forts on the heights above the Meuse. Many of the forts' guns had been removed in 1915 for use elsewhere. Falkenhayn planned to attack here and, by his later account, to bleed the French army white. Snow delayed the attack for over a week.",
      units: {
        fr72: at(L(49.27, 5.37)), driant: at(P("Bois des Caures", 0, -0.6)), fr_west: at(L(49.24, 5.2)), fr2a: at(P("Souilly", 0, 1.5)),
        g7r: at(L(49.31, 5.35)), g18: at(L(49.305, 5.42)), g3: at(L(49.29, 5.48)), g5r: at(L(49.2, 5.66)), g6r: at(L(49.29, 5.2)),
      },
      fronts: { main: f0 },
    },
    {
      t: "1916-02-21T16:00",
      phase: 0,
      title: "The bombardment",
      caption: "From early morning German guns of every calibre shelled the French positions for hours on end. In the afternoon infantry moved forward, probing with patrols and flamethrowers; the main assault came the following days.",
      units: { g7r: at(L(49.295, 5.36)), g18: at(L(49.29, 5.41)), g3: at(L(49.28, 5.46)) },
      fronts: { main: f1 },
      arrows: [
        arrow("b", "attack", L(49.31, 5.36), L(49.28, 5.37)),
        arrow("b", "attack", L(49.305, 5.41), L(49.276, 5.405)),
        arrow("b", "attack", L(49.3, 5.46), L(49.27, 5.45)),
      ],
    },
    {
      t: "1916-02-22T18:00",
      phase: 0,
      title: "Bois des Caures",
      caption: "Driant's chasseurs held out in the Bois des Caures until they were nearly surrounded; Driant was killed while falling back. Haumont village fell. The French front on the east bank was giving way.",
      units: { driant: at(P("Bois des Caures", -1, -2.5), "routed"), fr72: at(L(49.262, 5.36)), g18: at(L(49.272, 5.405)), g7r: at(L(49.28, 5.355)) },
      fronts: { main: f2 },
      arrows: [arrow("b", "attack", L(49.285, 5.41), L(49.262, 5.405)), arrow("b", "attack", L(49.29, 5.37), L(49.268, 5.355))],
    },
    {
      t: "1916-02-25T17:00",
      phase: 0,
      title: "Douaumont falls",
      caption: "Fort Douaumont, the largest of the forts, was taken almost without a fight by a small party of the 24th Brandenburg Regiment. The French withdrew from the Woëvre plain to the heights. That night Pétain was given command; XX Corps arrived to stop the advance.",
      units: {
        g24: at(P("Fort Douaumont", 0.5, 0.8)), g3: at(L(49.225, 5.47)), g18: at(L(49.235, 5.41)), g7r: at(L(49.25, 5.35)), g5r: at(L(49.19, 5.56)),
        fr20: at(L(49.205, 5.4)), fr72: at(L(49.23, 5.33), "routed"), driant: at(L(49.24, 5.38), "gone"), fr2a: at(P("Souilly", 0, 1.5)),
      },
      fronts: { main: f3 },
      arrows: [arrow("b", "attack", L(49.24, 5.45), P("Fort Douaumont", 0, 0.3)), arrow("a", "move", P("Verdun", 2, 1), L(49.2, 5.4))],
    },
    {
      t: "1916-03-06T12:00",
      phase: 1,
      title: "The west bank",
      caption: "French guns on the west bank were firing into the flank of the German advance. The Germans widened the attack across the Meuse, against the ridge of the Mort-Homme and Hill 304. Supplies and fresh divisions reached Verdun by the Voie Sacrée from Bar-le-Duc.",
      units: { g6r: at(L(49.255, 5.24)), fr_west: at(L(49.235, 5.22)), fr72: at(L(49.21, 5.32), "gone"), g24: at(P("Fort Douaumont", 0.5, 0.8), "gone") },
      fronts: { main: f4 },
      arrows: [
        arrow("b", "attack", L(49.28, 5.29), L(49.255, 5.27)),
        arrow("b", "attack", L(49.27, 5.22), L(49.245, 5.24)),
        arrow("a", "move", P("Souilly", 0, -1), P("Souilly", 4, 6), P("Verdun", -1, -3)),
      ],
    },
    {
      t: "1916-05-29T12:00",
      phase: 1,
      title: "Mort-Homme and Hill 304",
      caption: "After weeks of attack and counter-attack, Hill 304 fell in early May and the crest of the Mort-Homme by the end of the month. On the east bank, Mangin's attempt to retake Fort Douaumont on 22 May failed. Nivelle had replaced Pétain at the head of the Second Army on 1 May.",
      units: {
        g6r: at(L(49.236, 5.24)), fr_west: at(L(49.21, 5.23)), fr5: at(L(49.208, 5.43)), g3: at(L(49.218, 5.46)), g18: at(L(49.225, 5.4)), g7r: at(L(49.245, 5.35)),
        fr20: at(L(49.2, 5.39), "gone"),
      },
      fronts: { main: f5 },
      arrows: [arrow("a", "attack", L(49.198, 5.43), P("Fort Douaumont", 0, -0.2))],
    },
    {
      t: "1916-06-07T12:00",
      phase: 1,
      title: "Fort Vaux surrenders",
      caption: "Germans reached the roof of Fort Vaux on 2 June and fought the garrison underground for a week. With no water left, Major Raynal surrendered on 7 June; the German Crown Prince honoured the defence by presenting him with a sword.",
      units: { vaux: at(P("Fort Vaux", 0, -0.3), "surrendered"), g5r: at(L(49.2, 5.5)), fr5: at(L(49.2, 5.43), "gone") },
      fronts: { main: f6 },
      arrows: [arrow("b", "attack", L(49.21, 5.49), P("Fort Vaux", 0.3, 0))],
    },
    {
      t: "1916-06-23T12:00",
      phase: 1,
      title: "Fleury",
      caption: "After a bombardment with a new diphosgene ('Green Cross') gas shell, the Alpine Corps and Bavarian troops took the Thiaumont work and the village of Fleury, close to the last ridge before Verdun.",
      units: { galp: at(P("Fleury", 0.8, 0.8)), vaux: at(P("Fort Vaux"), "gone"), g5r: at(L(49.19, 5.49)) },
      fronts: { main: f7 },
      arrows: [arrow("b", "attack", L(49.218, 5.43), P("Fleury", 0.3, 0.2))],
    },
    {
      t: "1916-07-12T12:00",
      phase: 1,
      title: "Souville: the high-water mark",
      caption: "A last German attack reached the slopes below Fort Souville, within sight of Verdun, and was thrown back. With the Allied offensive on the Somme under way since 1 July, Falkenhayn went over to the defensive at Verdun.",
      units: { galp: at(P("Fort Souville", 0.5, 1)), g3: at(L(49.205, 5.455)) },
      fronts: { main: f8 },
      arrows: [arrow("b", "attack", L(49.2, 5.43), P("Fort Souville", 0.2, 0.4)), arrow("a", "attack", P("Fort Souville", -0.8, -1), P("Fort Souville", -0.2, 0))],
    },
    {
      t: "1916-10-24T15:00",
      phase: 2,
      title: "Douaumont retaken",
      caption: "Under Nivelle and Mangin the French prepared a methodical attack, with a creeping barrage and heavy railway guns that smashed the forts. In fog on 24 October they retook in hours much of the ground lost since February, and the RICM entered Fort Douaumont.",
      units: { fr38: at(P("Fort Douaumont", -0.5, -0.8)), galp: at(L(49.21, 5.43), "gone"), g3: at(L(49.225, 5.46)), g18: at(L(49.232, 5.41)) },
      fronts: { main: f9 },
      arrows: [
        arrow("a", "attack", P("Fleury", 0, -1), P("Fort Douaumont", -0.3, -0.5)),
        arrow("a", "attack", L(49.19, 5.4), L(49.215, 5.405)),
        arrow("a", "attack", L(49.188, 5.455), L(49.198, 5.47)),
      ],
    },
    {
      t: "1916-11-02T12:00",
      phase: 2,
      title: "Fort Vaux evacuated",
      caption: "Under French fire, the Germans blew up parts of Fort Vaux and abandoned it; French troops reoccupied it on 2 November.",
      units: { g5r: at(L(49.21, 5.5)), fr38: at(P("Fort Douaumont", -0.3, -0.6)) },
      fronts: { main: f10 },
      arrows: [arrow("a", "attack", L(49.19, 5.455), P("Fort Vaux", 0, 0.2))],
    },
    {
      t: "1916-12-18T12:00",
      phase: 2,
      title: "The December offensive",
      caption: "A final French attack from 15 December took Louvemont, Bezonvaux and the Côte du Poivre. The front on the east bank was back close to where it had stood on 24 February. Each side lost hundreds of thousands of men killed, wounded or missing at Verdun; totals vary between sources.",
      units: { fr38: at(L(49.232, 5.42)), g3: at(L(49.245, 5.46)), g18: at(L(49.25, 5.4)), g7r: at(L(49.26, 5.35)), g5r: at(L(49.22, 5.53)) },
      fronts: { main: f11 },
      arrows: [arrow("a", "attack", L(49.22, 5.4), P("Louvemont", 0, 0.3)), arrow("a", "attack", L(49.212, 5.46), P("Bezonvaux", 0, 0.2))],
    },
  ];

  // Story camera: centre and zoom for close-up events.
  const VIEWS = {2: [[49.26, 5.39], 2.2], 3: [[49.225, 5.42], 1.8], 4: [[49.235, 5.27], 1.8], 5: [[49.225, 5.33], 1.6], 6: [[49.2, 5.46], 2.6], 7: [[49.2, 5.43], 2.6], 8: [[49.195, 5.43], 2.6], 9: [[49.21, 5.43], 2.2], 10: [[49.205, 5.45], 2.2], 11: [[49.22, 5.42], 1.6]};
  for (const [i, [c, zoom]] of Object.entries(VIEWS)) events[i].view = { center: P(c), zoom };

  return {
    note: "Front lines are approximate, generalised from the maps in Alistair Horne, The Price of Glory: Verdun 1916 (1962) and the French official history. Ten months of fighting are shown in twelve steps; the lines between them moved back and forth many times.",
    scope: "tactical",
    clock: "day",
    labels: [
      { text: "Meuse", at: L(49.17, 5.375), kind: "river", rotate: -75 },
      { text: "WOËVRE", at: L(49.13, 5.66), kind: "region" },
      { text: "Côte du Poivre", at: L(49.225, 5.37), kind: "ridge" },
      { text: "Voie Sacrée", at: L(49.07, 5.3), kind: "region", rotate: -60 },
    ],
    units,
    events,
  };
}
