// Operation Market Garden, 17–25 September 1944.
// Side a = Nazi Germany, side b = Allies. Positions generalised from the maps in
// Martin Middlebrook, Arnhem 1944 (1994), Charles B. MacDonald, The Siegfried Line Campaign
// (US Army in World War II, 1963) and Cornelius Ryan, A Bridge Too Far (1974).
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "market-garden-1944",
  bbox: [4.6, 51.15, 6.7, 52.1],
  places: [
    ["Arnhem", [51.9851, 5.8987], "city", "above"],
    ["Oosterbeek", "Oosterbeek", "village", "above"],
    ["Wolfheze", "Wolfheze", "village", "above"],
    ["Driel", "Driel, Overbetuwe", "village", "left"],
    ["Elst", "Elst, Overbetuwe", "village", "right"],
    ["Nijmegen", "Nijmegen", "city", "right"],
    ["Groesbeek", "Groesbeek", "village", "right"],
    ["Grave", "Grave, Netherlands", "village", "left"],
    ["Uden", "Uden", "town", "right"],
    ["Veghel", "Veghel", "town", "left"],
    ["Sint-Oedenrode", "Sint-Oedenrode", "village", "left"],
    ["Son", "Son en Breugel", "village", "right"],
    ["Best", "Best, Netherlands", "village", "left"],
    ["Eindhoven", "Eindhoven", "city", "left"],
    ["Valkenswaard", "Valkenswaard", "town", "left"],
    ["Neerpelt", "Neerpelt", "village", "left"],
    ["'s-Hertogenbosch", [51.6978, 5.3037], "city", "left"],
    ["Wageningen", "Wageningen", "town", "above"],
    ["Kleve", "Kleve", "town", "right"],
    ["Doetinchem", "Doetinchem", "town", "right"],
    ["Arnhem bridge", [51.9775, 5.9133], "ref"],
    ["Nijmegen bridge", [51.8525, 5.8693], "ref"],
  ],
  relief: { exaggerate: 9, riverMinLength: 30 },
};

export function build(P) {
  const L = (a, b) => P([a, b]);
  const F = (...pts) => pts.map(([a, b]) => P([a, b]));

  // A corridor polygon along a road, `km` wide on each side.
  function corridor(stops, km) {
    const pts = stops.map(([a, b]) => [a, b]);
    const left = [];
    const right = [];
    pts.forEach((p, i) => {
      const q = pts[Math.min(i + 1, pts.length - 1)];
      const o = pts[Math.max(i - 1, 0)];
      const dx = (q[1] - o[1]) * Math.cos((p[0] * Math.PI) / 180) * 111;
      const dy = (q[0] - o[0]) * 111;
      const len = Math.hypot(dx, dy) || 1;
      const [nx, ny] = [-dy / len, dx / len];
      left.push(P(p, nx * km, ny * km));
      right.push(P(p, -nx * km, -ny * km));
    });
    return left.concat(right.reverse());
  }
  const road = [[51.215, 5.42], [51.35, 5.46], [51.44, 5.48], [51.51, 5.49], [51.57, 5.46], [51.62, 5.55], [51.66, 5.62], [51.76, 5.74], [51.84, 5.86], [51.89, 5.86], [51.92, 5.85]];

  const units = [
    u("model", "a", "Army Group B headquarters", "hq", "army-group", { short: "Model", commander: "Walter Model", info: "Model was at lunch in Oosterbeek when the gliders landed nearby. He left at once and directed the German response." }),
    u("ss2", "a", "II SS Panzer Corps", "armor", "corps", { short: "II SS Pz Corps", commander: "Wilhelm Bittrich", info: "Two weakened SS panzer divisions refitting north and east of Arnhem after Normandy. Allied intelligence had warning of armour in the area but discounted it." }),
    u("ss9", "a", "9th SS Panzer Division Hohenstaufen", "armor", "div", { short: "9th SS Pz", commander: "Walter Harzer", info: "Blocked the British advance into Arnhem and later attacked the Oosterbeek perimeter." }),
    u("ss10", "a", "10th SS Panzer Division Frundsberg", "armor", "div", { short: "10th SS Pz", commander: "Heinz Harmel", info: "Sent across the Rhine by ferry to defend Nijmegen, then held the road north of the Waal at Elst." }),
    u("krafft", "a", "SS Training Battalion Krafft", "inf", "bn", { short: "Bn Krafft", commander: "Sepp Krafft", info: "A training battalion near Wolfheze that formed a blocking line and delayed the British advance from the landing zones on the first afternoon." }),
    u("fj1", "a", "1st Parachute Army", "inf", "army", { short: "1st FJ Army", commander: "Kurt Student", info: "Held the front facing XXX Corps and attacked the corridor from the west." }),
    u("kgw", "a", "Kampfgruppe Walther", "inf", "regt", { short: "KG Walther", commander: "Erich Walther", info: "A battle group of paratroops and other units north of the Meuse–Escaut canal; later it attacked the corridor at Veghel." }),
    u("d59", "a", "59th Infantry Division", "inf", "div", { short: "59th Div", info: "Fought the 101st Airborne around Best." }),
    u("pz107", "a", "107th Panzer Brigade", "armor", "bde", { short: "107th Pz Bde", commander: "Berndt-Joachim von Maltzahn", info: "Attacked the corridor at Son and Veghel from the east." }),
    u("xxx", "b", "British XXX Corps", "armor", "corps", { short: "XXX Corps", commander: "Lt Gen Brian Horrocks", info: "Had to drive about 100 km up a single road, over the bridges taken by the airborne troops, to relieve the British at Arnhem." }),
    u("gds", "b", "Guards Armoured Division", "armor", "div", { short: "Guards Armd", commander: "Maj. Gen. Allan Adair", trail: true, info: "Led the XXX Corps advance up the road the Americans called 'Hell's Highway'." }),
    u("d43", "b", "43rd (Wessex) Division", "inf", "div", { short: "43rd Div", commander: "Maj. Gen. Ivo Thomas", info: "Reached the Rhine opposite Oosterbeek but could not reinforce the airborne troops in strength." }),
    u("abn101", "b", "US 101st Airborne Division", "para", "div", { short: "101st Abn", commander: "Maj. Gen. Maxwell D. Taylor", info: "Took the bridges and canal crossings from Eindhoven to Veghel. The Son bridge was blown as it arrived and had to be replaced." }),
    u("abn82", "b", "US 82nd Airborne Division", "para", "div", { short: "82nd Abn", commander: "Brig. Gen. James M. Gavin", info: "Took the long bridge at Grave and the Groesbeek heights, and with British tanks captured the Nijmegen bridges on 20 September." }),
    u("abn1", "b", "British 1st Airborne Division", "para", "div", { short: "1st Abn", commander: "Maj. Gen. Roy Urquhart", info: "Landed on heathland several kilometres west of Arnhem, too far from the bridge. Most of the division was held at Oosterbeek." }),
    u("frost", "b", "2nd Parachute Battalion (and attached troops)", "para", "bn", { short: "Frost", commander: "Lt Col John Frost", info: "The only British force to reach the Arnhem road bridge. It held the north end until the morning of 21 September." }),
    u("pol1", "b", "1st Polish Independent Parachute Brigade", "para", "bde", { short: "Polish Para Bde", commander: "Maj. Gen. Stanisław Sosabowski", info: "Its drop was delayed by weather until 21 September, at Driel on the south bank. Few of its men could be ferried across." }),
  ];

  const canal = F([51.27, 4.6], [51.25, 5.0], [51.235, 5.35], [51.22, 5.6], [51.2, 5.85], [51.17, 6.1]);
  const area = (side, pts, label) => ({ side, poly: F(...pts), ...(label ? { label } : {}) });
  const perimeter = area("b", [[51.995, 5.83], [51.99, 5.815], [51.98, 5.812], [51.973, 5.825], [51.975, 5.85], [51.985, 5.855], [51.993, 5.845]], "Oosterbeek");

  const events = [
    {
      t: "1944-09-17T13:30",
      phase: 0,
      title: "The drops",
      caption: "In bright daylight the largest airborne operation yet began: the US 101st landed north of Eindhoven, the 82nd around Grave and Groesbeek, and the British 1st Airborne on heathland west of Arnhem. Not enough aircraft were available to carry everyone at once, so the drops had to be spread over three days.",
      units: {
        abn101: at(P("Son", -2, 3)), abn82: at(P("Groesbeek", -1, -1)), abn1: at(P("Wolfheze", -2, -1.5)), frost: at(P("Wolfheze", -1, -2.5)), xxx: at(L(51.18, 5.38)), gds: at(P("Neerpelt", 0, 1)),
        model: at(P("Oosterbeek", 0, 0.5)), ss2: at(L(52.05, 6.2)), ss9: at(L(52.08, 5.98)), ss10: at(L(52.06, 6.35)), krafft: at(P("Wolfheze", 1.5, 0.5)), fj1: at(P("'s-Hertogenbosch", 3, -4)), kgw: at(L(51.28, 5.45)), d59: at(P("Best", -4, 1)),
      },
      fronts: { main: canal },
      areas: { lzArnhem: area("b", [[52.01, 5.74], [51.99, 5.73], [51.975, 5.77], [51.983, 5.81], [52.0, 5.8]], "Landing zones") },
      arrows: [arrow("b", "air", L(51.75, 4.65), P("Son", -2, 3)), arrow("b", "air", L(51.9, 4.65), P("Groesbeek", -2, -1)), arrow("b", "air", L(52.08, 4.65), P("Wolfheze", -3, -1))],
    },
    {
      t: "1944-09-17T14:35",
      phase: 0,
      title: "XXX Corps attacks",
      caption: "Behind a rolling barrage, the Guards Armoured Division broke out from the bridgehead over the Meuse–Escaut canal. German anti-tank guns knocked out the leading tanks of the Irish Guards, and the advance was slower than planned. In Arnhem, Model left Oosterbeek and organised the defence.",
      units: { gds: at(L(51.28, 5.44)), kgw: at(L(51.3, 5.47)), model: at(P("Doetinchem", -3, -2)), abn101: at(P("Son", 0, 1)), abn82: at(P("Grave", 1, 1)) },
      arrows: [arrow("b", "attack", P("Neerpelt", 0, 1), L(51.3, 5.45)), arrow("a", "move", P("Oosterbeek", 1, 0.5), P("Doetinchem", -3, -2))],
    },
    {
      t: "1944-09-17T20:00",
      phase: 0,
      title: "Frost reaches the bridge",
      caption: "Most of the British 1st Airborne was stopped on its way into Arnhem by Battalion Krafft and the Hohenstaufen. Frost's battalion, taking the river road, reached the north end of the road bridge by evening. The Germans blew the Son bridge as the 101st arrived; the 82nd held Grave bridge but not Nijmegen's. XXX Corps halted at Valkenswaard.",
      units: { frost: at(P("Arnhem bridge", 0, 0.4)), abn1: at(P("Oosterbeek", -1, 0.5)), krafft: at(P("Oosterbeek", 1, 1.5)), ss9: at(P("Arnhem", 0, 1.5)), gds: at(P("Valkenswaard", 0, 0)), abn101: at(P("Son", 0, 0.5)), d59: at(P("Best", -2, 0)) },
      areas: { bridge: area("b", [[51.98, 5.908], [51.978, 5.906], [51.976, 5.912], [51.979, 5.915], [51.981, 5.912]]), corridor: { side: "b", poly: corridor(road.slice(0, 2), 1.4) } },
      arrows: [arrow("b", "attack", P("Wolfheze", -1, -2.5), P("Oosterbeek", 0, -1), P("Arnhem bridge", -1, 0.4))],
    },
    {
      t: "1944-09-18T19:00",
      phase: 1,
      title: "Eindhoven",
      caption: "At Arnhem the Germans attacked Frost across the bridge with armoured cars and half-tracks and were beaten off with heavy loss. Fog in England delayed the second lift. In the evening XXX Corps reached Eindhoven and the Americans at Son; engineers worked through the night to build a Bailey bridge.",
      units: { gds: at(P("Son", 0, -2)), abn101: at(P("Son", 1, 0.5)), ss10: at(P("Nijmegen", 1, 2)), ss9: at(P("Arnhem", -1, 1)), abn1: at(P("Oosterbeek", 0, 0.3)), krafft: at(P("Oosterbeek", 1, 2), "gone") },
      areas: { lzArnhem: null, corridor: { side: "b", poly: corridor(road.slice(0, 5), 1.4) }, area82: area("b", [[51.77, 5.7], [51.745, 5.76], [51.74, 5.88], [51.77, 5.97], [51.81, 5.96], [51.83, 5.86], [51.8, 5.78]]) },
      arrows: [arrow("a", "attack", P("Nijmegen", 1, 4), P("Arnhem bridge", 0, -0.2), P("Arnhem bridge", 0, 0.3))],
    },
    {
      t: "1944-09-19T12:00",
      phase: 1,
      title: "To Nijmegen",
      caption: "The Guards crossed the new bridge at Son early on 19 September and drove through to Grave and the 82nd's area. A first attack on the Nijmegen bridges failed. At Arnhem the British attempts to break through to Frost were thrown back, and the survivors fell back into a perimeter at Oosterbeek. German armour struck at the corridor near Son.",
      units: { gds: at(P("Nijmegen", -2, -3)), xxx: at(P("Uden", 0, 0)), abn82: at(P("Nijmegen", 0, -1.5)), ss10: at(P("Nijmegen", 1, 1.5)), pz107: at(P("Son", 4, 0)), abn1: at(P("Oosterbeek", 0, 0)), ss9: at(P("Oosterbeek", 2.5, 0.5)) },
      areas: { corridor: { side: "b", poly: corridor(road.slice(0, 9), 1.4) }, area82: null, oosterbeek: perimeter },
      arrows: [arrow("a", "attack", P("Son", 5, 0), P("Son", 1, 0)), arrow("b", "attack", P("Nijmegen", -1, -1), P("Nijmegen bridge", 0, -0.5))],
    },
    {
      t: "1944-09-20T19:10",
      phase: 1,
      title: "Crossing the Waal",
      caption: "In the afternoon paratroopers of the 504th Regiment crossed the wide Waal in canvas assault boats under heavy fire, and many were killed in the boats. They seized the north end of the bridges while British and American troops fought into the south end. At about 19:10 Guards tanks crossed the road bridge.",
      units: { abn82: at(P("Nijmegen bridge", -1.5, 1.5)), gds: at(P("Nijmegen bridge", 0, 0.8)), ss10: at(P("Elst", 0, -1)), frost: at(P("Arnhem bridge", 0, 0.4), "routed") },
      areas: { corridor: { side: "b", poly: corridor(road.slice(0, 10), 1.4) } },
      arrows: [arrow("b", "attack", L(51.845, 5.82), L(51.857, 5.83)), arrow("b", "attack", P("Nijmegen", 1, -1), P("Nijmegen bridge", 0, 1))],
    },
    {
      t: "1944-09-21T17:15",
      phase: 2,
      title: "Arnhem bridge falls",
      caption: "Out of ammunition, with the buildings around them burning and many wounded, Frost's men were overrun early on 21 September. That afternoon the Polish brigade dropped at Driel on the south bank, but the ferry had gone. North of Nijmegen, the Guards' tanks were stopped on the open, embanked road at Elst.",
      units: { frost: at(P("Arnhem bridge", 0, 0.4), "surrendered"), pol1: at(P("Driel", 0, 0)), gds: at(P("Elst", 0, -3)), ss10: at(P("Elst", 0, 0.5)), ss9: at(P("Oosterbeek", 2.5, 0.8)), abn1: at(P("Oosterbeek", 0, 0)) },
      areas: { bridge: null },
      arrows: [arrow("b", "air", L(51.8, 5.5), P("Driel", 0, 0)), arrow("a", "attack", P("Oosterbeek", 3, 0.5), P("Oosterbeek", 1, 0.3))],
    },
    {
      t: "1944-09-22T18:00",
      phase: 2,
      title: "Hell's Highway cut",
      caption: "German battle groups attacked the corridor from both sides and cut it at Veghel, halting the flow of supplies for a day; it was cut again on 24 September. Troops of the 43rd Division reached Driel but could get few men across the Rhine.",
      units: { pz107: at(P("Veghel", 3, 0)), kgw: at(P("Veghel", -3, 1)), abn101: at(P("Veghel", 0, -1)), d43: at(P("Driel", 1, -2)), fj1: at(P("Veghel", -8, 3)), d59: at(P("Best", -3, 2), "gone") },
      arrows: [arrow("a", "attack", P("Veghel", 4, 0), P("Veghel", 0.5, 0)), arrow("a", "attack", P("Veghel", -4, 1), P("Veghel", -0.5, 0))],
    },
    {
      t: "1944-09-25T22:00",
      phase: 3,
      title: "Operation Berlin",
      caption: "With the perimeter shrinking under shellfire, the survivors of the 1st Airborne were withdrawn across the Rhine in boats on the night of 25–26 September, leaving their wounded behind. Most of the division had been killed or captured. The Allies held a long salient to Nijmegen, but not a crossing of the Rhine.",
      units: { abn1: at(P("Oosterbeek", 0, -0.5), "routed"), pol1: at(P("Driel", 0, 0.5)), d43: at(P("Driel", 1, -1)), ss9: at(P("Oosterbeek", 2, 0.6)), frost: at(P("Arnhem bridge"), "gone"), pz107: at(P("Veghel", 6, 0)), kgw: at(P("Veghel", -6, 1)) },
      areas: { oosterbeek: { ...perimeter, poly: F([51.988, 5.83], [51.985, 5.82], [51.977, 5.82], [51.973, 5.83], [51.975, 5.845], [51.983, 5.848], [51.988, 5.84]) } },
      arrows: [arrow("b", "retreat", P("Oosterbeek", 0, -0.5), P("Driel", 1, 1.5))],
    },
  ];

  // Story camera: centre and zoom for close-up events.
  const VIEWS = {2: [[51.98, 5.86], 3.2], 3: [[51.6, 5.6], 1.5], 5: [[51.86, 5.85], 3], 6: [[51.95, 5.86], 2.8], 7: [[51.75, 5.65], 1.8], 8: [[51.975, 5.83], 4]};
  for (const [i, [c, zoom]] of Object.entries(VIEWS)) events[i].view = { center: P(c), zoom };

  return {
    note: "Positions are approximate, generalised from Martin Middlebrook, Arnhem 1944 (1994), Charles B. MacDonald, The Siegfried Line Campaign (1963) and Cornelius Ryan, A Bridge Too Far (1974). The corridor is drawn schematically along the main road.",
    scope: "operational",
    clock: "hour",
    labels: [
      { text: "Lower Rhine", at: L(51.955, 5.72), kind: "river" },
      { text: "Waal", at: L(51.88, 5.55), kind: "river" },
      { text: "Maas", at: L(51.78, 5.5), kind: "river" },
      { text: "Meuse–Escaut canal", at: L(51.2, 5.05), kind: "river" },
      { text: "Reichswald", at: L(51.76, 6.03), kind: "region" },
      { text: "THE ISLAND", at: L(51.9, 5.74), kind: "region" },
    ],
    units,
    events,
  };
}
