// Battle of Jutland, 31 May – 1 June 1916.
// Side a = United Kingdom, side b = German Empire. Tracks generalised from the track
// charts in Julian S. Corbett, Naval Operations vol. III (1923) and Andrew Gordon,
// The Rules of the Game (1996). Times are GMT, as kept by the British fleet
// (German clocks were one hour ahead).
import { u, at, arrow } from "../lib.mjs";

export const meta = {
  id: "jutland-1916",
  bbox: [3.6, 55.4, 9.0, 57.75],
  places: [
    ["Hanstholm", "Hanstholm", "village", "right"],
    ["Thyborøn", "Thyborøn", "village", "right"],
    ["Ringkøbing", "Ringkøbing", "town", "right"],
    ["Esbjerg", "Esbjerg", "town", "right"],
    ["Blåvandshuk", "Blåvands Huk", "point", "below"],
  ],
  relief: { exaggerate: 1.5 },
};

export function build(P) {
  const L = (a, b) => P([a, b]);

  const units = [
    u("jel", "a", "Grand Fleet battle fleet", "fleet", "fleet", { short: "Jellicoe", trail: true, commander: "Adm. Sir John Jellicoe", info: "The British battleship force, sailing from Scapa Flow and Invergordon. Jellicoe, in Iron Duke, had to avoid losing the fleet on which Britain's command of the sea depended." }),
    u("beatty", "a", "Battlecruiser Fleet", "fleet", "squadron", { short: "Beatty", trail: true, commander: "Vice-Adm. Sir David Beatty", info: "Six battlecruisers from Rosyth, scouting ahead of the battle fleet. Beatty's flagship was HMS Lion." }),
    u("bs5", "a", "5th Battle Squadron", "fleet", "squadron", { short: "5th Battle Sqn", commander: "Rear-Adm. Hugh Evan-Thomas", info: "Four fast Queen Elizabeth-class battleships attached to Beatty. A signalling failure left them miles behind when the action began." }),
    u("hood", "a", "3rd Battlecruiser Squadron", "fleet", "squadron", { short: "3rd BCS", commander: "Rear-Adm. Horace Hood", info: "Three older battlecruisers sent ahead of the battle fleet. They joined the action at about 18:00." }),
    u("qm", "a", "HMS Queen Mary", "ship", null, { short: "Queen Mary", info: "Battlecruiser. Blew up at about 16:26 after hits from Derfflinger and Seydlitz; only a handful of her crew survived." }),
    u("indef", "a", "HMS Indefatigable", "ship", null, { short: "Indefatigable", info: "Battlecruiser. Blew up at about 16:02 after hits from Von der Tann." }),
    u("invincible", "a", "HMS Invincible", "ship", null, { short: "Invincible", info: "Hood's flagship. Blew up at about 18:34; Hood was among the dead and only six men survived." }),
    u("scheer", "b", "High Seas Fleet battle squadrons", "fleet", "fleet", { short: "Scheer", trail: true, commander: "Vice-Adm. Reinhard Scheer", info: "The German battleships, sailing from the Jade. Scheer hoped to trap part of the British fleet, not to fight all of it." }),
    u("hipper", "b", "I Scouting Group", "fleet", "squadron", { short: "Hipper", trail: true, commander: "Vice-Adm. Franz von Hipper", info: "Five battlecruisers scouting ahead of the High Seas Fleet, with Hipper in Lützow." }),
    u("lutzow", "b", "SMS Lützow", "ship", null, { short: "Lützow", info: "Hipper's flagship. Badly damaged in the evening action; she fell behind and was scuttled by her own escorts during the night." }),
    u("pommern", "b", "SMS Pommern", "ship", null, { short: "Pommern", info: "Pre-dreadnought battleship. Torpedoed by British destroyers in the early hours of 1 June; she blew up with all hands." }),
  ];

  const events = [
    {
      t: "1916-05-31T14:20",
      title: "Contact",
      caption: "Both fleets were at sea, neither knowing the other's full strength was out. The light cruisers Galatea and Elbing turned to investigate the same Danish steamer and sighted each other. Beatty turned towards the smoke.",
      units: {
        jel: at(L(57.5, 4.3)), hood: at(L(57.28, 4.95)), beatty: at(L(56.78, 4.68)), bs5: at(L(56.86, 4.55)),
        qm: at(L(56.8, 4.62)), indef: at(L(56.74, 4.6)), hipper: at(L(56.95, 5.6)), lutzow: at(L(56.99, 5.65)), scheer: at(L(56.3, 5.95)),
      },
      arrows: [arrow("a", "move", L(56.78, 4.68), L(56.92, 5.0)), arrow("b", "move", L(56.95, 5.6), L(57.0, 5.4))],
    },
    {
      t: "1916-05-31T15:48",
      phase: 0,
      title: "Run to the south",
      caption: "Hipper turned south to draw Beatty onto the High Seas Fleet. The battlecruisers opened fire at about 15:48, running south-south-east on parallel courses. The 5th Battle Squadron was still too far astern to help.",
      units: {
        beatty: at(L(56.9, 5.28)), qm: at(L(56.92, 5.22)), indef: at(L(56.86, 5.25)), bs5: at(L(56.98, 5.0)), hipper: at(L(56.88, 5.56)), lutzow: at(L(56.92, 5.6)),
        jel: at(L(57.28, 4.7)), hood: at(L(57.2, 5.25)), scheer: at(L(56.42, 6.02)),
      },
      arrows: [arrow("a", "move", L(56.9, 5.28), L(56.75, 5.62)), arrow("b", "move", L(56.88, 5.56), L(56.72, 5.9))],
    },
    {
      t: "1916-05-31T16:26",
      phase: 0,
      title: "Two battlecruisers lost",
      caption: "Indefatigable blew up at about 16:02 and Queen Mary at about 16:26, each after shells reached her magazines. Of their crews almost none survived. Beatty kept on.",
      units: {
        beatty: at(L(56.72, 5.82)), qm: at(L(56.7, 5.85)), indef: at(L(56.8, 5.65), "gone"), bs5: at(L(56.8, 5.6)), hipper: at(L(56.68, 6.1)), lutzow: at(L(56.72, 6.12)),
        jel: at(L(57.13, 5.0)), hood: at(L(57.1, 5.6)), scheer: at(L(56.52, 6.15)),
      },
    },
    {
      t: "1916-05-31T16:40",
      phase: 0,
      title: "The High Seas Fleet appears",
      caption: "The light cruiser Southampton sighted the German battleships coming up from the south. Beatty turned north, and the 5th Battle Squadron, turning late, covered his retreat under heavy fire.",
      units: { beatty: at(L(56.62, 5.95)), qm: at(L(56.65, 5.9), "gone"), bs5: at(L(56.7, 5.82)), hipper: at(L(56.6, 6.18)), lutzow: at(L(56.63, 6.2)), scheer: at(L(56.5, 6.2)) },
      arrows: [arrow("a", "move", L(56.62, 5.95), L(56.75, 5.85), L(56.85, 5.8)), arrow("b", "move", L(56.5, 6.2), L(56.6, 6.12))],
    },
    {
      t: "1916-05-31T17:45",
      phase: 0,
      title: "Run to the north",
      caption: "Now the roles were reversed: Beatty led the unsuspecting Germans north towards Jellicoe. In poor visibility neither Scheer nor Hipper knew the Grand Fleet was close.",
      units: {
        beatty: at(L(56.94, 5.78)), bs5: at(L(56.86, 5.76)), hipper: at(L(56.95, 6.05)), lutzow: at(L(56.98, 6.08)), scheer: at(L(56.8, 6.02)),
        jel: at(L(57.15, 5.42)), hood: at(L(57.1, 6.05)), invincible: at(L(57.12, 6.1)),
      },
      arrows: [arrow("a", "move", L(57.15, 5.42), L(57.08, 5.62)), arrow("b", "move", L(56.8, 6.02), L(56.92, 6.02))],
    },
    {
      t: "1916-05-31T18:15",
      phase: 1,
      title: "Jellicoe deploys",
      caption: "With only scraps of information, Jellicoe deployed his battleships from cruising columns into a single line to the east, placing them across the head of the German advance: the classic 'crossing of the T'.",
      units: {
        jel: at(L(57.04, 5.75)), beatty: at(L(57.03, 5.96)), bs5: at(L(56.98, 5.82)), hipper: at(L(56.99, 6.2)), lutzow: at(L(57.01, 6.22)), scheer: at(L(56.94, 6.14)),
        hood: at(L(57.06, 6.12)), invincible: at(L(57.05, 6.15)),
      },
      arrows: [arrow("a", "move", L(57.06, 5.65), L(57.04, 5.85), L(57.0, 6.0))],
    },
    {
      t: "1916-05-31T18:34",
      phase: 1,
      title: "Invincible blows up; Scheer turns away",
      caption: "Hood's battlecruisers came into action and hit Lützow hard, but Invincible was struck and blew up. Facing the whole British line, Scheer ordered a simultaneous turn-away and his fleet vanished into the mist.",
      units: { invincible: at(L(57.03, 6.12)), hood: at(L(57.05, 6.08)), lutzow: at(L(56.98, 6.28)), hipper: at(L(56.96, 6.25)), scheer: at(L(56.92, 6.22)) },
      arrows: [arrow("b", "move", L(56.94, 6.2), L(56.88, 6.35))],
    },
    {
      t: "1916-05-31T19:15",
      phase: 1,
      title: "Second contact",
      caption: "Scheer turned back east, perhaps hoping to pass astern of the British, and ran into their line again. He sent his battlecruisers and torpedo boats against it and turned away once more. Jellicoe turned away from the torpedoes, and contact was lost.",
      units: {
        invincible: at(L(57.03, 6.12), "gone"), hood: at(L(57.0, 6.05), "gone"), jel: at(L(56.95, 5.88)), beatty: at(L(56.85, 6.0)), bs5: at(L(56.9, 5.85)),
        scheer: at(L(56.86, 6.3)), hipper: at(L(56.92, 6.22)), lutzow: at(L(56.92, 6.4), "routed"),
      },
      arrows: [arrow("b", "attack", L(56.92, 6.22), L(56.94, 6.05)), arrow("b", "move", L(56.86, 6.3), L(56.8, 6.45)), arrow("a", "move", L(56.95, 5.88), L(56.92, 5.78))],
    },
    {
      t: "1916-05-31T23:30",
      phase: 2,
      title: "Night",
      caption: "Jellicoe steamed south, meaning to renew the battle at dawn between Scheer and his bases. Scheer pushed south-east for Horns Reef and, in a series of confused clashes with the British light forces, broke through astern of the battle fleet. The armoured cruiser Black Prince was sunk at close range. Few reports of these clashes reached Jellicoe.",
      units: { jel: at(L(56.35, 5.98)), beatty: at(L(56.22, 5.65)), bs5: at(L(56.4, 5.85)), scheer: at(L(56.28, 6.32)), hipper: at(L(56.35, 6.45)), lutzow: at(L(56.6, 6.3), "routed"), pommern: at(L(56.24, 6.36)) },
      arrows: [arrow("a", "move", L(56.6, 5.95), L(56.35, 5.98), L(56.15, 6.0)), arrow("b", "move", L(56.5, 6.25), L(56.28, 6.32), L(56.1, 6.6))],
    },
    {
      t: "1916-06-01T02:10",
      phase: 2,
      title: "Pommern sunk",
      caption: "British destroyers attacked the rear of the German line; Pommern was torpedoed and blew up with all hands. Lützow, taking on water, had been abandoned and sunk by her escorts.",
      units: { jel: at(L(55.98, 6.12)), beatty: at(L(55.86, 5.8)), bs5: at(L(56.0, 6.0)), scheer: at(L(55.86, 6.88)), hipper: at(L(55.9, 6.95)), lutzow: at(L(56.4, 6.3), "gone"), pommern: at(L(55.95, 6.75)) },
      arrows: [arrow("a", "attack", L(55.98, 6.5), L(55.95, 6.72))],
    },
    {
      t: "1916-06-01T03:30",
      phase: 2,
      title: "Horns Reef",
      caption: "The High Seas Fleet passed Horns Reef and made for home; at dawn Jellicoe found an empty sea and turned north. Britain lost more ships and men, and Germany claimed a victory, but the British still controlled the North Sea and the High Seas Fleet did not seek another fleet battle.",
      units: { jel: at(L(55.98, 6.25)), beatty: at(L(55.88, 5.98)), bs5: at(L(56.05, 6.15)), scheer: at(L(55.6, 7.45)), hipper: at(L(55.65, 7.52)), pommern: at(L(55.95, 6.75), "gone") },
      arrows: [arrow("b", "move", L(55.86, 6.88), L(55.6, 7.45), L(55.45, 7.8)), arrow("a", "move", L(55.98, 6.25), L(56.2, 6.15))],
    },
  ];

  // Story camera: centre and zoom for close-up events.
  const VIEWS = {0: [[56.95, 5.0], 2], 1: [[56.78, 5.5], 3], 2: [[56.72, 5.8], 3], 3: [[56.65, 5.95], 3], 4: [[56.95, 5.8], 2.6], 5: [[57.0, 6.0], 3.2], 6: [[56.98, 6.15], 3.2], 7: [[56.9, 6.1], 3], 8: [[56.35, 6.15], 2], 9: [[56.0, 6.5], 2.1], 10: [[55.85, 6.8], 1.7]};
  for (const [i, [c, zoom]] of Object.entries(VIEWS)) events[i].view = { center: P(c), zoom };

  return {
    note: "Fleet tracks are approximate, generalised from the track charts in Julian S. Corbett, Naval Operations vol. III (1923) and Andrew Gordon, The Rules of the Game (1996); positions recorded by the ships themselves disagreed by several miles. Only the main squadrons and a few ships are shown. Times are GMT.",
    scope: "naval",
    clock: "hour",
    labels: [
      { text: "NORTH SEA", at: L(56.2, 4.6), kind: "sea" },
      { text: "JUTLAND", at: L(56.5, 8.75), kind: "region", rotate: -80 },
      { text: "Horns Reef", at: L(55.52, 7.65), kind: "sea" },
      { text: "Skagerrak", at: L(57.6, 7.6), kind: "sea" },
    ],
    units,
    events,
  };
}
