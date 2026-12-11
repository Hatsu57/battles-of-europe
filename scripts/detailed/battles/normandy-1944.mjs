// Battle of Normandy, 6 June – 25 August 1944.
// Side a = Allies, side b = Nazi Germany. Positions generalised from the maps in the
// US Army official histories (Gordon A. Harrison, Cross-Channel Attack, 1951; Martin Blumenson,
// Breakout and Pursuit, 1961), L. F. Ellis, Victory in the West vol. I (1962), and Max Hastings, Overlord (1984).
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "normandy-1944",
  bbox: [-2.0, 47.9, 2.5, 49.8],
  places: [
    ["Paris", "Paris, France", "capital", "right"],
    ["Cherbourg", "Cherbourg-en-Cotentin", "town", "above"],
    ["Sainte-Mère-Église", "Sainte-Mère-Église", "village", "left"],
    ["Carentan", "Carentan-les-Marais", "village", "left"],
    ["Bayeux", "Bayeux", "town", "below"],
    ["Caen", "Caen", "city", "below"],
    ["Saint-Lô", "Saint-Lô", "town", "left"],
    ["Villers-Bocage", "Villers-Bocage, Calvados", "village", "left"],
    ["Coutances", "Coutances", "town", "left"],
    ["Avranches", "Avranches", "town", "left"],
    ["Mortain", [48.6483, -0.9403], "village", "right"],
    ["Vire", "Vire Normandie", "town", "right"],
    ["Falaise", "Falaise, Calvados", "town", "right"],
    ["Argentan", "Argentan", "town", "below"],
    ["Chambois", "Chambois, Orne", "village", "right"],
    ["Alençon", "Alençon", "town", "below"],
    ["Le Mans", "Le Mans", "city", "below"],
    ["Rennes", "Rennes", "city", "below"],
    ["Lisieux", "Lisieux", "town", "above"],
    ["Rouen", "Rouen", "city", "above"],
    ["Le Havre", "Le Havre", "city", "above"],
    ["Évreux", "Évreux", "town", "above"],
    ["Chartres", "Chartres", "town", "below"],
    ["Mantes", "Mantes-la-Jolie", "town", "above"],
    ["Utah", [49.415, -1.175], "point", "right"],
    ["Omaha", [49.37, -0.87], "point", "above"],
    ["Gold", [49.345, -0.58], "point", "above"],
    ["Juno", [49.335, -0.43], "point", "above"],
    ["Sword", [49.295, -0.3], "point", "above"],
    ["Pegasus Bridge", [49.2421, -0.2744], "ref"],
  ],
  relief: { exaggerate: 3.2 },
};

export function build(P) {
  const F = (...pts) => pts.map(([a, b]) => P([a, b]));
  const L = (a, b) => P([a, b]);

  const units = [
    u("abn6", "a", "British 6th Airborne Division", "para", "div", { short: "6th Abn", commander: "Maj. Gen. Richard Gale", info: "Dropped east of the Orne in the night to seize the bridges at Bénouville (Pegasus Bridge) and Ranville, destroy the Merville battery and guard the eastern flank." }),
    u("abn82", "a", "US 82nd Airborne Division", "para", "div", { short: "82nd Abn", commander: "Maj. Gen. Matthew B. Ridgway", info: "Dropped, widely scattered, around Sainte-Mère-Église, which it took in the night." }),
    u("abn101", "a", "US 101st Airborne Division", "para", "div", { short: "101st Abn", commander: "Maj. Gen. Maxwell D. Taylor", info: "Dropped behind Utah Beach to secure the causeways inland; it took Carentan on 12 June." }),
    u("vii", "a", "US VII Corps", "inf", "corps", { short: "VII Corps", commander: "Maj. Gen. J. Lawton Collins", info: "Landed at Utah with light losses, took Cherbourg, and led the Cobra breakthrough." }),
    u("v", "a", "US V Corps", "inf", "corps", { short: "V Corps", commander: "Maj. Gen. Leonard T. Gerow", info: "Landed at Omaha with the 1st and 29th Infantry Divisions. The beach was the bloodiest of D-Day; by nightfall the troops held only a shallow strip." }),
    u("d50", "a", "British 50th (Northumbrian) Division", "inf", "div", { short: "50th Div", commander: "Maj. Gen. Douglas Graham", info: "Landed at Gold Beach (XXX Corps) and came close to Bayeux, which it entered on 7 June." }),
    u("d3c", "a", "3rd Canadian Infantry Division", "inf", "div", { short: "3rd Cdn Div", commander: "Maj. Gen. Rod Keller", info: "Landed at Juno Beach (I Corps) and advanced further inland than any other division on D-Day." }),
    u("d3b", "a", "British 3rd Infantry Division", "inf", "div", { short: "3rd Div", commander: "Maj. Gen. Tom Rennie", info: "Landed at Sword Beach (I Corps). Caen was its objective for D-Day; it did not fall until July." }),
    u("us1", "a", "First US Army", "inf", "army", { short: "1st US Army", commander: "Omar Bradley, then Courtney Hodges (from 1 August)", info: "Fought through the bocage, the hedgerow country, to Saint-Lô." }),
    u("uk2", "a", "British Second Army", "inf", "army", { short: "2nd Army", commander: "Miles Dempsey", info: "Its attacks around Caen, such as Epsom and Goodwood, drew most German armour onto the British and Canadian front." }),
    u("ca1", "a", "First Canadian Army", "inf", "army", { short: "1st Cdn Army", commander: "Harry Crerar", info: "Became operational on 23 July. Its Operations Totalize and Tractable drove south towards Falaise." }),
    u("us3", "a", "Third US Army", "armor", "army", { short: "3rd US Army", commander: "George S. Patton", trail: true, info: "Activated on 1 August, it poured through the gap at Avranches into Brittany and then east to the Seine." }),
    u("us30", "a", "US 30th Infantry Division", "inf", "div", { short: "30th Div", commander: "Maj. Gen. Leland S. Hobbs", info: "Held Mortain and Hill 314 against the German counter-attack of 7 August; a battalion on the hill was cut off for days and held." }),
    u("pol1", "a", "Polish 1st Armoured Division", "armor", "div", { short: "1st Polish Armd", commander: "Maj. Gen. Stanisław Maczek", info: "Closed the Falaise pocket at Chambois and held Hill 262 (Mont Ormel) against Germans trying to break out and break in." }),
    u("fr2db", "a", "French 2nd Armoured Division", "armor", "div", { short: "2e DB", commander: "Maj. Gen. Philippe Leclerc", info: "Fought with Patton's army at Alençon and Argentan, then was sent to liberate Paris." }),
    u("a7", "b", "German 7th Army", "inf", "army", { short: "7th Army", commander: "Friedrich Dollmann, then Paul Hausser (from late June)", info: "Defended Normandy and Brittany. Much of it was trapped in the Falaise pocket." }),
    u("pgw", "b", "Panzer Group West (5th Panzer Army)", "armor", "army", { short: "Pz Group West", commander: "Leo Geyr von Schweppenburg, then Heinrich Eberbach", info: "Controlled the panzer divisions facing the British and Canadians around Caen. Renamed 5th Panzer Army in August." }),
    u("d709", "b", "709th Infantry Division", "inf", "div", { short: "709th Div", commander: "Karl-Wilhelm von Schlieben", info: "Static division on the Cotentin coast. Schlieben surrendered at Cherbourg on 26 June, after the port had been wrecked." }),
    u("d352", "b", "352nd Infantry Division", "inf", "div", { short: "352nd Div", commander: "Dietrich Kraiss", info: "A field division whose presence behind Omaha the Allies had not detected in time; it inflicted heavy losses on the landing." }),
    u("d716", "b", "716th Infantry Division", "inf", "div", { short: "716th Div", commander: "Wilhelm Richter", info: "Static division holding the coast behind Gold, Juno and Sword. It was largely destroyed on D-Day." }),
    u("pz21", "b", "21st Panzer Division", "armor", "div", { short: "21st Pz", commander: "Edgar Feuchtinger", info: "The only panzer division near the beaches. Its afternoon counter-attack reached the coast between Juno and Sword, then pulled back." }),
    u("ss12", "b", "12th SS Panzer Division Hitlerjugend", "armor", "div", { short: "12th SS Pz", commander: "Fritz Witt, then Kurt Meyer", info: "Fought the Canadians and British around Caen from 7 June to Falaise. Its men murdered Canadian prisoners in June." }),
    u("lehr", "b", "Panzer Lehr Division", "armor", "div", { short: "Pz Lehr", commander: "Fritz Bayerlein", info: "Fought at Tilly-sur-Seulles, then west of Saint-Lô, where the Cobra carpet bombing wrecked it." }),
    u("fj2", "b", "II Parachute Corps", "para", "corps", { short: "II FJ Corps", commander: "Eugen Meindl", info: "Paratroops fighting as infantry in the bocage around Saint-Lô." }),
    u("pz2", "b", "2nd Panzer Division", "armor", "div", { short: "2nd Pz", commander: "Heinrich von Lüttwitz", info: "Led the Mortain counter-attack, Operation Lüttich, on 7 August." }),
    u("paris", "b", "Paris garrison", "inf", null, { short: "Paris garrison", commander: "Dietrich von Choltitz", info: "Choltitz did not carry out Hitler's order to destroy the city (his own later account of why is disputed) and surrendered on 25 August." }),
  ];

  const sea = (a, b) => L(a, b);
  const area = (side, pts, label) => ({ side, poly: F(...pts), ...(label ? { label } : {}) });

  const f3 = F([49.5, -1.27], [49.43, -1.42], [49.33, -1.4], [49.27, -1.25], [49.22, -1.05], [49.09, -0.8], [49.15, -0.62], [49.2, -0.48], [49.22, -0.37], [49.2, -0.25], [49.25, -0.12], [49.29, -0.12]);
  const f4 = F([49.3, -1.6], [49.27, -1.4], [49.25, -1.25], [49.18, -1.1], [49.12, -0.95], [49.09, -0.8], [49.13, -0.62], [49.12, -0.52], [49.16, -0.45], [49.21, -0.38], [49.2, -0.25], [49.25, -0.12], [49.29, -0.12]);
  const f5 = F([49.22, -1.58], [49.2, -1.38], [49.18, -1.2], [49.15, -1.1], [49.1, -0.95], [49.09, -0.8], [49.11, -0.62], [49.11, -0.5], [49.19, -0.4], [49.17, -0.36], [49.18, -0.28], [49.22, -0.18], [49.29, -0.12]);
  const f6 = F([49.18, -1.58], [49.15, -1.35], [49.12, -1.2], [49.1, -1.08], [49.08, -0.95], [49.08, -0.8], [49.1, -0.62], [49.1, -0.48], [49.11, -0.36], [49.12, -0.24], [49.15, -0.16], [49.22, -0.12], [49.29, -0.1]);
  const f8 = F([48.62, -1.5], [48.68, -1.3], [48.82, -1.15], [48.95, -1.0], [49.0, -0.85], [49.02, -0.7], [49.08, -0.55], [49.1, -0.36], [49.12, -0.24], [49.15, -0.16], [49.22, -0.12], [49.29, -0.1]);
  const f9 = F([47.95, -0.3], [48.3, -0.6], [48.55, -0.85], [48.65, -0.92], [48.75, -0.95], [48.85, -0.9], [48.95, -0.75], [49.02, -0.55], [49.04, -0.4], [49.1, -0.25], [49.15, -0.16], [49.22, -0.12], [49.29, -0.1]);
  const f10 = F([49.3, 0.1], [49.1, 0.02], [48.92, -0.1], [48.86, 0.05], [48.81, 0.13], [48.7, 0.3], [48.72, 0.8], [48.9, 1.3], [49.0, 1.72]);
  const f11 = F([49.43, 0.3], [49.36, 0.8], [49.42, 1.1], [49.25, 1.28], [49.05, 1.6], [49.1, 2.0], [49.08, 2.5]);

  const events = [
    {
      t: "1944-06-06T00:20",
      phase: 0,
      title: "Airborne drops",
      caption: "Shortly after midnight British gliders landed beside the Orne bridges at Bénouville and Ranville and took them within minutes. Three airborne divisions dropped on the flanks of the invasion area; the American paratroopers were scattered widely, which also confused the defenders.",
      units: {
        abn6: at(P("Pegasus Bridge", 2, 0)), abn82: at(P("Sainte-Mère-Église", -2, 0)), abn101: at(P("Carentan", 3, 6)),
        vii: at(sea(49.6, -1.0)), v: at(sea(49.55, -0.85)), d50: at(sea(49.5, -0.58)), d3c: at(sea(49.5, -0.42)), d3b: at(sea(49.47, -0.27)),
        d709: at(L(49.5, -1.45)), d352: at(L(49.28, -0.9)), d716: at(L(49.24, -0.5)), pz21: at(L(49.1, -0.3)), ss12: at(L(49.05, 0.75)), lehr: at(L(48.35, 0.9)), a7: at(L(48.95, -0.95)), pgw: at(L(48.95, 1.3)),
      },
      arrows: [arrow("a", "air", L(49.75, -1.6), P("Sainte-Mère-Église", -1, 0)), arrow("a", "air", L(49.75, -0.4), P("Pegasus Bridge", 1, 0))],
    },
    {
      t: "1944-06-06T06:30",
      phase: 0,
      title: "H-Hour",
      caption: "After naval and air bombardment, American troops landed at Utah and Omaha at 06:30; British and Canadian troops came ashore at Gold, Juno and Sword about an hour later, with the tide. At Utah the landing went well. At Omaha the bombardment had missed many defences, and the first waves were cut down on the beach.",
      units: { vii: at(P("Utah", -1, -1)), v: at(P("Omaha", 0, -1)), d50: at(P("Gold", 0, -1)), d3c: at(P("Juno", 0, -1)), d3b: at(P("Sword", 0, -1)) },
      arrows: [
        arrow("a", "attack", sea(49.58, -1.08), P("Utah", 0, 1.6)),
        arrow("a", "attack", sea(49.55, -0.87), P("Omaha", 0, 1.6)),
        arrow("a", "attack", sea(49.52, -0.58), P("Gold", 0, 1.6)),
        arrow("a", "attack", sea(49.52, -0.43), P("Juno", 0, 1.6)),
        arrow("a", "attack", sea(49.48, -0.3), P("Sword", 0, 1.6)),
      ],
    },
    {
      t: "1944-06-06T23:59",
      phase: 0,
      title: "Ashore",
      caption: "By midnight the Allies were ashore on all five beaches. Omaha was held only by a shallow strip; the 21st Panzer Division's counter-attack had reached the sea between Juno and Sword before pulling back. Neither Caen nor Bayeux had been taken.",
      units: { vii: at(L(49.39, -1.25)), v: at(L(49.355, -0.87)), d50: at(L(49.3, -0.6)), d3c: at(L(49.27, -0.46)), d3b: at(L(49.255, -0.33)), pz21: at(L(49.24, -0.39)), d716: at(L(49.22, -0.52), "routed"), d352: at(L(49.32, -0.9)), ss12: at(L(49.12, -0.2)) },
      areas: {
        utah: area("a", [[49.45, -1.17], [49.43, -1.26], [49.42, -1.36], [49.37, -1.36], [49.33, -1.3], [49.36, -1.2], [49.4, -1.16]]),
        omaha: area("a", [[49.39, -0.95], [49.36, -0.96], [49.345, -0.88], [49.355, -0.82], [49.38, -0.83]]),
        gj: area("a", [[49.35, -0.64], [49.3, -0.66], [49.25, -0.6], [49.25, -0.48], [49.29, -0.4], [49.34, -0.42]]),
        sword: area("a", [[49.3, -0.34], [49.26, -0.36], [49.23, -0.33], [49.21, -0.26], [49.22, -0.18], [49.26, -0.2], [49.29, -0.24]]),
      },
      arrows: [arrow("b", "attack", L(49.18, -0.38), L(49.25, -0.38), L(49.3, -0.37))],
    },
    {
      t: "1944-06-12T12:00",
      phase: 1,
      title: "One beachhead",
      caption: "The 101st Airborne took Carentan on 12 June, joining the Utah and Omaha beachheads into a continuous front. Panzer divisions arriving piecemeal were committed against the British and Canadians before Caen; on 13 June a British thrust around their flank was halted at Villers-Bocage.",
      units: {
        abn101: at(P("Carentan", 1, -1)), abn82: at(L(49.38, -1.4)), vii: at(L(49.35, -1.32)), v: at(L(49.2, -0.95)), d50: at(L(49.16, -0.64)), d3c: at(L(49.23, -0.45)), d3b: at(L(49.22, -0.32)), abn6: at(L(49.22, -0.2)),
        ss12: at(L(49.19, -0.45)), pz21: at(L(49.2, -0.33)), lehr: at(L(49.12, -0.62)), d352: at(L(49.2, -1.0)), d709: at(L(49.52, -1.42)), d716: at(L(49.2, -0.5), "gone"), a7: at(L(48.98, -0.85)),
      },
      fronts: { main: f3 },
      areas: { utah: null, omaha: null, gj: null, sword: null },
    },
    {
      t: "1944-06-27T12:00",
      phase: 1,
      title: "Cherbourg and Epsom",
      caption: "American troops cut across the Cotentin peninsula and took Cherbourg; its garrison commander surrendered on 26 June, but the port had been wrecked. A storm from 19 to 22 June destroyed one of the two artificial Mulberry harbours. East of Caen, the British Operation Epsom crossed the Odon and was held near Hill 112.",
      units: {
        vii: at(P("Cherbourg", 0, -6)), d709: at(P("Cherbourg", 1, -2), "surrendered"), uk2: at(L(49.15, -0.5)), ss12: at(L(49.12, -0.43)), us1: at(L(49.22, -1.05)), fj2: at(L(49.1, -1.02)),
        d50: at(L(49.15, -0.65), "gone"), abn101: at(L(49.28, -1.25)), d352: at(L(49.15, -1.0)),
      },
      fronts: { main: f4 },
      arrows: [arrow("a", "attack", L(49.2, -0.58), L(49.13, -0.52), L(49.11, -0.5)), arrow("a", "attack", L(49.4, -1.45), P("Cherbourg", 0, -4))],
    },
    {
      t: "1944-07-09T12:00",
      phase: 1,
      title: "Caen",
      caption: "After heavy bombers had reduced much of the old city to rubble, British and Canadian troops took the part of Caen north of the Orne on 9 July. In the west, the Americans were grinding forward through the hedgerows, losing heavily for every field.",
      units: {
        d3c: at(L(49.195, -0.4)), d3b: at(L(49.2, -0.33)), uk2: at(L(49.14, -0.56)), ss12: at(L(49.16, -0.37), "routed"), pz21: at(L(49.15, -0.25)), lehr: at(L(49.14, -1.15)), us1: at(L(49.2, -1.1)), fj2: at(L(49.11, -1.0)), v: at(L(49.15, -0.9)),
        d709: at(P("Cherbourg"), "gone"), abn82: at(L(49.35, -1.4), "gone"), abn101: at(L(49.3, -1.25), "gone"),
      },
      fronts: { main: f5 },
      arrows: [arrow("a", "attack", L(49.25, -0.38), L(49.2, -0.37)), arrow("a", "air", L(49.5, -0.4), L(49.21, -0.37))],
    },
    {
      t: "1944-07-20T12:00",
      phase: 1,
      title: "Saint-Lô and Goodwood",
      caption: "American troops took the ruins of Saint-Lô on 18–19 July. The same days, Operation Goodwood sent three British armoured divisions east of Caen towards the Bourguébus ridge; they lost many tanks for a few kilometres, but kept the panzers pinned on the British front.",
      units: { uk2: at(L(49.12, -0.24)), pz21: at(L(49.09, -0.2)), ss12: at(L(49.06, -0.36), "ok"), ca1: at(L(49.16, -0.32)), us1: at(L(49.13, -1.08)), fj2: at(L(49.07, -1.05)), lehr: at(L(49.08, -1.17)), vii: at(L(49.14, -1.18)), d3c: at(L(49.18, -0.38), "gone"), d3b: at(L(49.19, -0.33), "gone") },
      fronts: { main: f6 },
      arrows: [arrow("a", "attack", L(49.22, -0.22), L(49.15, -0.22), L(49.12, -0.25))],
    },
    {
      t: "1944-07-25T11:00",
      phase: 2,
      title: "Operation Cobra",
      caption: "Heavy bombers carpeted a narrow strip west of Saint-Lô. Some bombs fell short on American troops, killing among others Lt Gen Lesley McNair, but Panzer Lehr in the target area was shattered. VII Corps attacked through the gap.",
      units: { vii: at(L(49.12, -1.15)), lehr: at(L(49.08, -1.15), "routed") },
      arrows: [arrow("a", "air", L(49.4, -1.1), L(49.09, -1.15)), arrow("a", "attack", L(49.13, -1.16), L(49.04, -1.2), L(48.98, -1.25))],
    },
    {
      t: "1944-07-31T12:00",
      phase: 2,
      title: "Avranches",
      caption: "The German front in the west broke. American armour raced down the coast through Coutances and took Avranches on 30–31 July, opening the way out of Normandy. The British Operation Bluecoat pushed south from Caumont.",
      units: { vii: at(L(48.86, -1.15)), us3: at(P("Avranches", 2, 0)), lehr: at(L(48.96, -1.0), "routed"), fj2: at(L(48.97, -0.9)), uk2: at(L(49.02, -0.7)), us1: at(L(48.95, -1.22)), a7: at(L(48.85, -0.8)) },
      fronts: { main: f8 },
      arrows: [arrow("a", "attack", L(49.04, -1.3), P("Coutances", 0, -3), P("Avranches", 1, 2)), arrow("a", "attack", L(49.08, -0.78), L(49.0, -0.75))],
    },
    {
      t: "1944-08-07T12:00",
      phase: 2,
      title: "Mortain",
      caption: "On Hitler's orders, panzer divisions struck west from Mortain towards Avranches to cut off Patton's army. The 30th Division held Mortain and Hill 314, and Allied fighter-bombers attacked the columns once the fog lifted. The counter-attack drew German armour deeper into a trap.",
      units: { us30: at(P("Mortain", 1, 1)), pz2: at(P("Mortain", -6, 3)), us3: at(L(48.15, -0.25)), fr2db: at(L(48.15, -0.55)), a7: at(L(48.75, -0.6)), ca1: at(L(49.02, -0.32)), uk2: at(L(48.9, -0.75)), us1: at(L(48.78, -1.05)), vii: at(L(48.72, -1.0)), lehr: at(L(48.8, -0.8), "gone") },
      fronts: { main: f9 },
      arrows: [arrow("b", "attack", P("Mortain", 4, 2), P("Mortain", -4, 3), L(48.68, -1.2)), arrow("a", "attack", L(48.6, -0.6), L(48.2, -0.35), P("Le Mans", -2, 3))],
    },
    {
      t: "1944-08-19T18:00",
      phase: 3,
      title: "The Falaise pocket",
      caption: "Canadians and Poles driving south and Americans and French driving north closed the gap at Chambois on 19 August. Germans trying to escape the pocket fought through for two more days under constant air and artillery attack. Many got out, but much of two armies' equipment was left behind.",
      units: {
        pol1: at(P("Chambois", 1, 2)), ca1: at(L(48.92, -0.15)), us1: at(L(48.7, -0.18)), fr2db: at(P("Argentan", 0, -3)), a7: at(L(48.83, -0.05)), pgw: at(L(48.98, 0.35)), ss12: at(L(48.88, 0.0), "routed"), pz2: at(L(48.8, -0.12), "routed"), pz21: at(L(48.86, -0.1), "routed"),
        us3: at(P("Mantes", 0, -2)), uk2: at(L(48.85, -0.4)), us30: at(L(48.68, -0.6), "gone"), fj2: at(L(48.84, -0.15), "routed"), paris: at(P("Paris", -1, 0)),
      },
      fronts: { main: f10 },
      areas: { pocket: area("b", [[48.93, -0.3], [48.9, -0.12], [48.86, 0.04], [48.81, 0.11], [48.76, 0.04], [48.74, -0.1], [48.77, -0.28], [48.85, -0.35]], "Falaise pocket") },
      arrows: [arrow("b", "retreat", L(48.84, -0.05), L(48.83, 0.1), L(48.85, 0.25))],
    },
    {
      t: "1944-08-25T12:00",
      phase: 3,
      title: "Paris",
      caption: "Paris rose against the occupiers on 19 August. Leclerc's 2nd Armoured Division and the US 4th Infantry Division entered the city on 24–25 August, and Choltitz surrendered. The remnants of the German armies in Normandy retreated across the Seine.",
      units: {
        fr2db: at(P("Paris", 2, 2)), paris: at(P("Paris", -1, -1), "surrendered"), us3: at(L(48.75, 2.0)), us1: at(L(49.0, 1.62)), ca1: at(L(49.3, 0.85)), uk2: at(L(49.1, 1.2)), pol1: at(L(49.25, 0.6)),
        a7: at(L(49.32, 1.0), "gone"), pgw: at(L(49.4, 0.95)), ss12: at(L(49.38, 1.0), "gone"), pz2: at(L(49.35, 1.1), "gone"), pz21: at(L(49.4, 1.2), "gone"), fj2: at(L(49.3, 1.1), "gone"),
      },
      fronts: { main: f11 },
      areas: { pocket: null },
      arrows: [arrow("a", "attack", P("Chartres", 4, 3), P("Paris", -3, -2))],
    },
  ];

  // Story camera: centre and zoom for close-up events.
  const VIEWS = {0: [[49.33, -0.8], 3], 1: [[49.35, -0.75], 3], 2: [[49.33, -0.8], 3], 3: [[49.3, -0.8], 2.2], 4: [[49.35, -1.0], 1.8], 5: [[49.17, -0.6], 2.4], 6: [[49.15, -0.7], 2], 7: [[49.05, -1.1], 2.6], 8: [[48.9, -1.0], 1.8], 9: [[48.65, -0.6], 1.5], 10: [[48.83, 0.0], 2.4]};
  for (const [i, [c, zoom]] of Object.entries(VIEWS)) events[i].view = { center: P(c), zoom };

  return {
    note: "Positions are approximate, generalised from the US Army official histories (Harrison, Cross-Channel Attack; Blumenson, Breakout and Pursuit), L. F. Ellis, Victory in the West, and Max Hastings, Overlord. Only a selection of armies, corps and divisions is shown; the front line is simplified.",
    scope: "operational",
    clock: "day",
    labels: [
      { text: "ENGLISH CHANNEL", at: L(49.65, -0.3), kind: "sea" },
      { text: "Seine", at: L(49.3, 1.35), kind: "river", rotate: 35 },
      { text: "Orne", at: L(49.0, -0.4), kind: "river", rotate: -60 },
      { text: "COTENTIN", at: L(49.48, -1.6), kind: "region" },
      { text: "BOCAGE", at: L(48.95, -1.1), kind: "region" },
      { text: "BRITTANY", at: L(48.2, -1.85), kind: "region" },
    ],
    units,
    events,
  };
}
