// First Battle of the Marne, 5–12 September 1914.
// Side a = France and Britain, side b = German Empire. Army positions generalised
// from Holger H. Herwig, The Marne, 1914 (2009) and Sewell Tyng, The Campaign of the Marne 1914 (1935).
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "marne-1914",
  bbox: [1.9, 48.3, 5.6, 49.75],
  places: [
    ["Paris", "Paris, France", "capital"],
    ["Meaux", "Meaux", "town", "left"],
    ["Nanteuil", "Nanteuil-le-Haudouin", "village", "above"],
    ["Senlis", "Senlis, Oise", "town", "left"],
    ["Compiègne", "Compiègne", "town", "above"],
    ["Soissons", "Soissons", "town", "above"],
    ["La Ferté-sous-Jouarre", "La Ferté-sous-Jouarre", "village", "below"],
    ["Coulommiers", "Coulommiers", "town", "below"],
    ["Château-Thierry", "Château-Thierry", "town", "above"],
    ["Montmirail", "Montmirail, Marne", "village", "below"],
    ["Provins", "Provins", "town", "below"],
    ["Sézanne", "Sézanne", "town", "below"],
    ["Fère-Champenoise", "Fère-Champenoise", "village", "below"],
    ["Épernay", "Épernay", "town", "above"],
    ["Reims", "Reims", "city", "above"],
    ["Châlons", "Châlons-en-Champagne", "town", "right"],
    ["Vitry-le-François", "Vitry-le-François", "town", "below"],
    ["Sainte-Menehould", "Sainte-Menehould", "village", "above"],
    ["Bar-le-Duc", "Bar-le-Duc", "town", "below"],
    ["Verdun", "Verdun, Meuse", "town", "right"],
    ["Melun", "Melun", "town", "left"],
    ["Craonne", "Craonne", "village", "above"],
  ],
  relief: { exaggerate: 3.2 },
};

export function build(P) {
  const F = (...pts) => pts.map(([a, b]) => P([a, b]));
  const L = (a, b) => P([a, b]);

  const units = [
    u("fr6", "a", "French Sixth Army", "inf", "army", { short: "6th Army", commander: "Michel-Joseph Maunoury", info: "Formed from reserve and colonial divisions north-east of Paris. Its attack on the Ourcq struck the open flank of the German First Army." }),
    u("paris", "a", "Paris garrison", "hq", null, { short: "Gallieni", commander: "Joseph Gallieni", info: "As military governor of Paris, Gallieni urged the attack on Kluck's flank and sent reinforcements forward from the city." }),
    u("fr7", "a", "French 7th Infantry Division", "inf", "div", { short: "7th Div", info: "Part of it was carried to the front on the night of 7–8 September in requisitioned Paris taxis, the famous 'taxis of the Marne'; most of the division travelled by rail." }),
    u("bef", "a", "British Expeditionary Force", "inf", "army", { short: "BEF", commander: "Sir John French", info: "After the long retreat from Mons, the BEF advanced slowly into the gap between the German First and Second Armies." }),
    u("fr5", "a", "French Fifth Army", "inf", "army", { short: "5th Army", commander: "Louis Franchet d'Espèrey", info: "Franchet d'Espèrey had replaced Lanrezac on 3 September. His army attacked the right of Bülow's Second Army." }),
    u("fr9", "a", "French Ninth Army", "inf", "army", { short: "9th Army", commander: "Ferdinand Foch", info: "Newly formed. It held the marshes of Saint-Gond and the ground east of them against heavy German attacks." }),
    u("fr4", "a", "French Fourth Army", "inf", "army", { short: "4th Army", commander: "Fernand de Langle de Cary", info: "Fought around Vitry-le-François." }),
    u("fr3", "a", "French Third Army", "inf", "army", { short: "3rd Army", commander: "Maurice Sarrail", info: "Held the hinge of the front west of Verdun." }),
    u("g1", "b", "German First Army", "inf", "army", { short: "1st Army", commander: "Alexander von Kluck", info: "The outer wing of the German advance. Instead of passing west of Paris it turned south-east, past the city, and then swung back north to meet the threat on the Ourcq." }),
    u("g4r", "b", "IV Reserve Corps", "inf", "corps", { short: "IV Res Corps", commander: "Hans von Gronau", info: "Left to guard the First Army's flank north-east of Paris. It met the French Sixth Army on 5 September." }),
    u("gcav", "b", "Cavalry screen (I and II Cavalry Corps)", "cav", "corps", { short: "Cavalry", info: "Cavalry and a few infantry units were all that covered the widening gap between the First and Second Armies." }),
    u("g2", "b", "German Second Army", "inf", "army", { short: "2nd Army", commander: "Karl von Bülow", info: "With its right flank exposed by the gap, Bülow ordered a retreat on 9 September." }),
    u("g3", "b", "German Third Army", "inf", "army", { short: "3rd Army", commander: "Max von Hausen", info: "Attacked Foch's Ninth Army, including a dawn bayonet attack on 8 September." }),
    u("g4", "b", "German Fourth Army", "inf", "army", { short: "4th Army", commander: "Duke Albrecht of Württemberg", info: "Attacked around Vitry-le-François." }),
    u("g5", "b", "German Fifth Army", "inf", "army", { short: "5th Army", commander: "Crown Prince Wilhelm", info: "Attacked towards Revigny and Bar-le-Duc, west of Verdun." }),
  ];

  const east = F([48.7, 4.25], [48.72, 4.6], [48.8, 4.92], [48.96, 5.08], [49.12, 5.22], [49.26, 5.33], [49.33, 5.6]);
  const f0 = F([49.24, 2.78], [49.08, 2.84], [48.96, 2.94], [48.8, 3.05], [48.67, 3.25], [48.66, 3.55], [48.69, 3.82], ...[[48.7, 4.25]]).concat(east.slice(1));
  const f2 = F([49.24, 2.84], [49.1, 2.92], [48.99, 2.98], [48.88, 3.1], [48.78, 3.26], [48.7, 3.5], [48.71, 3.82], [48.7, 4.25]).concat(east.slice(1));
  const f3 = F([49.25, 2.88], [49.13, 2.92], [49.02, 3.0], [48.95, 3.2], [48.85, 3.36], [48.78, 3.56], [48.75, 3.82], [48.71, 4.25]).concat(east.slice(1));
  const f4 = F([49.25, 2.92], [49.12, 2.95], [49.02, 3.05], [49.0, 3.25], [48.92, 3.45], [48.86, 3.62], [48.72, 3.9], [48.68, 4.1], [48.7, 4.4], [48.72, 4.6], [48.82, 4.95], [48.98, 5.1], [49.14, 5.22], [49.27, 5.36], [49.33, 5.6]);
  const f5 = F([49.24, 2.83], [49.1, 2.91], [49.03, 3.02], [49.08, 3.2], [49.06, 3.4], [48.95, 3.6], [48.82, 3.85], [48.71, 3.98], [48.69, 4.2], [48.72, 4.6], [48.82, 4.95], [48.98, 5.1], [49.14, 5.22], [49.27, 5.36], [49.33, 5.6]);
  const f6 = F([49.36, 2.95], [49.28, 3.15], [49.17, 3.45], [49.1, 3.75], [49.0, 4.1], [48.9, 4.4], [48.86, 4.7], [48.95, 5.0], [49.1, 5.15], [49.26, 5.36], [49.33, 5.6]);
  const f7 = F([49.47, 2.95], [49.43, 3.33], [49.45, 3.78], [49.31, 4.05], [49.21, 4.4], [49.16, 4.75], [49.2, 4.98], [49.25, 5.2], [49.26, 5.38], [49.33, 5.6]);

  const events = [
    {
      t: "1914-09-05T08:00",
      title: "Kluck passes Paris",
      caption: "After a month of retreat, the Allied armies stood south of the Marne. The German First Army, the outer wing of the invasion, had turned south-east and was marching past the eastern side of Paris, its flank guarded by a single reserve corps. Joffre ordered a general counter-offensive for 6 September.",
      units: {
        fr6: at(L(49.05, 2.7)), paris: at(P("Paris")), bef: at(L(48.72, 2.85)), fr5: at(L(48.6, 3.4)), fr9: at(L(48.67, 3.88)), fr4: at(L(48.66, 4.55)), fr3: at(L(48.88, 5.2)),
        g1: at(L(48.84, 3.16)), g4r: at(L(49.04, 2.9)), gcav: at(L(48.74, 3.08)), g2: at(L(48.8, 3.65)), g3: at(L(48.82, 4.15)), g4: at(L(48.8, 4.62)), g5: at(L(48.98, 5.0)),
      },
      fronts: { main: f0 },
    },
    {
      t: "1914-09-05T13:00",
      phase: 0,
      title: "First shots on the Ourcq",
      caption: "Moving east into position, the French Sixth Army ran into Gronau's IV Reserve Corps on the hills north of Meaux. Gronau attacked first, then fell back towards the Ourcq that night. The writer Charles Péguy, a lieutenant, was killed in the fighting near Villeroy.",
      units: { fr6: at(L(49.05, 2.79)), g4r: at(L(49.04, 2.88)) },
      arrows: [arrow("a", "attack", L(49.04, 2.66), L(49.05, 2.77)), arrow("b", "attack", L(49.04, 2.92), L(49.04, 2.84))],
    },
    {
      t: "1914-09-06T12:00",
      phase: 0,
      title: "Joffre's offensive",
      caption: "Along the whole front the Allied armies turned and attacked. Joffre's order of the day told troops who could no longer advance to hold their ground at any cost. To meet the Sixth Army, Kluck began pulling corps back north across the Marne, opening a gap between his army and Bülow's.",
      units: {
        fr6: at(L(49.07, 2.86)), g4r: at(L(49.08, 2.98)), g1: at(L(48.95, 3.12)), bef: at(L(48.76, 2.97)), fr5: at(L(48.66, 3.47)), fr9: at(L(48.72, 3.88)), g2: at(L(48.79, 3.66)),
      },
      fronts: { main: f2 },
      arrows: [
        arrow("a", "attack", L(49.06, 2.8), L(49.08, 2.93)),
        arrow("b", "move", L(48.85, 3.12), L(48.98, 3.08), L(49.08, 3.02)),
        arrow("a", "attack", L(48.62, 3.43), L(48.72, 3.52)),
        arrow("b", "attack", L(48.82, 4.12), L(48.73, 4.0)),
      ],
    },
    {
      t: "1914-09-07T22:00",
      phase: 0,
      title: "The taxis of the Marne",
      caption: "Kluck shifted more corps north and threatened to overwhelm the Sixth Army. Gallieni sent reinforcements from Paris, part of them carried overnight in requisitioned taxis to Nanteuil-le-Haudouin. Behind Kluck's back, only cavalry now covered the gap, and the BEF and the French Fifth Army began moving into it.",
      units: {
        fr7: at(P("Nanteuil", 1, -2)), fr6: at(L(49.1, 2.88)), g1: at(L(49.08, 3.05)), g4r: at(L(49.16, 3.0)), gcav: at(L(48.95, 3.25)), bef: at(L(48.81, 3.05)), fr5: at(L(48.74, 3.5)), g2: at(L(48.82, 3.7)),
      },
      fronts: { main: f3 },
      arrows: [
        arrow("a", "move", P("Paris", 3, 3), L(49.02, 2.65), P("Nanteuil", 0, -3)),
        arrow("b", "move", L(48.88, 3.2), L(49.0, 3.15), L(49.07, 3.08)),
        arrow("a", "move", L(48.75, 2.98), L(48.83, 3.12)),
      ],
    },
    {
      t: "1914-09-08T12:00",
      phase: 1,
      title: "Into the gap",
      caption: "The BEF crossed the Petit Morin and pushed towards the Marne. Franchet d'Espèrey's Fifth Army attacked Bülow's open right wing near Montmirail. To the east, the German Second and Third Armies drove Foch's Ninth Army back from the marshes of Saint-Gond, but could not break it.",
      units: { bef: at(L(48.91, 3.17)), fr5: at(L(48.85, 3.56)), g2: at(L(48.86, 3.77)), fr9: at(L(48.69, 3.92)), g3: at(L(48.75, 4.06)), gcav: at(L(49.0, 3.27)) },
      fronts: { main: f4 },
      arrows: [
        arrow("a", "attack", L(48.82, 3.08), L(48.92, 3.2), L(48.99, 3.24)),
        arrow("a", "attack", L(48.76, 3.52), L(48.86, 3.6)),
        arrow("b", "attack", L(48.8, 4.1), L(48.72, 4.0), L(48.68, 3.95)),
      ],
    },
    {
      t: "1914-09-09T14:00",
      phase: 2,
      title: "The order to retreat",
      caption: "Kluck had nearly broken the Sixth Army, but the BEF was now crossing the Marne behind him. Lieutenant-Colonel Richard Hentsch, sent by Moltke to the army headquarters, found Bülow ready to retreat. The Second Army began falling back, and the First Army had to follow.",
      units: { bef: at(L(49.0, 3.2)), fr5: at(L(48.94, 3.6)), g1: at(L(49.12, 2.97)), fr6: at(L(49.12, 2.86)), g2: at(L(48.93, 3.86)), fr9: at(L(48.7, 4.0)), g3: at(L(48.75, 4.12)) },
      fronts: { main: f5 },
      arrows: [
        arrow("a", "attack", L(48.93, 3.15), L(49.03, 3.22), L(49.08, 3.25)),
        arrow("b", "retreat", L(48.92, 3.82), L(49.05, 3.88)),
      ],
    },
    {
      t: "1914-09-11T12:00",
      phase: 2,
      title: "Retreat to the Aisne",
      caption: "The German armies fell back across the Marne, and on 11 September Moltke ordered the Third, Fourth and Fifth Armies to conform. The Allied pursuit was slow, held back by exhaustion and rain.",
      units: {
        g1: at(L(49.3, 3.15)), g4r: at(L(49.32, 3.05), "gone"), g2: at(L(49.16, 3.8)), g3: at(L(49.05, 4.25)), g4: at(L(48.96, 4.7)), g5: at(L(49.1, 5.05)), gcav: at(L(49.25, 3.4)),
        bef: at(L(49.2, 3.36)), fr5: at(L(49.08, 3.72)), fr6: at(L(49.22, 3.0)), fr9: at(L(48.95, 4.12)), fr4: at(L(48.86, 4.62)), fr3: at(L(49.0, 5.12)), fr7: at(L(49.18, 2.95)),
      },
      fronts: { main: f6 },
      arrows: [
        arrow("b", "retreat", L(49.1, 3.05), L(49.28, 3.12)),
        arrow("b", "retreat", L(48.95, 3.86), L(49.13, 3.82)),
        arrow("b", "retreat", L(48.8, 4.2), L(49.02, 4.25)),
        arrow("b", "retreat", L(48.82, 4.65), L(48.94, 4.7)),
      ],
    },
    {
      t: "1914-09-13T12:00",
      phase: 2,
      title: "The line of the Aisne",
      caption: "The Germans halted on the heights north of the Aisne, around the Chemin des Dames, and dug in. Allied attacks there failed. The plan to defeat France in a single campaign had failed; Moltke was replaced by Falkenhayn, and the war of trenches began.",
      units: {
        g1: at(L(49.48, 3.15)), g2: at(L(49.45, 3.75)), g3: at(L(49.3, 4.25)), g4: at(L(49.26, 4.75)), g5: at(L(49.3, 5.12)), gcav: at(L(49.45, 3.45), "gone"),
        bef: at(L(49.38, 3.5)), fr5: at(L(49.33, 3.95)), fr6: at(L(49.39, 3.0)), fr9: at(L(49.15, 4.3)), fr4: at(L(49.1, 4.7)), fr3: at(L(49.12, 5.16)), fr7: at(L(49.38, 2.9), "gone"), paris: at(P("Paris"), "gone"),
      },
      fronts: { main: f7 },
    },
  ];

  // Story camera: centre and zoom for close-up events.
  const VIEWS = {1: [[49.05, 2.85], 2.6], 3: [[48.95, 3.1], 1.6], 4: [[48.85, 3.4], 1.5]};
  for (const [i, [c, zoom]] of Object.entries(VIEWS)) events[i].view = { center: P(c), zoom };

  return {
    note: "Army positions are approximate, generalised from Holger H. Herwig, The Marne, 1914 (2009) and Sewell Tyng, The Campaign of the Marne 1914 (1935). Only armies and a few corps are shown; the front line is simplified.",
    scope: "operational",
    clock: "day",
    labels: [
      { text: "Marne", at: L(48.98, 3.55), kind: "river", rotate: 10 },
      { text: "Ourcq", at: L(49.1, 3.08), kind: "river", rotate: -70 },
      { text: "Seine", at: L(48.45, 3.0), kind: "river", rotate: 20 },
      { text: "Aisne", at: L(49.4, 3.6), kind: "river" },
      { text: "Grand Morin", at: L(48.8, 3.25), kind: "river" },
      { text: "Marais de Saint-Gond", at: L(48.82, 3.88), kind: "region" },
      { text: "CHAMPAGNE", at: L(48.95, 4.3), kind: "region" },
      { text: "Argonne", at: L(49.15, 4.95), kind: "ridge", rotate: -70 },
    ],
    units,
    events,
  };
}
