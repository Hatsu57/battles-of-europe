// Battle of the Yarmuk, 15–20 August 636. Side a = Rashidun Caliphate, side b = Byzantine Empire.
// The battlefield and the day-by-day sequence are reconstructions from the Arab sources, after
// David Nicolle, Yarmuk AD 636 (1994) and Walter E. Kaegi, Byzantium and the Early Islamic Conquests (1992).
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "yarmuk-636",
  bbox: [35.78, 32.6, 36.15, 32.98],
  places: [
    ["Daraa", "Daraa, Syria", "town", "right"],
    ["Nawa", "Nawa, Syria", "town", "right"],
    ["Tasil", "Tasil, Syria", "village", "left"],
    ["Muzayrib", "Muzayrib, Syria", "village", "right"],
  ],
  relief: { exaggerate: 2.2 },
};

export function build(P) {
  const L = (a, b) => P([a, b]);
  const units = [
    u("khalid", "a", "Mobile guard (cavalry)", "cav", null, { short: "Khalid's cavalry", commander: "Khalid ibn al-Walid", info: "The cavalry reserve Khalid used to restore the line wherever it gave way. On the last day he massed the Muslim cavalry, said to be about 8,000, into one force." }),
    u("amr", "a", "Right wing", "inf", null, { short: "Amr (right)", commander: "Amr ibn al-As", info: "Bore the brunt of the attacks of Qanatir's troops on the second and fourth days. Amr later led the conquest of Egypt." }),
    u("shur", "a", "Centre right", "inf", null, { short: "Shurahbil", commander: "Shurahbil ibn Hasana" }),
    u("abu", "a", "Centre left", "inf", null, { short: "Abu Ubayda", commander: "Abu Ubayda ibn al-Jarrah", info: "The commander-in-chief in Syria, who handed field command to Khalid for the battle." }),
    u("yazid", "a", "Left wing", "inf", null, { short: "Yazid (left)", commander: "Yazid ibn Abi Sufyan", info: "Overrun on the second day, then rallied." }),
    u("ikrima", "a", "Ikrima's regiment", "cav", null, { short: "Ikrima", commander: "Ikrima ibn Abi Jahl", info: "Covered the retreat of the Muslim right on the fourth day and was destroyed; Ikrima was killed." }),
    u("dirar", "a", "Dirar's cavalry", "cav", null, { short: "Dirar (500 horse)", commander: "Dirar ibn al-Azwar", info: "Sent with about 500 horsemen on the night of the fifth day to seize the bridge over the Wadi al-Ruqqad behind the Byzantine army." }),
    u("vahan", "b", "Byzantine headquarters", "hq", null, { short: "Vahan", commander: "Vahan", info: "An Armenian general, commander-in-chief of the Byzantine army. Killed in the battle." }),
    u("qan", "b", "Left wing (Slavs)", "inf", null, { short: "Qanatir (left)", commander: "Qanatir (Buccinator)", info: "Led the strongest Byzantine attacks, against the Muslim right, on the second and fourth days." }),
    u("dair", "b", "Centre", "inf", null, { short: "Dairjan (centre)", commander: "Dairjan", info: "Killed in the battle." }),
    u("greg", "b", "Right wing", "inf", null, { short: "Gregory (right)", commander: "Gregory" }),
    u("jabala", "b", "Ghassanid Arab cavalry", "cav", null, { short: "Jabala (Ghassanids)", commander: "Jabala ibn al-Ayham", info: "Christian Arab allies of Byzantium, used as a screen in front of the army." }),
    u("bcav", "b", "Byzantine cavalry", "cav", null, { short: "Byzantine cavalry", info: "On the last day Khalid's massed cavalry drove it from the field, leaving the infantry without cover." }),
  ];

  // Lines: Byzantines facing east with the Ruqqad ravine behind them; Muslims facing west.
  const B = { qan: L(32.852, 35.925), dair: L(32.815, 35.928), greg: L(32.775, 35.93), vahan: L(32.815, 35.905), bcav: L(32.835, 35.9), jabala: L(32.815, 35.952) };
  const M = { amr: L(32.852, 35.985), shur: L(32.825, 35.99), abu: L(32.797, 35.99), yazid: L(32.77, 35.987), khalid: L(32.81, 36.025), ikrima: L(32.84, 36.01), dirar: L(32.8, 36.04) };
  const events = [
    {
      t: "0636-07-25T12:00",
      phase: 0,
      title: "Facing each other",
      caption: "The Byzantine army had advanced from Antioch and camped near the Wadi al-Ruqqad. The Muslim armies, having given up Damascus, gathered further east towards Dar'a. A probe by Jabala's Ghassanid cavalry was driven off by Khalid's mobile guard, and about a month of talks followed.",
      units: { vahan: at(L(32.85, 35.9)), qan: at(L(32.87, 35.91)), dair: at(L(32.845, 35.915)), greg: at(L(32.82, 35.915)), bcav: at(L(32.86, 35.89)), jabala: at(L(32.8, 35.97)),
        amr: at(L(32.76, 36.06)), shur: at(L(32.745, 36.07)), abu: at(L(32.73, 36.075)), yazid: at(L(32.715, 36.07)), khalid: at(L(32.77, 36.03)), ikrima: at(L(32.75, 36.085)), dirar: at(L(32.735, 36.09)) },
      arrows: [arrow("b", "attack", L(32.82, 35.95), L(32.79, 36.0)), arrow("a", "attack", L(32.77, 36.03), L(32.795, 35.985))],
    },
    {
      t: "0636-08-15T12:00",
      phase: 1,
      title: "Day one",
      caption: "Both armies drew up across the plain, the Byzantines with the Ruqqad ravine behind them. Around midday part of the Byzantine infantry made a limited attack, and both sides broke off at sunset.",
      units: { ...Object.fromEntries(Object.entries(B).map(([k, v]) => [k, at(v)])), ...Object.fromEntries(Object.entries(M).map(([k, v]) => [k, at(v)])) },
      arrows: [arrow("b", "attack", L(32.815, 35.94), L(32.81, 35.975)), arrow("b", "attack", L(32.79, 35.94), L(32.79, 35.975))],
    },
    {
      t: "0636-08-16T12:00",
      phase: 1,
      title: "Day two",
      caption: "A pre-dawn Byzantine attack drove back the Muslim right under Amr, as Qanatir's troops pressed forward. Khalid's cavalry counter-attacked their flank. On the other wing Yazid's men were overrun and fled towards the camp, then rallied.",
      units: { qan: at(L(32.855, 35.965)), amr: at(L(32.86, 36.03)), khalid: at(L(32.87, 36.0)), greg: at(L(32.773, 35.965)), yazid: at(L(32.765, 36.035), "routed") },
      arrows: [arrow("b", "attack", L(32.855, 35.94), L(32.857, 35.99)), arrow("a", "attack", L(32.87, 36.0), L(32.862, 35.97)), arrow("b", "attack", L(32.775, 35.94), L(32.77, 35.98))],
    },
    {
      t: "0636-08-17T12:00",
      phase: 1,
      title: "Day three",
      caption: "Vahan shifted his effort against the Muslim right. Khalid struck the flanks of the attacking Byzantine centre and left, and by dusk both armies were back where they had started.",
      units: { qan: at(B.qan), greg: at(B.greg), amr: at(M.amr), yazid: at(M.yazid), khalid: at(L(32.84, 36.02)), dair: at(L(32.82, 35.945)) },
      arrows: [arrow("a", "attack", L(32.84, 36.02), L(32.825, 35.96))],
    },
    {
      t: "0636-08-18T12:00",
      phase: 1,
      title: "The Day of Lost Eyes",
      caption: "Qanatir attacked the Muslim right again. Byzantine archers caused such losses, many men being hit in the eyes, that the Arab sources remember it as the 'Day of Lost Eyes'. Ikrima's regiment covered the retreat of the right and was destroyed.",
      units: { qan: at(L(32.855, 35.97)), amr: at(L(32.86, 36.035)), ikrima: at(L(32.85, 35.995), "gone"), dair: at(L(32.818, 35.955)), shur: at(L(32.825, 36.005)) },
      arrows: [arrow("b", "attack", L(32.855, 35.945), L(32.855, 35.99)), arrow("b", "attack", L(32.82, 35.935), L(32.823, 35.98))],
    },
    {
      t: "0636-08-19T20:00",
      phase: 2,
      title: "Day five: the bridge",
      caption: "Vahan asked for a truce; Khalid refused. He gathered the Muslim cavalry into one force and, in the night, sent Dirar with about 500 horsemen round the Byzantine flank to seize the bridge over the Wadi al-Ruqqad, the Byzantines' line of retreat.",
      units: { qan: at(B.qan), dair: at(B.dair), amr: at(M.amr), shur: at(M.shur), khalid: at(L(32.83, 36.03)), dirar: at(L(32.8, 35.875)) },
      arrows: [arrow("a", "move", L(32.79, 36.03), L(32.745, 35.98), L(32.75, 35.9), L(32.795, 35.878))],
    },
    {
      t: "0636-08-20T09:00",
      phase: 2,
      title: "Day six: the cavalry battle",
      caption: "The Muslim cavalry drove the Byzantine cavalry away to the north, separating it from the infantry. Khalid then turned against the rear of the Byzantine left and centre while the Muslim infantry attacked their front.",
      units: { khalid: at(L(32.86, 35.91)), bcav: at(L(32.93, 35.905), "routed"), jabala: at(L(32.94, 35.94), "routed"), amr: at(L(32.85, 35.96)), shur: at(L(32.82, 35.96)), abu: at(L(32.795, 35.96)), yazid: at(L(32.77, 35.96)) },
      arrows: [arrow("a", "attack", L(32.84, 36.0), L(32.87, 35.92), L(32.91, 35.905)), arrow("a", "attack", L(32.86, 35.91), L(32.845, 35.915)), arrow("b", "retreat", L(32.86, 35.9), L(32.93, 35.905))],
    },
    {
      t: "0636-08-20T16:00",
      phase: 2,
      title: "Into the ravines",
      caption: "Attacked from front and rear, the Byzantine infantry fell back west towards the bridge, which Dirar's men held. Thousands died in the ravines of the Ruqqad and the Yarmuk. Vahan was killed. Heraclius abandoned Syria.",
      units: { qan: at(L(32.84, 35.89), "gone"), dair: at(L(32.81, 35.89), "gone"), greg: at(L(32.77, 35.895), "gone"), vahan: at(L(32.81, 35.885), "gone"), khalid: at(L(32.85, 35.9)), amr: at(L(32.85, 35.915)), shur: at(L(32.82, 35.918)), abu: at(L(32.795, 35.918)), yazid: at(L(32.77, 35.92)) },
      arrows: [arrow("b", "retreat", L(32.82, 35.925), L(32.81, 35.885)), arrow("b", "retreat", L(32.78, 35.925), L(32.77, 35.885)), arrow("a", "attack", L(32.8, 35.955), L(32.8, 35.925))],
    },
  ];
  return {
    note: "Positions are a schematic reconstruction. The battle is known mainly from Arab accounts written long afterwards, and historians disagree about the exact battlefield, the order of the days and the numbers. After David Nicolle, Yarmuk AD 636 (1994) and Walter E. Kaegi, Byzantium and the Early Islamic Conquests (1992).",
    scope: "tactical",
    clock: "day",
    labels: [
      { text: "Yarmuk", at: L(32.695, 35.95), kind: "river" },
      { text: "Wadi al-Ruqqad", at: L(32.86, 35.86), kind: "river", rotate: -80 },
      { text: "HAURAN", at: L(32.93, 36.08), kind: "region" },
      { text: "GOLAN", at: L(32.95, 35.82), kind: "region" },
    ],
    units,
    events,
  };
}
