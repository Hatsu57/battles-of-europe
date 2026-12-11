// Second Battle of El Alamein, 23 October – 4 November 1942. Side a = Allies, side b = Axis.
// Generalised from the maps in I. S. O. Playfair et al., The Mediterranean and Middle East vol. IV
// (1966), Niall Barr, Pendulum of War (2004) and the Wikipedia account. Lines are approximate.
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "second-battle-of-el-alamein-1942",
  bbox: [28.5, 30.48, 29.1, 30.98],
  places: [
    ["El Alamein", "El Alamein", "town", "right"],
  ],
  relief: { exaggerate: 4 },
};

export function build(P) {
  const L = (a, b) => P([a, b]);
  const units = [
    u("monty", "a", "Eighth Army", "hq", "army", { short: "Montgomery", commander: "Lt-Gen. Bernard Montgomery", info: "Took command of the Eighth Army in August 1942 and built up a large superiority in men, tanks and guns before attacking." }),
    u("aus9", "a", "9th Australian Division", "inf", "div", { short: "9th Australian Div.", info: "Part of XXX Corps, in the northern sector by the coast. Its attacks after 25 October drew in Rommel's German reserves." }),
    u("xxx", "a", "XXX Corps", "inf", "corps", { short: "XXX Corps", commander: "Lt-Gen. Oliver Leese", info: "The infantry of the main attack, which cleared corridors through the minefields on the night of 23/24 October." }),
    u("nz", "a", "2nd New Zealand Division", "inf", "div", { short: "NZ Division", info: "Led Operation Supercharge on 2 November." }),
    u("x", "a", "X Corps", "armor", "corps", { short: "X Corps", commander: "Lt-Gen. Herbert Lumsden", info: "The armoured corps meant to pass through the corridors. At first it could not get clear of the minefields." }),
    u("ix", "a", "9th Armoured Brigade", "armor", "bde", { short: "9th Armd Bde", info: "Attacked with the New Zealanders in Supercharge and suffered heavy losses breaking into the Axis gun line." }),
    u("xiii", "a", "XIII Corps", "armor", "corps", { short: "XIII Corps", commander: "Lt-Gen. Brian Horrocks", info: "Attacked in the south to hold Axis forces there." }),
    u("rommel", "b", "Panzer Army Africa", "hq", "army", { short: "Rommel", commander: "Field Marshal Erwin Rommel (Gen. Georg Stumme until 24 October)", info: "Rommel was in Germany on sick leave when the battle began. Stumme, in command, died on 24 October, and Rommel returned on the 25th." }),
    u("pz15", "b", "15th Panzer Division", "armor", "div", { short: "15th Panzer" }),
    u("litt", "b", "Littorio Armoured Division", "armor", "div", { short: "Littorio" }),
    u("pz21", "b", "21st Panzer Division", "armor", "div", { short: "21st Panzer" }),
    u("ariete", "b", "Ariete Armoured Division", "armor", "div", { short: "Ariete" }),
    u("inf", "b", "German and Italian infantry", "inf", "corps", { short: "Axis infantry", info: "Held the front line behind deep minefields." }),
    u("dak", "b", "Afrika Korps", "armor", "corps", { short: "Afrika Korps HQ", commander: "Gen. Wilhelm von Thoma", info: "Von Thoma was captured on 4 November." }),
  ];

  const f0 = [L(30.9, 28.8), L(30.85, 28.82), L(30.8, 28.85), L(30.75, 28.87), L(30.68, 28.88), L(30.6, 28.87), L(30.5, 28.84)];
  const f1 = [L(30.9, 28.8), L(30.86, 28.79), L(30.83, 28.79), L(30.8, 28.82), L(30.76, 28.86), L(30.68, 28.88), L(30.6, 28.87), L(30.5, 28.84)];
  const f2 = [L(30.93, 28.82), L(30.88, 28.78), L(30.84, 28.78), L(30.8, 28.82), L(30.76, 28.86), L(30.68, 28.88), L(30.6, 28.87), L(30.5, 28.84)];
  const f3 = [L(30.93, 28.82), L(30.88, 28.77), L(30.85, 28.72), L(30.82, 28.75), L(30.79, 28.81), L(30.76, 28.86), L(30.68, 28.88), L(30.6, 28.87), L(30.5, 28.84)];
  const events = [
    {
      t: "1942-10-23T20:00", phase: 0, title: "The lines at Alamein",
      caption: "Between the sea and the Qattara Depression the Axis held a line behind deep minefields, with German and Italian armour paired behind it: 15th Panzer and Littorio in the north, 21st Panzer and Ariete in the south. Montgomery planned to break in at night in the north.",
      units: { monty: at(L(30.83, 29.05)), aus9: at(L(30.87, 28.85)), xxx: at(L(30.82, 28.88)), nz: at(L(30.78, 28.9)), x: at(L(30.8, 28.97)), ix: at(L(30.77, 28.95)), xiii: at(L(30.5, 28.92)),
        rommel: at(L(30.88, 28.62)), inf: at(L(30.8, 28.8)), pz15: at(L(30.84, 28.74)), litt: at(L(30.82, 28.72)), pz21: at(L(30.55, 28.78)), ariete: at(L(30.5, 28.75)), dak: at(L(30.86, 28.68)) },
      fronts: { main: f0 },
    },
    {
      t: "1942-10-24T08:00", phase: 0, title: "Lightfoot",
      caption: "At 21:40 on 23 October nearly a thousand guns opened fire. XXX Corps' infantry attacked through the minefields in the dark, clearing corridors towards Kidney Ridge and the Miteirya Ridge. X Corps' armour followed but could not get clear of the minefields. In the south XIII Corps attacked to hold the Axis forces there.",
      units: { xxx: at(L(30.82, 28.82)), aus9: at(L(30.86, 28.81)), nz: at(L(30.79, 28.84)), x: at(L(30.81, 28.86)), xiii: at(L(30.5, 28.86)) },
      fronts: { main: f1 },
      arrows: [arrow("a", "attack", L(30.86, 28.86), L(30.85, 28.8)), arrow("a", "attack", L(30.82, 28.88), L(30.82, 28.8)), arrow("a", "attack", L(30.78, 28.9), L(30.8, 28.83)), arrow("a", "attack", L(30.5, 28.92), L(30.5, 28.85))],
    },
    {
      t: "1942-10-24T18:00", phase: 0, title: "First counter-attacks",
      caption: "At dusk on 24 October 15th Panzer and Littorio counter-attacked near Kidney Ridge. Stumme, commanding in Rommel's absence, had died during the day. Rommel returned from Germany on the 25th.",
      units: { pz15: at(L(30.84, 28.78)), litt: at(L(30.83, 28.77)), rommel: at(L(30.9, 28.66)) },
      arrows: [arrow("b", "attack", L(30.84, 28.74), L(30.84, 28.79)), arrow("b", "attack", L(30.82, 28.72), L(30.825, 28.785))],
      view: { center: L(30.84, 28.77), zoom: 2.6 },
    },
    {
      t: "1942-10-27T16:00", phase: 1, title: "The dogfight",
      caption: "The battle turned into attrition. Rommel brought armour north and counter-attacked; at the outpost called Snipe on 27 October a British battalion with anti-tank guns beat off repeated attacks. In the north the 9th Australian Division attacked towards the coast, drawing in German reserves.",
      units: { pz21: at(L(30.84, 28.75)), ariete: at(L(30.78, 28.76)), aus9: at(L(30.89, 28.79)), pz15: at(L(30.85, 28.76)) },
      fronts: { main: f2 },
      arrows: [arrow("b", "move", L(30.55, 28.78), L(30.83, 28.75)), arrow("b", "attack", L(30.84, 28.75), L(30.835, 28.79)), arrow("a", "attack", L(30.87, 28.82), L(30.91, 28.8))],
      view: { center: L(30.84, 28.77), zoom: 2.6 },
    },
    {
      t: "1942-11-02T06:00", phase: 2, title: "Supercharge",
      caption: "At 01:05 on 2 November the New Zealand Division, with the 9th Armoured Brigade, broke through the Axis line. The 9th Armoured Brigade suffered heavy losses, but the Axis armour, counter-attacking near Tel el Aqqaqir, was worn down.",
      units: { nz: at(L(30.85, 28.75)), ix: at(L(30.85, 28.72)), x: at(L(30.84, 28.76)), pz15: at(L(30.86, 28.7)), pz21: at(L(30.83, 28.7)), litt: at(L(30.82, 28.73), "routed") },
      fronts: { main: f3 },
      arrows: [arrow("a", "attack", L(30.85, 28.8), L(30.85, 28.72)), arrow("b", "attack", L(30.86, 28.68), L(30.85, 28.72))],
      view: { center: L(30.84, 28.77), zoom: 2.6 },
    },
    {
      t: "1942-11-03T12:00", phase: 2, title: "Hitler's order",
      caption: "With few tanks left, Rommel began to withdraw, but on 3 November Hitler ordered him to stand and fight to the last.",
      units: { pz15: at(L(30.87, 28.66)), pz21: at(L(30.84, 28.66)), rommel: at(L(30.9, 28.6)) },
    },
    {
      t: "1942-11-04T18:00", phase: 2, title: "Retreat",
      caption: "On 4 November the Allied armour broke out. Von Thoma, commander of the Afrika Korps, was captured, and the Ariete Division was destroyed. At about 17:30 Rommel ordered the retreat, and the Axis army fell back west along the coast road.",
      units: { dak: at(L(30.86, 28.66), "surrendered"), ariete: at(L(30.76, 28.7), "gone"), inf: at(L(30.7, 28.8), "surrendered"), rommel: at(L(30.95, 28.57)), pz15: at(L(30.93, 28.58), "routed"), pz21: at(L(30.91, 28.58), "routed"),
        x: at(L(30.85, 28.66)), ix: at(L(30.85, 28.7)), nz: at(L(30.82, 28.66)) },
      arrows: [arrow("b", "retreat", L(30.87, 28.66), L(30.95, 28.56)), arrow("a", "attack", L(30.84, 28.72), L(30.85, 28.62))],
    },
  ];
  return {
    note: "Lines and positions are approximate, generalised from the maps in I. S. O. Playfair et al., The Mediterranean and Middle East vol. IV (1966), Niall Barr, Pendulum of War (2004) and the Wikipedia account.",
    scope: "operational",
    clock: "day",
    labels: [
      { text: "Mediterranean Sea", at: L(30.97, 28.9), kind: "sea" },
      { text: "towards the Qattara Depression", at: L(30.52, 28.66), kind: "region" },
      { text: "Miteirya Ridge", at: L(30.805, 28.835), kind: "ridge" },
      { text: "Kidney Ridge", at: L(30.845, 28.79), kind: "ridge" },
    ],
    units,
    events,
  };
}
