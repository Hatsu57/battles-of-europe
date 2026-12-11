// Battle of Megiddo, 19–25 September 1918. Side a = British Empire and allies, side b = Ottoman Empire.
// Fronts and movements generalised from the maps in Cyril Falls, Military Operations Egypt and
// Palestine vol. II (1930) and Armageddon: 1918 (1964), with Edward J. Erickson, Ordered to Die (2001).
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "megiddo-1918",
  bbox: [34.6, 31.85, 36.25, 32.95],
  places: [
    ["Haifa", "Haifa", "city", "left"],
    ["Acre", "Acre, Israel", "town", "left"],
    ["Nazareth", "Nazareth", "town", "right"],
    ["Afula", "Afula", "town", "left"],
    ["Megiddo", [32.585, 35.184], "point", "left"],
    ["Beisan", "Beit She'an", "town", "right"],
    ["Jenin", "Jenin", "town", "left"],
    ["Tulkarm", "Tulkarm", "town", "left"],
    ["Nablus", "Nablus", "town", "right"],
    ["Jaffa", "Jaffa", "town", "left"],
    ["Es Salt", "As-Salt", "town", "right"],
    ["Amman", "Amman", "city", "right"],
    ["Daraa", "Daraa, Syria", "town", "right"],
  ],
  relief: { exaggerate: 1.6 },
};

export function build(P) {
  const L = (a, b) => P([a, b]);
  const units = [
    u("xxi", "a", "XXI Corps", "inf", "corps", { short: "XXI Corps", commander: "Lt-Gen. Edward Bulfin", info: "Infantry divisions massed on a narrow front on the coastal plain. They attacked at 04:30 on 19 September behind a heavy barrage and broke the Ottoman line within hours." }),
    u("dmc", "a", "Desert Mounted Corps", "cav", "corps", { short: "Desert Mounted Corps", trail: true, commander: "Lt-Gen. Harry Chauvel", info: "Australian, British, Indian and New Zealand mounted troops. They rode north through the gap, over the Carmel passes and into the Jezreel Valley." }),
    u("dmc2", "a", "Desert Mounted Corps (northern column)", "cav", "div", { short: "Mounted column", trail: true, info: "Part of the Desert Mounted Corps, which rode for Nazareth and later took Haifa and Acre." }),
    u("xx", "a", "XX Corps", "inf", "corps", { short: "XX Corps", commander: "Lt-Gen. Philip Chetwode", info: "Attacked in the Judean hills towards Nablus." }),
    u("chaytor", "a", "Chaytor's Force", "cav", "div", { short: "Chaytor's Force", commander: "Maj-Gen. Edward Chaytor", info: "A mixed force in the Jordan valley, whose activity had helped persuade the Ottomans that the attack would come there. It crossed the Jordan and took Es Salt and Amman." }),
    u("arab", "a", "Arab Northern Army", "cav", "army", { short: "Arab Northern Army", commander: "Emir Faisal", info: "The Hejaz forces of the Arab Revolt, with British advisers including T. E. Lawrence. They cut the railways around Daraa." }),
    u("raf", "a", "Royal Air Force", "air", null, { short: "RAF", info: "Allied aircraft had command of the air. On 21 September they caught the Seventh Army's columns on the road down to the Jordan and destroyed them." }),
    u("liman", "b", "Yildirim Army Group", "hq", "army-group", { short: "Liman von Sanders", commander: "Gen. Otto Liman von Sanders", info: "The German commander of the Ottoman armies in Palestine, with his headquarters at Nazareth. He escaped capture there on 20 September." }),
    u("a8", "b", "Eighth Army", "inf", "army", { short: "Eighth Army", commander: "Cevat Pasha", info: "Held the coastal sector, where the main blow fell." }),
    u("a7", "b", "Seventh Army", "inf", "army", { short: "Seventh Army", commander: "Mustafa Kemal Pasha", info: "Held the Judean hills around Nablus. Its line of retreat ran down the road to the Jordan, where aircraft destroyed it. Mustafa Kemal later became the founder of the Turkish Republic." }),
    u("a4", "b", "Fourth Army", "inf", "army", { short: "Fourth Army", commander: "Cemal Pasha (Mersinli)", info: "Held the land east of the Jordan, around Es Salt and Amman." }),
  ];

  const f0 = [L(32.18, 34.8), L(32.15, 34.93), L(32.1, 35.05), L(32.04, 35.16), L(31.99, 35.28), L(31.96, 35.42), L(31.93, 35.55), L(31.87, 35.6)];
  const f1 = [L(32.42, 34.88), L(32.34, 35.02), L(32.22, 35.12), L(32.08, 35.18), L(31.99, 35.28), L(31.96, 35.42), L(31.93, 35.55), L(31.87, 35.6)];
  const events = [
    {
      t: "1918-09-18T12:00", phase: 0, title: "The deception",
      caption: "Allenby had deceived the Ottomans into expecting his attack in the Jordan valley, while he secretly massed infantry and cavalry on the coast. The Eighth and Seventh Armies held the line from the sea to the Jordan, the Fourth Army the land beyond it.",
      units: { xxi: at(L(32.12, 34.85)), dmc: at(L(32.06, 34.82)), dmc2: at(L(32.03, 34.83)), xx: at(L(31.97, 35.2)), chaytor: at(L(31.9, 35.5)), arab: at(L(32.3, 36.22)), raf: at(L(31.98, 34.95)),
        liman: at(L(32.7, 35.3)), a8: at(L(32.2, 34.98)), a7: at(L(32.12, 35.25)), a4: at(L(32.0, 35.75)) },
      fronts: { main: f0 },
    },
    {
      t: "1918-09-19T12:00", phase: 0, title: "Breakthrough",
      caption: "At 04:30 on 19 September XXI Corps attacked on the coastal plain behind a heavy barrage. Within a few hours the Ottoman line was broken and swung back like a door, and the Desert Mounted Corps rode north through the gap along the coast.",
      units: { xxi: at(L(32.3, 34.95)), dmc: at(L(32.45, 34.95)), dmc2: at(L(32.4, 34.9)), a8: at(L(32.34, 35.08), "routed"), xx: at(L(32.03, 35.22)) },
      fronts: { main: f1 },
      arrows: [arrow("a", "attack", L(32.12, 34.85), L(32.3, 34.95)), arrow("a", "move", L(32.06, 34.82), L(32.3, 34.88), L(32.45, 34.95))],
    },
    {
      t: "1918-09-20T12:00", phase: 1, title: "The cavalry behind the lines",
      caption: "Crossing the Carmel passes, the cavalry came down into the Jezreel Valley past ancient Megiddo and took Afula, Beisan and Jenin, closing the roads behind the Ottoman armies. At Nazareth Liman von Sanders escaped capture by a narrow margin.",
      units: { dmc: at(L(32.5, 35.5)), dmc2: at(L(32.7, 35.29)), liman: at(L(32.85, 35.5)), raf: at(L(32.35, 35.2)) },
      arrows: [arrow("a", "move", L(32.45, 34.95), L(32.58, 35.18), L(32.6, 35.29), L(32.5, 35.5)), arrow("a", "move", L(32.4, 34.9), L(32.58, 35.17), L(32.7, 35.28))],
    },
    {
      t: "1918-09-21T12:00", phase: 1, title: "The road to the Jordan",
      caption: "With the cavalry across its rear, the Seventh Army tried to escape eastwards down the road from Nablus to the Jordan. Aircraft caught its columns in the narrow valley and destroyed them. East of the Jordan, Arab forces cut the railway at Daraa.",
      units: { a7: at(L(32.26, 35.4), "routed"), a8: at(L(32.36, 35.18), "surrendered"), xx: at(L(32.2, 35.25)), xxi: at(L(32.35, 35.05)), raf: at(L(32.28, 35.35)), arab: at(L(32.6, 36.15)) },
      arrows: [arrow("b", "retreat", L(32.2, 35.27), L(32.27, 35.4)), arrow("a", "air", L(32.0, 34.95), L(32.27, 35.37))],
    },
    {
      t: "1918-09-23T12:00", phase: 2, title: "Across the Jordan",
      caption: "Chaytor's Force took the Jordan crossing at Jisr ed Damieh and then Es Salt. On the coast Haifa and Acre fell.",
      units: { chaytor: at(L(32.04, 35.73)), dmc2: at(L(32.8, 35.0)), a7: at(L(32.26, 35.45), "gone"), a4: at(L(31.97, 35.9)) },
      arrows: [arrow("a", "attack", L(31.9, 35.5), L(32.1, 35.55), L(32.04, 35.73)), arrow("a", "move", L(32.7, 35.29), L(32.8, 35.02))],
    },
    {
      t: "1918-09-25T12:00", phase: 2, title: "Amman",
      caption: "Chaytor's Force took Amman on 25 September. The Fourth Army fell back northwards towards Daraa and Damascus, and the advance on Damascus began. Damascus fell on 1 October.",
      units: { chaytor: at(L(31.95, 35.92)), a4: at(L(32.45, 36.05), "routed"), dmc: at(L(32.6, 35.6)) },
      arrows: [arrow("a", "attack", L(32.04, 35.73), L(31.95, 35.9)), arrow("b", "retreat", L(31.97, 35.9), L(32.45, 36.05)), arrow("a", "move", L(32.55, 35.5), L(32.8, 35.6))],
    },
  ];
  return {
    note: "Fronts and movements are generalised from the maps in Cyril Falls, Military Operations Egypt and Palestine vol. II (1930) and Armageddon: 1918 (1964), with Edward J. Erickson, Ordered to Die (2001), and the Wikipedia account.",
    scope: "operational",
    clock: "day",
    labels: [
      { text: "Mediterranean Sea", at: L(32.5, 34.72), kind: "sea", rotate: -75 },
      { text: "Jezreel Valley", at: L(32.62, 35.2), kind: "region" },
      { text: "Judean hills", at: L(32.0, 35.13), kind: "region" },
      { text: "Jordan", at: L(32.3, 35.56), kind: "river", rotate: -85 },
    ],
    units,
    events,
  };
}
