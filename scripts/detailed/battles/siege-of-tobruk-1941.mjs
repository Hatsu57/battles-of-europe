// Siege of Tobruk, 10 April – 27 November 1941. Side a = Allies, side b = Axis.
// Generalised from I. S. O. Playfair et al., The Mediterranean and Middle East vols. II–III (1956),
// Peter FitzSimons, Tobruk (2006) and the Wikipedia account. The perimeter is drawn approximately.
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "siege-of-tobruk-1941",
  bbox: [23.4, 31.45, 25.25, 32.2],
  places: [
    ["Tobruk", "Tobruk", "town", "above"],
    ["El Adem", [31.85, 23.92], "point", "below"],
    ["Ed Duda", [31.99, 24.07], "point", "right"],
    ["Bardia", "Bardia, Libya", "town", "right"],
    ["Sollum", "Sollum", "town", "left"],
  ],
  relief: { exaggerate: 3 },
};

export function build(P) {
  const L = (a, b) => P([a, b]);
  const units = [
    u("aus9", "a", "9th Australian Division", "inf", "div", { short: "9th Australian Div.", commander: "Maj-Gen. Leslie Morshead", info: "Fell back into Tobruk in April 1941 and held the perimeter until it was relieved by sea from August." }),
    u("gar2", "a", "Tobruk garrison (relief)", "inf", "div", { short: "70th Div., Poles, Czechs", commander: "Maj-Gen. Ronald Scobie", info: "The British 70th Division, the Polish Carpathian Brigade and a Czechoslovak battalion, brought in by sea from August to replace the Australians. They made the break-out in November." }),
    u("wdf", "a", "Western Desert Force / Eighth Army", "armor", "corps", { short: "Relief force", info: "The forces on the Egyptian frontier that tried to relieve Tobruk: Operation Brevity in May, Battleaxe in June, and as the Eighth Army, Operation Crusader in November." }),
    u("rommel", "b", "Afrika Korps", "armor", "corps", { short: "Afrika Korps", commander: "Gen. Erwin Rommel", info: "Rommel arrived in Libya in February 1941 and attacked at the end of March, retaking most of Cyrenaica within two weeks." }),
    u("ger2", "b", "German armour (frontier)", "armor", "div", { short: "German armour", info: "German armoured troops on the Egyptian frontier, which defeated the British relief attempts in May and June." }),
    u("ariete", "b", "Ariete Armoured Division", "armor", "div", { short: "Ariete" }),
    u("ital", "b", "Italian infantry", "inf", "corps", { short: "Italian infantry", info: "Italian infantry divisions held most of the siege lines around Tobruk." }),
  ];

  const per = [L(32.07, 23.76), L(32.0, 23.78), L(31.96, 23.83), L(31.935, 23.9), L(31.93, 23.97), L(31.94, 24.04), L(31.97, 24.1), L(32.02, 24.14), L(32.05, 24.15)];
  const per2 = [L(32.07, 23.76), L(32.02, 23.8), L(32.0, 23.85), L(31.975, 23.86), L(31.96, 23.88), L(31.935, 23.9), L(31.93, 23.97), L(31.94, 24.04), L(31.97, 24.1), L(32.02, 24.14), L(32.05, 24.15)];
  const events = [
    {
      t: "1941-04-11T12:00", phase: 0, title: "Tobruk cut off",
      caption: "Rommel's offensive swept east across Cyrenaica. The 9th Australian Division fell back into Tobruk and manned its perimeter, and by 10–11 April the port was cut off by land. Axis forces pushed on to the Egyptian frontier.",
      units: { aus9: at(L(32.0, 23.95)), wdf: at(L(31.62, 25.1)), rommel: at(L(31.88, 24.0)), ger2: at(L(31.72, 24.9)), ariete: at(L(31.9, 23.8)), ital: at(L(31.92, 24.15)) },
      fronts: { perimeter: per },
      arrows: [arrow("b", "move", L(31.85, 23.6), L(31.88, 23.95)), arrow("b", "move", L(31.8, 24.2), L(31.72, 24.85))],
    },
    {
      t: "1941-04-14T06:00", phase: 0, title: "The Easter battle",
      caption: "On the night of 13/14 April German tanks and infantry broke into the perimeter south of the town. They were stopped and driven out.",
      units: { rommel: at(L(31.945, 23.95)), aus9: at(L(31.99, 23.95)) },
      arrows: [arrow("b", "attack", L(31.89, 23.95), L(31.97, 23.95)), arrow("b", "retreat", L(31.97, 23.96), L(31.9, 23.96))],
      view: { center: L(31.98, 23.93), zoom: 3 },
    },
    {
      t: "1941-04-16T12:00", phase: 0, title: "Italian attacks",
      caption: "The Ariete Division attacked on 16 April and was repulsed; more Italian attacks followed and were also beaten off.",
      units: { ariete: at(L(31.97, 23.8)), rommel: at(L(31.88, 23.95)) },
      arrows: [arrow("b", "attack", L(31.93, 23.75), L(31.98, 23.8))],
      view: { center: L(31.98, 23.93), zoom: 3 },
    },
    {
      t: "1941-05-02T12:00", phase: 1, title: "The Salient",
      caption: "A larger Axis attack from 30 April broke into the south-western defences around the hill of Ras el Medauar. Counter-attacks failed to retake it, and the Salient stayed in Axis hands.",
      units: { rommel: at(L(31.975, 23.85)), ariete: at(L(31.96, 23.81)) },
      fronts: { perimeter: per2 },
      areas: { salient: { side: "b", poly: [L(32.02, 23.8), L(32.0, 23.85), L(31.975, 23.86), L(31.96, 23.88), L(31.95, 23.85), L(31.96, 23.83), L(32.0, 23.78)], label: "The Salient" } },
      arrows: [arrow("b", "attack", L(31.93, 23.83), L(31.98, 23.84))],
      view: { center: L(31.98, 23.93), zoom: 3 },
    },
    {
      t: "1941-05-15T12:00", phase: 1, title: "Operation Brevity",
      caption: "On 15–16 May a British attack on the frontier, Operation Brevity, failed to break through to Tobruk.",
      units: { wdf: at(L(31.58, 25.05)), ger2: at(L(31.65, 24.95)) },
      arrows: [arrow("a", "attack", L(31.52, 25.2), L(31.6, 25.0)), arrow("b", "attack", L(31.72, 24.9), L(31.62, 25.0))],
    },
    {
      t: "1941-06-16T12:00", phase: 1, title: "Operation Battleaxe",
      caption: "A larger offensive, Operation Battleaxe, on 15–17 June, was also defeated, and the British fell back into Egypt.",
      units: { wdf: at(L(31.52, 25.2)), ger2: at(L(31.6, 25.05)) },
      arrows: [arrow("a", "attack", L(31.5, 25.2), L(31.62, 24.98)), arrow("a", "retreat", L(31.62, 24.98), L(31.5, 25.22))],
    },
    {
      t: "1941-10-25T12:00", phase: 2, title: "Relieved by sea",
      caption: "Supplied by sea, the garrison held on through the summer. From August the Australians were taken out by ship and replaced by the British 70th Division, the Polish Carpathian Brigade and a Czechoslovak battalion.",
      units: { aus9: at(L(32.1, 24.2), "gone"), gar2: at(L(32.0, 23.95)) },
    },
    {
      t: "1941-11-21T12:00", phase: 2, title: "Crusader and the break-out",
      caption: "Operation Crusader began on 18 November, with the Eighth Army advancing across the frontier towards Tobruk. On 21 November the garrison broke out towards Ed Duda to meet it, while armoured battles raged around Sidi Rezegh.",
      units: { wdf: at(L(31.95, 24.2)), gar2: at(L(31.97, 24.05)), rommel: at(L(31.9, 24.15)), ger2: at(L(31.75, 24.6)) },
      arrows: [arrow("a", "attack", L(31.6, 25.15), L(31.8, 24.6), L(31.95, 24.2)), arrow("a", "attack", L(31.97, 24.0), L(31.98, 24.06))],
    },
    {
      t: "1941-11-27T12:00", phase: 2, title: "Link-up at Ed Duda",
      caption: "On 27 November New Zealand troops of the Eighth Army joined the Tobruk garrison at Ed Duda, ending the siege after more than seven months. The Axis withdrew west in December.",
      units: { gar2: at(L(31.99, 24.07)), wdf: at(L(31.98, 24.12)), rommel: at(L(31.85, 24.3)), ariete: at(L(31.88, 23.75)) },
      fronts: { perimeter: null },
      areas: { salient: null },
      arrows: [arrow("a", "move", L(31.95, 24.2), L(31.985, 24.1))],
    },
  ];
  return {
    note: "Positions are approximate, and the perimeter is drawn schematically. Generalised from I. S. O. Playfair et al., The Mediterranean and Middle East vols. II–III (1956), Peter FitzSimons, Tobruk (2006) and the Wikipedia account.",
    scope: "operational",
    clock: "day",
    labels: [
      { text: "Mediterranean Sea", at: L(32.12, 24.6), kind: "sea" },
      { text: "Cyrenaica", at: L(31.6, 23.7), kind: "region" },
    ],
    units,
    events,
  };
}
