// Battle of the Nile (Aboukir Bay), 1–3 August 1798. Side a = Great Britain, side b = French Republic.
// The anchorage and the approach are generalised from Noel Mostert, The Line upon a Wind (2007),
// Juan Cole, Napoleon's Egypt (2007) and the Wikipedia account. Ships are shown in groups; positions are schematic.
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "nile-1798",
  bbox: [30.0, 31.25, 30.22, 31.4],
  places: [
    ["Abu Qir", "Abu Qir, Alexandria", "village", "left"],
  ],
  relief: { exaggerate: 1.5 },
};

export function build(P) {
  const L = (a, b) => P([a, b]);
  const units = [
    u("van", "b", "French van", "fleet", "squadron", { short: "French van", info: "Guerrier, Conquérant, Spartiate, Aquilon and Peuple Souverain, at the head of the line. Brueys believed shoal water protected their inshore side." }),
    u("centre", "b", "French centre", "fleet", "squadron", { short: "Franklin, Tonnant", info: "Franklin and Tonnant, either side of the flagship." }),
    u("orient", "b", "Orient (flagship)", "ship", null, { short: "Orient", commander: "Vice-Adm. François-Paul Brueys", info: "A 120-gun ship of the line, the largest in the battle. Brueys was killed on board; she caught fire and blew up at about 22:00." }),
    u("rear", "b", "French rear", "fleet", "squadron", { short: "French rear", commander: "Rear-Adm. Pierre-Charles Villeneuve", info: "Heureux, Mercure, Guillaume Tell, Généreux and Timoléon. They were barely engaged on the first evening." }),
    u("escape", "b", "Guillaume Tell and Généreux", "ship", null, { short: "Villeneuve escapes", commander: "Rear-Adm. Pierre-Charles Villeneuve", info: "With two frigates, the only French ships of the line to get away." }),
    u("goliath", "a", "Inshore division", "fleet", "squadron", { short: "Goliath and four more", trail: true, commander: "Capt. Thomas Foley", info: "Goliath, Zealous, Orion, Theseus and Audacious, which rounded the head of the French line and attacked it from the shore side." }),
    u("vanguard", "a", "Vanguard, Minotaur and Defence", "fleet", "squadron", { short: "Nelson (Vanguard)", trail: true, commander: "Rear-Adm. Horatio Nelson", info: "Anchored on the seaward side of the French van. Nelson was wounded during the action." }),
    u("bellero", "a", "Bellerophon and Majestic", "fleet", "squadron", { short: "Bellerophon, Majestic", trail: true, info: "Engaged the French centre. Bellerophon was crippled by Orient's fire." }),
    u("alex", "a", "Alexander and Swiftsure", "fleet", "squadron", { short: "Alexander, Swiftsure", trail: true, info: "Came up after dark and took Bellerophon's place against Orient." }),
    u("culloden", "a", "Culloden", "ship", null, { short: "Culloden (aground)", commander: "Capt. Thomas Troubridge", info: "Ran aground on the shoal off Aboukir Island and took no part in the battle." }),
  ];

  // The French line ran roughly north-west to south-east across the bay.
  const F = { van: L(31.350, 30.103), centre: L(31.340, 30.118), orient: L(31.337, 30.123), rear: L(31.327, 30.138) };
  const events = [
    {
      t: "1798-08-01T17:00", phase: 0, title: "The fleet at anchor",
      caption: "Brueys had anchored his thirteen ships of the line in a single line across Aboukir Bay, believing that the shoals protected its inshore side. Nelson, who had searched the Mediterranean for weeks, found him in the afternoon of 1 August and attacked at once, though night was coming.",
      units: { van: at(F.van), centre: at(F.centre), orient: at(F.orient), rear: at(F.rear),
        goliath: at(L(31.380, 30.038)), vanguard: at(L(31.385, 30.023)), bellero: at(L(31.390, 30.013)), alex: at(L(31.375, 30.018)), culloden: at(L(31.370, 30.018)) },
      arrows: [arrow("a", "move", L(31.380, 30.038), L(31.365, 30.078))],
      view: { center: L(31.350, 30.068), zoom: 1.4 },
    },
    {
      t: "1798-08-01T18:30", phase: 0, title: "Doubling the line",
      caption: "Goliath led Zealous, Orion, Theseus and Audacious round the head of the French line and between it and the shore. Vanguard, Minotaur and Defence anchored on the seaward side, so the French van was caught between two fires. Culloden ran aground on the shoal and stayed there.",
      units: { goliath: at(L(31.342, 30.100)), vanguard: at(L(31.354, 30.110)), bellero: at(L(31.365, 30.088)), culloden: at(L(31.363, 30.063)) },
      arrows: [arrow("a", "move", L(31.365, 30.078), L(31.356, 30.094), L(31.346, 30.094), L(31.342, 30.100)), arrow("a", "move", L(31.365, 30.083), L(31.354, 30.110))],
      view: { center: L(31.345, 30.103), zoom: 2.4 },
    },
    {
      t: "1798-08-01T20:00", phase: 1, title: "Bellerophon and Orient",
      caption: "Further down the line Bellerophon took on the 120-gun Orient and was crippled. Majestic engaged the French centre beside her. Brueys was killed, but his flagship fought on.",
      units: { bellero: at(L(31.332, 30.130), "routed") },
      arrows: [arrow("a", "retreat", L(31.342, 30.125), L(31.332, 30.130))],
      view: { center: L(31.340, 30.118), zoom: 2.4 },
    },
    {
      t: "1798-08-01T21:30", phase: 1, title: "Alexander and Swiftsure",
      caption: "Alexander and Swiftsure, arriving in the dark, took Bellerophon's place on either side of Orient. Fire broke out on board the French flagship.",
      units: { alex: at(L(31.340, 30.128)) },
      arrows: [arrow("a", "move", L(31.365, 30.088), L(31.340, 30.128))],
      view: { center: L(31.340, 30.118), zoom: 2.4 },
    },
    {
      t: "1798-08-01T22:00", phase: 1, title: "Orient explodes",
      caption: "At about 22:00 the fire reached Orient's magazine and she blew up. The fighting moved on down the French line through the night.",
      units: { orient: at(F.orient, "gone"), van: at(F.van, "surrendered") },
      view: { center: L(31.340, 30.118), zoom: 2.4 },
    },
    {
      t: "1798-08-02T12:00", phase: 2, title: "Villeneuve escapes",
      caption: "By morning most of the French line had surrendered. Villeneuve cut his cables and got away with Guillaume Tell and Généreux and two frigates, the only French ships of the line to escape.",
      units: { centre: at(F.centre, "surrendered"), rear: at(F.rear), escape: at(L(31.370, 30.188)) },
      arrows: [arrow("b", "retreat", L(31.330, 30.143), L(31.370, 30.188))],
    },
    {
      t: "1798-08-03T12:00", phase: 2, title: "The end",
      caption: "Tonnant surrendered on 3 August, and Timoléon was set on fire by her own crew. Nine French ships of the line were captured and two destroyed; Bonaparte's army in Egypt was cut off from France.",
      units: { rear: at(F.rear, "surrendered"), escape: at(L(31.388, 30.212), "gone") },
    },
  ];
  return {
    note: "Positions are schematic, generalised from Noel Mostert, The Line upon a Wind (2007), Juan Cole, Napoleon's Egypt (2007) and the Wikipedia account. Ships are grouped, and the length of the French line is approximate.",
    scope: "naval",
    clock: "day",
    labels: [
      { text: "Aboukir Bay", at: L(31.315, 30.158), kind: "sea" },
      { text: "Mediterranean Sea", at: L(31.385, 30.118), kind: "sea" },
    ],
    units,
    events,
  };
}
