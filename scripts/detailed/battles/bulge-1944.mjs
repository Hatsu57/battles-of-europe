// Battle of the Bulge (Ardennes offensive), 16 December 1944 – 25 January 1945.
// Side a = Allies, side b = Germany. Positions are generalised from the maps in
// Hugh M. Cole, The Ardennes: Battle of the Bulge (US Army in World War II, 1965)
// and Charles B. MacDonald, A Time for Trumpets (1985).
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "bulge-1944",
  bbox: [4.5, 49.45, 6.9, 50.85],
  places: [
    ["Liège", "Liège, Belgium", "city"],
    ["Namur", "Namur, Belgium", "city"],
    ["Luxembourg", "Ville de Luxembourg", "capital"],
    ["Dinant", "Dinant, Belgium", "town", "left"],
    ["Celles", "Celles, Houyet, Belgium", "village", "below"],
    ["Marche", "Marche-en-Famenne", "town", "left"],
    ["Hotton", "Hotton, Belgium", "village", "above"],
    ["Rochefort", "Rochefort, Namur, Belgium", "town", "left"],
    ["La Roche", "La Roche-en-Ardenne", "village", "below"],
    ["Manhay", "Manhay, Belgium", "village", "left"],
    ["Houffalize", "Houffalize", "town", "right"],
    ["Bastogne", "Bastogne", "town", "left"],
    ["Saint-Hubert", "Saint-Hubert, Belgium", "town", "left"],
    ["Neufchâteau", "Neufchâteau, Luxembourg, Belgium", "town", "left"],
    ["Arlon", "Arlon", "town", "left"],
    ["St. Vith", "Sankt Vith", "town", "right"],
    ["Vielsalm", "Vielsalm", "village", "below"],
    ["Stavelot", "Stavelot", "town", "right"],
    ["Trois-Ponts", "Trois-Ponts", "village", "left"],
    ["La Gleize", "La Gleize, Stoumont", "village", "above"],
    ["Malmedy", "Malmedy", "town", "right"],
    ["Spa", "Spa, Belgium", "town", "above"],
    ["Elsenborn", "Elsenborn, Bütgenbach", "village", "above"],
    ["Monschau", "Monschau", "town", "right"],
    ["Losheim", "Losheim, Hellenthal", "village", "right"],
    ["Prüm", "Prüm", "town", "right"],
    ["Clervaux", "Clervaux", "village", "right"],
    ["Wiltz", "Wiltz", "village", "right"],
    ["Ettelbruck", "Ettelbruck", "town", "left"],
    ["Echternach", "Echternach", "town", "right"],
    ["Bitburg", "Bitburg", "town", "right"],
    ["Assenois", "Assenois, Vaux-sur-Sûre", "ref"],
  ],
  relief: { exaggerate: 2.2 },
};

export function build(P) {
  const L = (lat, lng) => P([lat, lng]);

  const units = [
    // Allies
    u("us99", "a", "US 99th Infantry Division", "inf", "div", { short: "99th", commander: "Maj. Gen. Walter E. Lauer", info: "An inexperienced division holding the line from Monschau to the Losheim Gap. With the 2nd Division it fell back to the Elsenborn Ridge and held it." }),
    u("us2", "a", "US 2nd Infantry Division", "inf", "div", { short: "2nd", commander: "Maj. Gen. Walter M. Robertson", info: "Was attacking towards the Roer dams when the offensive began. It turned about, fought in the twin villages of Krinkelt and Rocherath, then held the Elsenborn Ridge." }),
    u("us106", "a", "US 106th Infantry Division", "inf", "div", { short: "106th", commander: "Maj. Gen. Alan W. Jones", info: "Newly arrived on the Schnee Eifel. Two of its regiments were surrounded and surrendered on 19 December." }),
    u("us28", "a", "US 28th Infantry Division", "inf", "div", { short: "28th", commander: "Maj. Gen. Norman D. Cota", info: "Spread thin along the Our. Its companies fought delaying actions in Clervaux, Wiltz and other villages, costing the 5th Panzer Army time on the road to Bastogne." }),
    u("us4", "a", "US 4th Infantry Division", "inf", "div", { short: "4th", commander: "Maj. Gen. Raymond O. Barton", info: "Held the southern shoulder of the breakthrough around Echternach." }),
    u("us7a", "a", "US 7th Armored Division", "armor", "div", { short: "7th Armd", commander: "Brig. Gen. Robert W. Hasbrouck", info: "Rushed to St. Vith, where it and other units held the road junction until 21 December, then withdrew across the Salm. It retook St. Vith on 23 January." }),
    u("us30", "a", "US 30th Infantry Division", "inf", "div", { short: "30th", commander: "Maj. Gen. Leland S. Hobbs", info: "Sent south to block Kampfgruppe Peiper; fought at Stavelot, Stoumont and La Gleize." }),
    u("us82", "a", "US 82nd Airborne Division", "para", "div", { short: "82nd Abn", commander: "Maj. Gen. James M. Gavin", info: "Trucked from France to Werbomont. Held the line of the Amblève and the Salm and kept open the escape route for the St. Vith defenders." }),
    u("us101", "a", "US 101st Airborne Division", "para", "div", { short: "101st Abn", commander: "Brig. Gen. Anthony C. McAuliffe (acting)", info: "Reached Bastogne on 18–19 December and, with Combat Command B of the 10th Armored Division and other units, held it while surrounded." }),
    u("us4a", "a", "US 4th Armored Division", "armor", "div", { short: "4th Armd", commander: "Maj. Gen. Hugh J. Gaffey", trail: true, info: "Part of Patton's III Corps attack from the south. Its lead tanks reached the Bastogne perimeter on 26 December." }),
    u("us2a", "a", "US 2nd Armored Division", "armor", "div", { short: "2nd Armd", commander: "Maj. Gen. Ernest N. Harmon", info: "Destroyed the spearhead of the 2nd Panzer Division around Celles on 25–26 December, then attacked south towards Houffalize in January." }),
    u("uk29", "a", "British 29th Armoured Brigade", "armor", "bde", { short: "29th Armd Bde", info: "Part of XXX Corps, guarding the Meuse crossings at Dinant." }),
    u("us11a", "a", "US 11th Armored Division", "armor", "div", { short: "11th Armd", commander: "Brig. Gen. Charles S. Kilburn", info: "New to combat; attacked west of Bastogne from 30 December. Its patrols met the 2nd Armored Division at Houffalize on 16 January." }),
    // Germany
    u("ss6", "b", "6th Panzer Army", "armor", "army", { short: "6th Pz Army", commander: "Sepp Dietrich", info: "Given the main effort: to cross the Meuse near Liège and drive on Antwerp. Held at the Elsenborn Ridge, it made the smallest gains. Later named 6th SS Panzer Army." }),
    u("peiper", "b", "Kampfgruppe Peiper (1st SS Panzer Division)", "armor", "regt", { short: "KG Peiper", commander: "Joachim Peiper", trail: true, info: "The armoured spearhead of the 6th Panzer Army. Its men murdered prisoners and civilians along its route, including at the Baugnez crossroads near Malmedy." }),
    u("ss12", "b", "12th SS Panzer Division Hitlerjugend", "armor", "div", { short: "12th SS Pz", commander: "Hugo Kraas", info: "Tried to break through at Krinkelt-Rocherath and Bütgenbach to open the northern roads; it failed. Later fought around Bastogne." }),
    u("pz5", "b", "5th Panzer Army", "armor", "army", { short: "5th Pz Army", commander: "Hasso von Manteuffel", info: "Attacked in the centre and made the deepest advance, reaching to within a few kilometres of the Meuse." }),
    u("lxvi", "b", "LXVI Corps", "inf", "corps", { short: "LXVI Corps", commander: "Walther Lucht", info: "Infantry corps of the 5th Panzer Army that encircled the Schnee Eifel and took St. Vith." }),
    u("pz2", "b", "2nd Panzer Division", "armor", "div", { short: "2nd Pz", commander: "Meinrad von Lauchert", trail: true, info: "Bypassed Bastogne to the north and drove west. Its spearhead was stopped and destroyed near Celles, short of Dinant." }),
    u("lehr", "b", "Panzer Lehr Division", "armor", "div", { short: "Pz Lehr", commander: "Fritz Bayerlein", info: "Attacked Bastogne from the east, then went round it to the south and west towards Saint-Hubert and Rochefort." }),
    u("vg26", "b", "26th Volksgrenadier Division", "inf", "div", { short: "26th VG", commander: "Heinz Kokott", info: "Left to besiege Bastogne after the panzer divisions moved on." }),
    u("pz116", "b", "116th Panzer Division", "armor", "div", { short: "116th Pz", commander: "Siegfried von Waldenburg", info: "Drove through Houffalize towards the Ourthe and attacked Hotton and Marche." }),
    u("ss2", "b", "2nd SS Panzer Division Das Reich", "armor", "div", { short: "2nd SS Pz", commander: "Heinz Lammerding", info: "Committed late; took the crossroads at Baraque de Fraiture and Manhay before being held." }),
    u("a7", "b", "7th Army", "inf", "army", { short: "7th Army", commander: "Erich Brandenberger", info: "Infantry army covering the southern flank of the offensive." }),
    u("fj5", "b", "5th Fallschirmjäger Division", "inf", "div", { short: "5th FJ", commander: "Ludwig Heilmann", info: "Paratroops fighting as infantry; took Wiltz and then blocked Patton's relief attack south of Bastogne." }),
  ];

  // Fronts, north to south.
  const tail = [L(49.81, 6.43), L(49.74, 6.5), L(49.66, 6.53)];
  const f0 = [L(50.64, 6.18), P("Monschau", 3, 0), L(50.49, 6.36), L(50.42, 6.39), L(50.37, 6.34), L(50.32, 6.4), L(50.25, 6.41), L(50.19, 6.33), L(50.12, 6.19), L(50.05, 6.14), L(49.97, 6.17), L(49.92, 6.23), L(49.87, 6.31), ...tail];
  const f2 = [L(50.64, 6.18), P("Monschau", 3, 0), L(50.48, 6.33), L(50.43, 6.31), L(50.41, 6.2), L(50.38, 6.12), L(50.34, 6.19), L(50.29, 6.22), L(50.22, 6.25), L(50.15, 6.12), L(50.06, 6.0), L(49.98, 6.05), L(49.9, 6.18), L(49.86, 6.28), ...tail];
  const f3 = [L(50.64, 6.18), P("Monschau", 3, 0), L(50.47, 6.27), L(50.44, 6.2), P("Malmedy", 3, 0), L(50.41, 6.0), P("Stavelot", 1, -1), L(50.43, 5.87), L(50.42, 5.79), L(50.38, 5.82), P("Trois-Ponts", 1, -1), L(50.33, 5.98), L(50.33, 6.1), L(50.3, 6.17), L(50.25, 6.15), L(50.21, 6.04), L(50.15, 5.9), L(50.07, 5.8), L(50.0, 5.79), L(49.94, 5.84), L(49.89, 5.97), L(49.86, 6.07), L(49.84, 6.2), L(49.8, 6.35), ...tail];
  const f4 = [L(50.64, 6.18), P("Monschau", 3, 0), L(50.47, 6.27), L(50.44, 6.2), P("Malmedy", 3, 0), L(50.41, 6.0), P("Stavelot", 1, -1), L(50.43, 5.87), L(50.42, 5.79), L(50.38, 5.82), P("Trois-Ponts", 1, -1), L(50.3, 5.91), L(50.31, 6.04), L(50.27, 6.12), L(50.22, 6.03), L(50.2, 5.92), L(50.24, 5.75), L(50.26, 5.55), L(50.2, 5.44), L(50.1, 5.36), L(50.02, 5.42), L(49.93, 5.56), L(49.87, 5.7), L(49.85, 5.86), L(49.84, 6.0), L(49.84, 6.12), L(49.8, 6.3), ...tail];
  const f5 = [L(50.64, 6.18), P("Monschau", 3, 0), L(50.47, 6.27), L(50.44, 6.2), P("Malmedy", 3, 0), L(50.41, 6.0), P("Stavelot", 1, -1), L(50.43, 5.87), L(50.42, 5.79), L(50.38, 5.82), P("Trois-Ponts", 1, -1), L(50.3, 5.9), P("Vielsalm", 1.5, 0), L(50.23, 5.86), L(50.25, 5.72), L(50.27, 5.53), L(50.21, 5.4), L(50.15, 5.28), L(50.04, 5.36), L(49.93, 5.55), L(49.85, 5.7), L(49.85, 5.86), L(49.84, 6.0), L(49.84, 6.12), L(49.8, 6.3), ...tail];
  const f6 = [L(50.64, 6.18), P("Monschau", 3, 0), L(50.48, 6.27), L(50.44, 6.2), P("Malmedy", 3, 0), L(50.41, 5.97), P("Trois-Ponts", 1, 0), L(50.33, 5.84), L(50.31, 5.76), P("Manhay", -1.5, 0), L(50.29, 5.5), P("Hotton", 1, -1.5), P("Marche", 2, -2), L(50.24, 5.2), P("Celles", 2, 1), L(50.2, 5.05), P("Rochefort", 1, -2), L(50.06, 5.32), L(50.02, 5.4), L(49.94, 5.55), L(49.88, 5.68), L(49.86, 5.85), L(49.85, 6.0), L(49.84, 6.12), L(49.8, 6.3), ...tail];
  const f7 = [L(50.64, 6.18), P("Monschau", 3, 0), L(50.48, 6.27), L(50.44, 6.2), P("Malmedy", 3, 0), L(50.41, 5.97), P("Trois-Ponts", 1, 0), L(50.33, 5.84), L(50.31, 5.76), P("Manhay", -1.5, 0), L(50.29, 5.5), P("Hotton", 1, -1.5), P("Marche", 2, -2), L(50.22, 5.22), L(50.21, 5.14), L(50.18, 5.13), P("Rochefort", 1, -2), L(50.06, 5.32), L(50.02, 5.4), L(49.95, 5.55), L(49.92, 5.65), L(49.91, 5.75), L(49.87, 5.87), L(49.85, 6.0), L(49.84, 6.12), L(49.8, 6.3), ...tail];
  const f8 = [L(50.64, 6.18), P("Monschau", 3, 0), L(50.48, 6.27), L(50.44, 6.2), P("Malmedy", 3, 0), L(50.41, 5.97), P("Trois-Ponts", 1, 0), L(50.33, 5.84), L(50.3, 5.73), L(50.28, 5.58), P("Hotton", 2, -2), P("Marche", 3, -3), L(50.16, 5.24), L(50.1, 5.26), L(50.03, 5.38), L(49.99, 5.6), L(50.05, 5.68), L(50.04, 5.78), L(49.97, 5.81), L(49.91, 5.9), L(49.87, 6.02), L(49.84, 6.12), L(49.8, 6.3), ...tail];
  const f9 = [L(50.64, 6.18), P("Monschau", 3, 0), L(50.48, 6.27), L(50.44, 6.18), L(50.4, 6.05), L(50.33, 5.96), L(50.25, 5.87), P("Houffalize", 0, 1), L(50.07, 5.84), L(49.99, 5.91), L(49.92, 5.98), L(49.87, 6.08), L(49.84, 6.14), L(49.8, 6.3), ...tail];
  const f10 = [L(50.64, 6.18), P("Monschau", 3, 0), L(50.46, 6.3), L(50.4, 6.25), L(50.3, 6.19), L(50.2, 6.15), L(50.1, 6.1), L(50.03, 6.08), L(49.95, 6.15), L(49.9, 6.22), L(49.86, 6.3), ...tail];

  const ring = (c, rx, ry, n = 10) => Array.from({ length: n }, (_, i) => P(c, rx * Math.cos((i / n) * 2 * Math.PI), ry * Math.sin((i / n) * 2 * Math.PI)));
  const bastogne = { side: "a", poly: ring(P("Bastogne"), 7, 6), label: "Bastogne" };
  const bastogneRelieved = { side: "a", poly: [P("Bastogne", -7, 1), P("Bastogne", -4, 5), P("Bastogne", 3, 6), P("Bastogne", 7, 1), P("Bastogne", 5, -4), P("Assenois", 2, -3), P("Assenois", 0, -6), P("Assenois", -2, -3), P("Bastogne", -5, -4)], label: "Bastogne" };

  const events = [
    {
      t: "1944-12-15T18:00",
      title: "A quiet sector",
      caption: "The Ardennes was a quiet front held thinly by the US V and VIII Corps: divisions resting after the Hürtgen Forest and new ones gaining experience. Behind the Eifel hills, three German armies had assembled in secret, under radio silence. Allied intelligence did not expect an offensive here.",
      units: {
        us99: at(L(50.44, 6.33)), us2: at(L(50.51, 6.31)), us106: at(L(50.26, 6.37)), us28: at(L(50.07, 6.1)), us4: at(L(49.8, 6.37)),
        ss6: at(L(50.42, 6.7)), peiper: at(L(50.4, 6.5)), ss12: at(L(50.46, 6.52)), pz5: at(L(50.15, 6.64)), lxvi: at(L(50.28, 6.55)),
        pz2: at(L(50.1, 6.42)), lehr: at(L(50.0, 6.47)), vg26: at(L(50.04, 6.32)), pz116: at(L(50.2, 6.47)), a7: at(L(49.92, 6.66)), fj5: at(L(49.96, 6.4)),
      },
      fronts: { main: f0 },
    },
    {
      t: "1944-12-16T05:30",
      phase: 0,
      title: "Barrage in the dark",
      caption: "At 05:30 German guns opened fire along the front from Monschau to Echternach, and infantry advanced through fog and snow. Low cloud kept Allied aircraft on the ground. In the north the 6th Panzer Army struck towards the Meuse at Liège; in the centre the 5th Panzer Army made for Bastogne and St. Vith.",
      units: { peiper: at(L(50.39, 6.38)), ss12: at(L(50.41, 6.39)), lxvi: at(L(50.28, 6.47)), pz2: at(L(50.07, 6.22)), lehr: at(L(50.02, 6.25)), vg26: at(L(50.03, 6.2)), pz116: at(L(50.15, 6.24)), fj5: at(L(49.95, 6.25)) },
      arrows: [
        arrow("b", "attack", L(50.4, 6.47), L(50.39, 6.33), L(50.4, 6.25)),
        arrow("b", "attack", L(50.46, 6.47), L(50.44, 6.38), L(50.44, 6.32)),
        arrow("b", "attack", L(50.3, 6.5), L(50.31, 6.37), L(50.28, 6.3)),
        arrow("b", "attack", L(50.22, 6.48), L(50.21, 6.3), L(50.24, 6.24)),
        arrow("b", "attack", L(50.09, 6.32), L(50.07, 6.16), L(50.06, 6.06)),
        arrow("b", "attack", L(49.99, 6.35), L(49.98, 6.2), L(49.97, 6.08)),
        arrow("b", "attack", L(49.86, 6.5), L(49.83, 6.38)),
      ],
    },
    {
      t: "1944-12-17T13:00",
      phase: 0,
      title: "Peiper breaks through",
      caption: "Kampfgruppe Peiper broke through the Losheim Gap and drove west through Honsfeld and Büllingen. At the Baugnez crossroads near Malmedy, SS troops murdered American prisoners. The 2nd and 99th Divisions fought in Krinkelt and Rocherath; the 7th Armored arrived at St. Vith; the 106th's forward regiments were cut off on the Schnee Eifel.",
      units: {
        peiper: at(P("Malmedy", 4, -2.5)), ss12: at(L(50.43, 6.35)), us99: at(L(50.45, 6.28)), us2: at(L(50.43, 6.3)),
        us106: at(L(50.25, 6.36)), us7a: at(P("St. Vith", -1, 0)), lxvi: at(L(50.28, 6.3)),
        pz2: at(P("Clervaux", 1, 0)), lehr: at(L(50.0, 6.08)), vg26: at(L(49.98, 6.12)), pz116: at(L(50.14, 6.03)), us28: at(P("Wiltz", 3, 2)), fj5: at(L(49.94, 6.13)),
        ss6: at(L(50.42, 6.55)), pz5: at(L(50.15, 6.45)),
      },
      fronts: { main: f2 },
      areas: { pocket106: { side: "a", poly: [L(50.3, 6.33), L(50.29, 6.42), L(50.21, 6.41), L(50.21, 6.31)] } },
      arrows: [
        arrow("b", "attack", L(50.38, 6.33), L(50.41, 6.24), P("Malmedy", 4, -3), L(50.4, 6.0)),
        arrow("b", "attack", L(50.06, 6.18), P("Clervaux", -1, 0), L(50.05, 5.9)),
        arrow("a", "move", L(50.42, 5.95), L(50.33, 6.03), P("St. Vith", -2, 1)),
      ],
    },
    {
      t: "1944-12-19T12:00",
      phase: 1,
      title: "The shoulders hold",
      caption: "Peiper was stopped at Stoumont after American engineers blew the bridges at Trois-Ponts; the 30th Division and the 82nd Airborne closed in. On the Schnee Eifel two regiments of the 106th surrendered. The 101st Airborne reached Bastogne just ahead of the panzers. At Verdun, Eisenhower ordered Patton's Third Army to turn north.",
      units: {
        peiper: at(P("La Gleize", -1.5, 0)), us30: at(P("Stavelot", -3, 3)), us82: at(L(50.37, 5.7)), us106: at(L(50.25, 6.36), "surrendered"),
        us7a: at(P("St. Vith", -1, 0)), lxvi: at(L(50.29, 6.22)), ss12: at(L(50.44, 6.27)), us2: at(L(50.47, 6.19)), us99: at(L(50.46, 6.25)),
        us101: at(P("Bastogne")), pz2: at(L(50.07, 5.76)), lehr: at(L(50.0, 5.82)), vg26: at(L(49.97, 5.88)), pz116: at(P("Houffalize", 1, 0)),
        us28: at(L(49.95, 5.78), "routed"), fj5: at(P("Wiltz", 0, -2)), ss6: at(L(50.38, 6.4)), pz5: at(L(50.15, 6.25)), a7: at(L(49.94, 6.35)),
      },
      fronts: { main: f3 },
      areas: { pocket106: null },
      arrows: [
        arrow("b", "attack", P("Clervaux", -1, 0), L(50.05, 5.88), L(50.06, 5.8)),
        arrow("b", "attack", L(50.0, 6.05), L(50.0, 5.88), L(50.0, 5.8)),
        arrow("a", "move", L(50.15, 5.4), L(50.05, 5.55), P("Bastogne", -2, 0)),
      ],
    },
    {
      t: "1944-12-21T12:00",
      phase: 1,
      title: "Bastogne surrounded",
      caption: "German forces closed the ring around Bastogne. The 26th Volksgrenadier Division stayed to besiege it while the panzer divisions swung past towards the Ourthe and the Meuse. Peiper's group was cut off at La Gleize. That evening St. Vith fell.",
      units: {
        us101: at(P("Bastogne")), us106: at(L(50.25, 6.36), "gone"), vg26: at(P("Bastogne", 9, -1)), pz2: at(L(50.11, 5.5)), lehr: at(L(49.99, 5.55)), pz116: at(L(50.21, 5.62)),
        ss2: at(L(50.21, 5.82)), peiper: at(P("La Gleize")), us30: at(P("La Gleize", 2, 4)), us82: at(L(50.33, 5.87)),
        us7a: at(P("St. Vith", -3, -1)), lxvi: at(P("St. Vith", 5, 1)), fj5: at(L(49.9, 5.74)), us28: at(L(49.86, 5.5), "routed"),
        us4a: at(P("Arlon", 0, 3)), pz5: at(L(50.12, 6.05)),
      },
      fronts: { main: f4 },
      areas: { bastogne, peiper: { side: "b", poly: ring(P("La Gleize"), 4, 2.5, 8) } },
      arrows: [
        arrow("b", "attack", P("Houffalize", -2, 0), L(50.18, 5.68), L(50.22, 5.58)),
        arrow("b", "attack", L(50.06, 5.7), L(50.1, 5.6), L(50.11, 5.48)),
        arrow("b", "attack", L(49.96, 5.78), L(49.95, 5.65), L(49.99, 5.52)),
        arrow("b", "attack", P("St. Vith", 6, 1), P("St. Vith", 1, 0)),
      ],
    },
    {
      t: "1944-12-22T11:30",
      phase: 1,
      title: "“Nuts!”",
      caption: "German envoys under a white flag delivered a demand that Bastogne surrender. McAuliffe's written reply was one word: “Nuts!” The defenders of St. Vith withdrew west across the Salm. To the south, Patton's III Corps began its attack north from the Arlon area.",
      units: {
        us7a: at(P("Vielsalm", -3, 2)), lxvi: at(P("St. Vith", -2, 0)), us82: at(L(50.32, 5.87)), ss2: at(L(50.24, 5.75)),
        pz2: at(L(50.17, 5.33)), lehr: at(P("Saint-Hubert", 2, 1)), pz116: at(P("Hotton", 3, -3)), us4a: at(L(49.77, 5.79)),
        us2a: at(L(50.32, 5.08)), uk29: at(P("Dinant", 1, 1)), us28: at(L(49.86, 5.5), "gone"),
      },
      fronts: { main: f5 },
      arrows: [
        arrow("a", "attack", P("Arlon", 0, 4), L(49.8, 5.79), L(49.85, 5.76)),
        arrow("a", "retreat", P("St. Vith", -2, 0), L(50.29, 6.0), P("Vielsalm", -2, 2)),
        arrow("b", "attack", L(50.12, 5.48), L(50.18, 5.3), L(50.21, 5.18)),
      ],
    },
    {
      t: "1944-12-24T12:00",
      phase: 2,
      title: "Within sight of the Meuse",
      caption: "The skies cleared on 23 December: supplies were dropped into Bastogne and Allied aircraft attacked German columns. The 2nd Panzer Division's spearhead reached the woods near Celles, a few kilometres from the Meuse at Dinant, but was out of fuel. Peiper's men abandoned their vehicles at La Gleize and escaped on foot. Das Reich took Manhay.",
      units: {
        pz2: at(P("Celles", 1, 1)), us2a: at(P("Celles", 6, 6)), uk29: at(P("Dinant", -1, -4)), lehr: at(P("Rochefort", 2, -1)), pz116: at(P("Hotton", -1, -4)),
        ss2: at(P("Manhay", 1, 0)), us7a: at(P("Manhay", -4, 5)), us82: at(L(50.35, 5.8)), peiper: at(L(50.37, 5.98), "routed"), us30: at(P("Stavelot", -4, 2)),
        us4a: at(L(49.85, 5.75)), fj5: at(L(49.89, 5.74)), vg26: at(P("Bastogne", -5, -6)), ss12: at(L(50.42, 6.2)),
        pz5: at(L(50.1, 5.9)), ss6: at(L(50.33, 6.15)), a7: at(L(49.9, 6.1)),
      },
      fronts: { main: f6 },
      areas: { peiper: null },
      arrows: [
        arrow("b", "attack", P("Rochefort", 6, 5), L(50.24, 5.12), P("Celles", 2, 1)),
        arrow("a", "air", L(49.72, 5.3), L(49.9, 5.55), P("Bastogne", -1, -1)),
        arrow("b", "attack", L(50.25, 5.76), P("Manhay", 1, -1)),
      ],
    },
    {
      t: "1944-12-26T16:50",
      phase: 2,
      title: "Bastogne relieved",
      caption: "On Christmas Day the US 2nd Armored Division, with British armour nearby, destroyed the 2nd Panzer Division's spearhead around Celles. The next afternoon tanks of the 4th Armored Division's 37th Tank Battalion broke through at Assenois and reached the Bastogne perimeter.",
      units: {
        pz2: at(P("Celles", 4, 0), "routed"), us2a: at(P("Celles", 3, 3)), uk29: at(P("Dinant", 3, -2)), us4a: at(P("Assenois", 0, -1)),
        fj5: at(P("Assenois", -6, -3)), vg26: at(P("Bastogne", -7, -3)), lehr: at(P("Rochefort", 3, -2)),
      },
      fronts: { main: f7 },
      areas: { bastogne: bastogneRelieved },
      arrows: [
        arrow("a", "attack", L(49.86, 5.72), P("Assenois", 0, -3), P("Bastogne", -1, -2)),
        arrow("a", "attack", P("Celles", 7, 6), P("Celles", 4, 3), P("Celles", 3, 0)),
      ],
    },
    {
      t: "1945-01-03T09:00",
      phase: 3,
      title: "The Allies strike back",
      caption: "Fighting around Bastogne went on into January as German divisions tried to cut the corridor. On 3 January the US First Army attacked from the north towards Houffalize while the Third Army pushed from the south, through deep snow and bitter cold.",
      units: {
        us2a: at(P("Manhay", -4, -3)), us82: at(P("Trois-Ponts", -3, -4)), us7a: at(P("Manhay", -4, 5)), us11a: at(P("Bastogne", -11, -1)), us4a: at(P("Bastogne", 0, -5)),
        pz2: at(L(50.14, 5.33), "ok"), lehr: at(L(50.06, 5.42)), pz116: at(L(50.24, 5.53)), ss2: at(L(50.26, 5.75)), ss12: at(P("Bastogne", 9, 4)), vg26: at(P("Bastogne", 6, 7)),
        fj5: at(P("Bastogne", 8, -7)), uk29: at(L(50.19, 5.12)), us30: at(L(50.4, 5.95)), lxvi: at(L(50.27, 5.98)),
      },
      fronts: { main: f8 },
      areas: { bastogne: null },
      arrows: [
        arrow("a", "attack", P("Manhay", -3, -1), L(50.21, 5.72), L(50.16, 5.76)),
        arrow("a", "attack", P("Bastogne", 0, 4), L(50.08, 5.76), L(50.11, 5.78)),
        arrow("a", "attack", P("Bastogne", -9, 1), L(50.04, 5.55)),
      ],
    },
    {
      t: "1945-01-16T12:00",
      phase: 3,
      title: "Link-up at Houffalize",
      caption: "Patrols of the 2nd and 11th Armored Divisions met at Houffalize, joining the First and Third Armies and cutting the bulge in half. Hitler had already allowed a withdrawal from its western tip, and the 6th Panzer Army was being pulled out of the line.",
      units: {
        us2a: at(P("Houffalize", -1.5, 2)), us11a: at(P("Houffalize", 1, -3)), us4a: at(L(49.96, 5.88)), us101: at(P("Bastogne", 2, 3)), us82: at(L(50.32, 5.92)),
        us7a: at(L(50.34, 5.85)), us30: at(L(50.38, 6.02)), pz2: at(L(50.18, 5.95)), lehr: at(L(50.07, 5.95)), pz116: at(L(50.2, 5.98)), ss2: at(L(50.3, 6.05), "gone"),
        ss12: at(L(50.28, 6.2)), vg26: at(L(50.02, 5.98)), fj5: at(L(49.93, 6.05)), lxvi: at(L(50.28, 6.06)), uk29: at(L(50.19, 5.12), "gone"), ss6: at(L(50.35, 6.4)), pz5: at(L(50.15, 6.2)),
      },
      fronts: { main: f9 },
      arrows: [
        arrow("b", "retreat", L(50.15, 5.6), L(50.17, 5.85), L(50.2, 6.0)),
        arrow("b", "retreat", L(50.02, 5.75), L(50.04, 5.92)),
      ],
    },
    {
      t: "1945-01-25T12:00",
      phase: 3,
      title: "The bulge erased",
      caption: "The 7th Armored Division retook St. Vith on 23 January, and by the 25th the front was back roughly where it had been on 16 December. Casualty totals differ between sources (see the figures above); the losses in men and armour could not be replaced on the German side.",
      units: {
        us7a: at(P("St. Vith", -1, 0)), us101: at(P("Bastogne"), "gone"), us2a: at(L(50.17, 5.9)), us11a: at(L(50.08, 5.98)), us4a: at(L(49.96, 6.05)),
        us82: at(L(50.33, 6.03)), us30: at(L(50.4, 6.12)), us99: at(L(50.45, 6.27)), us2: at(L(50.42, 6.24)), us4: at(L(49.8, 6.37)),
        ss6: at(L(50.4, 6.6), "gone"), ss12: at(L(50.3, 6.35), "gone"), pz2: at(L(50.15, 6.3), "gone"), lehr: at(L(50.06, 6.25), "gone"), pz116: at(L(50.22, 6.3), "gone"),
        vg26: at(L(50.0, 6.2)), fj5: at(L(49.92, 6.25)), lxvi: at(L(50.28, 6.3)), pz5: at(L(50.15, 6.5)), a7: at(L(49.95, 6.5)),
      },
      fronts: { main: f10 },
    },
  ];

  // Story camera: centre and zoom for close-up events.
  const VIEWS = {2: [[50.33, 6.15], 2], 3: [[50.3, 5.95], 1.6], 5: [[50.15, 5.7], 1.5], 6: [[50.15, 5.4], 1.6], 7: [[50.05, 5.45], 1.8]};
  for (const [i, [c, zoom]] of Object.entries(VIEWS)) events[i].view = { center: P(c), zoom };

  return {
    note: "Positions are approximate, generalised from the maps in Hugh M. Cole, The Ardennes: Battle of the Bulge (US Army in World War II, 1965) and Charles B. MacDonald, A Time for Trumpets (1985). The front line is simplified; spearheads and pockets were often isolated. Times are local.",
    scope: "operational",
    clock: "day",
    labels: [
      { text: "Meuse", at: L(50.38, 4.83), kind: "river", rotate: -60 },
      { text: "Ourthe", at: L(50.13, 5.58), kind: "river", rotate: 50 },
      { text: "Amblève", at: L(50.45, 5.75), kind: "river", rotate: -20 },
      { text: "Salm", at: L(50.33, 5.94), kind: "river", rotate: 80 },
      { text: "Our", at: L(50.13, 6.17), kind: "river", rotate: 65 },
      { text: "ARDENNES", at: L(49.9, 5.2), kind: "region" },
      { text: "EIFEL", at: L(50.33, 6.7), kind: "region" },
      { text: "Schnee Eifel", at: L(50.29, 6.47), kind: "ridge", rotate: -60 },
      { text: "Elsenborn Ridge", at: L(50.49, 6.18), kind: "ridge" },
    ],
    units,
    events,
  };
}
