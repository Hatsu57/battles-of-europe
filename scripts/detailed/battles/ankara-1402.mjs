// Battle of Ankara, 28 July 1402. Side a = Timurid Empire, side b = Ottoman Empire.
// The order of battle follows the Wikipedia account (after David Nicolle, Armies of the Ottoman Turks
// 1300–1774, 1983). The exact site on the Çubuk plain is not known, so the ground and the facing of the
// two armies are a reconstruction.
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "ankara-1402",
  bbox: [32.74, 39.9, 33.2, 40.27],
  places: [
    ["Ankara", "Ankara", "city", "left"],
    ["Çubuk", "Çubuk, Ankara", "town", "right"],
    ["Pursaklar", "Pursaklar", "ref", "left"],
  ],
  relief: { exaggerate: 2 },
};

export function build(P) {
  const L = (a, b) => P([a, b]);
  const units = [
    u("timur", "a", "Centre", "cav", null, { short: "Timur (centre)", commander: "Timur", info: "Timur commanded the centre. His army, mostly cavalry and horse archers, also had 32 war elephants; where they stood is not recorded." }),
    u("miran", "a", "Right wing", "cav", null, { short: "Miran Shah (right)", commander: "Miran Shah" }),
    u("rukh", "a", "Left wing", "cav", null, { short: "Shah Rukh (left)", commander: "Shah Rukh" }),
    u("vang", "a", "Vanguard", "cav", null, { short: "Vanguard", commander: "Timur's grandsons", info: "Led by Timur's grandsons." }),
    u("bayezid", "b", "Centre (Janissaries)", "inf", null, { short: "Bayezid & Janissaries", commander: "Sultan Bayezid I", info: "Bayezid commanded the centre with his Janissaries. Captured after the battle; he died in captivity in 1403." }),
    u("suleyman", "b", "Left wing", "cav", null, { short: "Süleyman (left)", commander: "Süleyman Çelebi", info: "Bayezid's son, with the best troops." }),
    u("stefan", "b", "Right wing (Balkan troops)", "cav", null, { short: "Stefan Lazarević (right)", commander: "Stefan Lazarević", info: "The Serbian despot, Bayezid's vassal, with the Balkan troops. His knights cut through the Timurid ranks three times." }),
    u("mehmed", "b", "Rear guard", "cav", null, { short: "Mehmed (rear)", commander: "Mehmed Çelebi" }),
    u("tatars", "b", "Tatars and beylik sipahis", "cav", null, { short: "Tatars & Anatolian beyliks", info: "About a quarter of Bayezid's army were recently conquered Tatars. They, and the sipahis of the Anatolian beyliks, went over to Timur during the battle. Where they stood in the line is not recorded." }),
  ];

  // Timur faced north-east, with Ankara behind him; the Ottomans came back from the north-east.
  const T = { timur: L(40.06, 32.95), miran: L(40.04, 32.985), rukh: L(40.085, 32.915), vang: L(40.075, 32.965) };
  const O = { bayezid: L(40.1, 33.0), suleyman: L(40.08, 33.035), stefan: L(40.125, 32.965), mehmed: L(40.125, 33.03), tatars: L(40.11, 33.05) };
  const S = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, at(v)]));
  const events = [
    {
      t: "1402-07-20T12:00", phase: 0, title: "Timur behind the Ottomans",
      caption: "Bayezid had marched east to meet Timur. Timur instead slipped south-west behind him and camped near Ankara, on the ground and water sources the Ottomans had left. He diverted the Çubuk creek, the main water supply of both armies, into a reservoir near Çubuk. The Ottoman army had to turn back, tired and short of water.",
      units: { timur: at(L(40.0, 32.92)), miran: at(L(39.99, 32.95)), rukh: at(L(40.02, 32.89)), vang: at(L(40.03, 32.94)),
        bayezid: at(L(40.2, 33.12)), suleyman: at(L(40.18, 33.15)), stefan: at(L(40.22, 33.09)), mehmed: at(L(40.235, 33.15)), tatars: at(L(40.2, 33.16)) },
      arrows: [arrow("b", "move", L(40.24, 33.17), L(40.19, 33.1)), arrow("a", "move", L(40.22, 33.03), L(40.235, 33.035))],
    },
    {
      t: "1402-07-28T07:00", phase: 1, title: "The lines",
      caption: "Bayezid took the centre with his Janissaries, his son Süleyman the left with the best troops, and Stefan Lazarević the right with the Balkan troops; his son Mehmed formed the rear guard. Opposite, Timur held the centre, his sons Miran Shah and Shah Rukh the right and left, and his grandsons the vanguard.",
      units: { ...S(T), ...S(O) },
    },
    {
      t: "1402-07-28T09:00", phase: 1, title: "The Ottoman attack",
      caption: "The battle began with a large-scale Ottoman attack, met by swarms of arrows from the Timurid horse archers.",
      units: { suleyman: at(L(40.065, 33.02)), stefan: at(L(40.11, 32.945)), bayezid: at(L(40.09, 32.99)) },
      arrows: [arrow("b", "attack", L(40.08, 33.035), L(40.055, 33.0)), arrow("b", "attack", L(40.125, 32.965), L(40.1, 32.93)), arrow("b", "attack", L(40.1, 33.0), L(40.075, 32.97))],
    },
    {
      t: "1402-07-28T11:00", phase: 1, title: "Desertions",
      caption: "During the fighting the Black Tatars and the sipahis of the Anatolian beyliks left him and joined Timur.",
      units: { tatars: at(L(40.05, 33.01)) },
      arrows: [arrow("b", "move", L(40.11, 33.05), L(40.055, 33.01))],
    },
    {
      t: "1402-07-28T14:00", phase: 1, title: "The Serbian knights",
      caption: "Stefan Lazarević's knights beat off the Timurid attacks and cut through the enemy ranks three times. Stefan urged Bayezid to break out with him; Bayezid refused. The Serbians got away with one of Bayezid's sons and the treasury, and went to Constantinople.",
      units: { stefan: at(L(40.15, 32.86)), rukh: at(L(40.1, 32.94)) },
      arrows: [arrow("b", "attack", L(40.11, 32.945), L(40.09, 32.92), L(40.12, 32.9)), arrow("b", "retreat", L(40.12, 32.9), L(40.16, 32.84))],
    },
    {
      t: "1402-07-28T18:00", phase: 2, title: "The last stand",
      caption: "The final fighting was on a hill above the Çubuk valley, where Bayezid held out with his Janissaries. The Ottoman army was defeated. Bayezid escaped into the nearby mountains with a few hundred horsemen, but Timur surrounded them and he was captured. He died in captivity in 1403.",
      units: { bayezid: at(L(40.14, 33.06), "surrendered"), suleyman: at(L(40.12, 33.1), "routed"), mehmed: at(L(40.19, 33.13), "routed"), stefan: at(L(40.18, 32.8), "gone"),
        timur: at(L(40.1, 33.0)), miran: at(L(40.09, 33.04)), rukh: at(L(40.12, 32.99)), vang: at(L(40.12, 33.03)) },
      arrows: [arrow("b", "retreat", L(40.1, 33.0), L(40.14, 33.06)), arrow("a", "attack", L(40.1, 33.0), L(40.13, 33.05))],
    },
  ];
  return {
    note: "The order of battle follows the Wikipedia account (after David Nicolle, Armies of the Ottoman Turks 1300–1774, 1983). The exact site on the Çubuk plain is not known, so the ground, the facing of the armies and the hill of the last stand are a reconstruction.",
    scope: "tactical",
    clock: "day",
    labels: [
      { text: "Çubuk plain", at: L(40.12, 32.93), kind: "region" },
    ],
    units,
    events,
  };
}
