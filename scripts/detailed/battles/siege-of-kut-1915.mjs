// Siege of Kut, 7 December 1915 – 29 April 1916. Side a = Ottoman Empire, side b = British Empire.
// Generalised from A. J. Barker, The First Iraq War, 1914–1918 (2009), Paul Knight, The British Army in
// Mesopotamia, 1914–1918 (2013), Mesut Uyar, The Ottoman Army and the First World War (2020) and the
// Wikipedia account. The positions of the blocking lines below Kut are approximate.
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "siege-of-kut-1915",
  bbox: [44.2, 32.2, 46.5, 33.45],
  places: [
    ["Baghdad", "Baghdad", "capital", "right"],
    ["Ctesiphon", [33.09, 44.58], "point", "right"],
    ["Kut", "Kut, Wasit", "town", "left"],
  ],
  relief: { exaggerate: 2.5 },
};

export function build(P) {
  const L = (a, b) => P([a, b]);
  const units = [
    u("town", "b", "6th (Poona) Division", "inf", "div", { short: "Townshend (6th Division)", commander: "Maj-Gen. Charles Townshend", info: "British and Indian troops who had advanced up the Tigris towards Baghdad and been checked at Ctesiphon. Besieged in Kut for 147 days; 13,164 men, including six generals, went into captivity, and many of them died on the march into Anatolia and in the camps." }),
    u("cav", "b", "6th Division's cavalry", "cav", "bde", { short: "Cavalry", info: "Sent out of Kut downstream before the ring closed." }),
    u("relief", "b", "Relief force (left bank)", "inf", "corps", { short: "Relief force", commander: "Lt-Gen. Fenton Aylmer, then Lt-Gen. George Gorringe", info: "Assembled downstream of Kut. Its attacks cost about 30,000 killed and wounded in all." }),
    u("relief2", "b", "Relief force (right bank)", "inf", "div", { short: "Relief force (right bank)", info: "Troops of the relief force who attacked south of the Tigris, against the Dujaila redoubt in March and later at Bait Isa." }),
    u("nur", "a", "Ottoman army before Kut", "inf", "army", { short: "Nureddin's army", commander: "Nureddin Pasha, then Halil Pasha", info: "The force that had stopped Townshend at Ctesiphon. The German field marshal Colmar von der Goltz commanded the Ottoman forces in Mesopotamia." }),
    u("ring", "a", "Siege lines around Kut", "inf", "corps", { short: "Siege lines", info: "Surrounded the loop of the Tigris in which Kut lies." }),
    u("block", "a", "Blocking position (left bank)", "inf", "div", { short: "Hanna / Sannaiyat lines", info: "Entrenched lines between the Tigris and the marshes, which the relief force attacked again and again." }),
    u("block2", "a", "Blocking position (right bank)", "inf", "div", { short: "Es Sinn / Dujaila", info: "Entrenchments south of the river, including the Dujaila redoubt." }),
  ];

  const KUT = L(32.505, 45.825);
  const events = [
    {
      t: "1915-11-26T12:00", phase: 0, title: "Back from Ctesiphon",
      caption: "Checked at Ctesiphon on 22–25 November Townshend's 6th (Poona) Division retreated down the Tigris with the Ottoman army following.",
      units: { town: at(L(33.0, 44.8)), cav: at(L(32.98, 44.85)), nur: at(L(33.08, 44.62)) },
      arrows: [arrow("b", "retreat", L(33.09, 44.6), L(32.9, 45.1), L(32.6, 45.6))],
    },
    {
      t: "1915-12-03T12:00", phase: 0, title: "Into Kut",
      caption: "Townshend reached Kut, in a loop of the Tigris, about 3 December, and decided to hold it.",
      units: { town: at(KUT), cav: at(L(32.49, 45.85)), nur: at(L(32.7, 45.5)) },
      arrows: [arrow("b", "retreat", L(33.0, 44.8), L(32.6, 45.6), L(32.51, 45.8)), arrow("a", "move", L(33.08, 44.62), L(32.7, 45.5))],
    },
    {
      t: "1915-12-07T12:00", phase: 0, title: "The ring closes",
      caption: "On 7 December Ottoman forces closed the ring around Kut. Townshend's cavalry got out downstream before it closed. The Ottomans also entrenched across the river below Kut, to block any relief.",
      units: { cav: at(L(32.4, 46.4)), nur: at(L(32.6, 45.8)), ring: at(L(32.53, 45.86)), block: at(L(32.56, 46.05)), block2: at(L(32.44, 45.97)) },
      areas: { kut: { side: "b", poly: [L(32.53, 45.8), L(32.535, 45.84), L(32.51, 45.86), L(32.485, 45.84), L(32.49, 45.8)], label: "Kut" } },
      arrows: [arrow("b", "retreat", L(32.49, 45.85), L(32.4, 46.4)), arrow("a", "move", L(32.7, 45.5), L(32.6, 45.8))],
    },
    {
      t: "1916-01-13T12:00", phase: 1, title: "Sheikh Sa'ad and the Wadi",
      caption: "Aylmer's relief force fought its way up the Tigris at Sheikh Sa'ad on 6–9 January and the Wadi on 13 January, losing heavily. Later in the month it attacked at Hanna, without success.",
      units: { relief: at(L(32.57, 46.18)), block: at(L(32.56, 46.08)) },
      arrows: [arrow("b", "attack", L(32.6, 46.45), L(32.57, 46.28), L(32.57, 46.15))],
      view: { center: L(32.5, 46.02), zoom: 2.4 },
    },
    {
      t: "1916-03-08T12:00", phase: 1, title: "The Dujaila redoubt",
      caption: "On 8 March the relief force attacked the Dujaila redoubt on the south bank, the nearest point to Kut it could reach. The attack failed with about 4,000 casualties.",
      units: { relief2: at(L(32.42, 46.03)), block2: at(L(32.43, 45.96)) },
      arrows: [arrow("b", "attack", L(32.5, 46.15), L(32.42, 46.05), L(32.43, 45.98))],
      view: { center: L(32.5, 46.02), zoom: 2.4 },
    },
    {
      t: "1916-04-22T12:00", phase: 2, title: "Sannaiyat",
      caption: "Under Gorringe the relief force took Fallahiya and Bait Isa in April, but its last attack, at Sannaiyat on 22 April, failed. Aircraft tried to drop supplies into Kut, and an offer of money for the release of the garrison was refused.",
      units: { relief: at(L(32.6, 46.09)), relief2: at(L(32.48, 46.06)), block: at(L(32.555, 46.02)) },
      arrows: [arrow("b", "attack", L(32.57, 46.1), L(32.56, 46.04)), arrow("b", "attack", L(32.47, 46.1), L(32.49, 46.04))],
      view: { center: L(32.5, 46.02), zoom: 2.4 },
    },
    {
      t: "1916-04-29T12:00", phase: 2, title: "Surrender",
      caption: "After 147 days, with its food gone, the garrison surrendered on 29 April 1916. 13,164 men went into captivity, many of whom died on the march into Anatolia and in the camps. British forces retook Kut in February 1917.",
      units: { town: at(KUT, "surrendered") },
      areas: { kut: null },
    },
  ];
  return {
    note: "Positions are approximate, especially those of the lines below Kut. Generalised from A. J. Barker, The First Iraq War, 1914–1918 (2009), Paul Knight, The British Army in Mesopotamia, 1914–1918 (2013), Mesut Uyar, The Ottoman Army and the First World War (2020) and the Wikipedia account.",
    scope: "operational",
    clock: "day",
    labels: [
      { text: "Tigris", at: L(32.8, 45.3), kind: "river", rotate: 35 },
    ],
    units,
    events,
  };
}
