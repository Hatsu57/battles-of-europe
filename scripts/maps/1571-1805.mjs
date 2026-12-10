import { save, u, p, A, T } from "./lib.mjs";

save({
  id: "lepanto-1571",
  note: "Schematic, after Niccolò Capponi, Victory of the West (2006) and Jack Beeching, The Galleys at Lepanto (1982). Positions are approximate and not to scale; each block stands for a squadron of galleys.",
  terrain: [
    T("sea", { d: "M0 150 C120 120 240 150 360 120 C480 90 600 130 720 100 C820 80 920 110 1000 95 L1000 620 L0 620 Z", x: 500, y: 590, label: "Gulf of Patras approaches" }),
    T("label", { x: 300, y: 70, label: "Coast of Aetolia" }),
    T("lake", { d: "M120 175 C145 165 170 175 165 195 C150 210 125 205 120 175 Z", x: 145, y: 228, label: "Curzolari islands" }),
    T("label", { x: 900, y: 70, label: "to Lepanto" }),
  ],
  units: [
    u("ba", "a", "Left (Barbarigo)", "fleet", 46, 110),
    u("dj", "a", "Centre (Don John)", "fleet", 46, 130),
    u("do", "a", "Right (Doria)", "fleet", 46, 110),
    u("bz", "a", "Reserve (Santa Cruz)", "fleet", 40, 80),
    u("g1", "a", "Galleasses", "ship", 30, 14),
    u("g2", "a", "Galleasses", "ship", 30, 14),
    u("si", "b", "Right (Siroco)", "fleet", 46, 110),
    u("al", "b", "Centre (Ali Pasha)", "fleet", 46, 140),
    u("ul", "b", "Left (Uluç Ali)", "fleet", 46, 120),
    u("mt", "a", "Maltese flagship", "ship", 26, 12),
  ],
  steps: [
    {
      title: "Morning, 7 October 1571",
      caption: "The Holy League fleet under Don John of Austria formed a line several kilometres long, its left near the shore. The Ottoman fleet under Ali Pasha came out to meet it. Galleasses, heavily gunned merchant galleys, were towed ahead of the Christian left and centre.",
      units: {
        ba: p(260, 230), dj: p(280, 370), do: p(300, 510), bz: p(170, 380), g1: p(350, 230), g2: p(370, 360),
        si: p(780, 220), al: p(790, 370), ul: p(800, 520), mt: p(300, 470, 0, "hidden"),
      },
    },
    {
      phase: 0,
      title: "The galleasses open fire",
      caption: "As the Ottoman line advanced it passed the galleasses, whose guns did heavy damage and broke up its formation before the main fleets met.",
      units: { si: p(520, 220), al: p(530, 370), ul: p(560, 530) },
      arrows: [A("b", "M760 220 L560 220", "move"), A("b", "M770 370 L570 370", "move"), A("a", "M365 235 C420 230 460 225 495 222", "fire"), A("a", "M385 365 C430 368 470 370 505 370", "fire")],
    },
    {
      phase: 1,
      title: "Centre and northern wing",
      caption: "In the north, Siroco tried to slip round Barbarigo along the shallows; the Venetians pinned his galleys against the coast, and many crews ran them ashore. Barbarigo and Siroco were both killed. In the centre the flagships fought hand to hand until Ali Pasha's Sultana was taken and he was killed.",
      units: { ba: p(360, 215), si: p(460, 165, 0, "routed"), g1: p(520, 280), dj: p(370, 340), al: p(490, 400, 0, "routed"), bz: p(250, 380), g2: p(580, 340) },
      arrows: [A("b", "M520 215 C500 190 485 175 475 170", "move"), A("a", "M380 225 C410 200 430 185 440 178"), A("a", "M395 350 C430 370 450 385 465 392")],
    },
    {
      phase: 2,
      title: "Uluç Ali escapes",
      caption: "In the south Doria moved further out to sea to avoid being outflanked, opening a gap. Uluç Ali turned into it, captured the flagship of the Knights of Malta, and then escaped with part of his squadron when the reserve came up.",
      units: { do: p(330, 590), ul: p(820, 560, 0, "routed"), mt: p(380, 460, 0, "gone"), bz: p(400, 450) },
      arrows: [A("a", "M300 510 C305 545 315 570 325 580", "move"), A("b", "M560 530 C500 520 440 480 395 465"), A("a", "M310 390 C340 420 370 440 390 448"), A("b", "M420 470 C560 520 700 560 800 565", "retreat")],
    },
  ],
});

save({
  id: "blenheim-1704",
  note: "Schematic, after David Chandler, Marlborough as Military Commander (1973) and Charles Spencer, Blenheim (2004). Positions are approximate and not to scale; each block stands for a group of formations.",
  terrain: [
    T("river", { d: "M0 560 C200 575 400 560 600 580 C800 595 900 585 1000 590", x: 160, y: 600, label: "Danube" }),
    T("stream", { d: "M560 40 C540 150 560 260 545 380 C535 470 550 530 560 578", x: 590, y: 60, label: "Nebel" }),
    T("marsh", { d: "M520 300 C550 290 580 300 580 360 C570 420 540 430 520 410 Z" }),
    T("hill", { d: "M150 0 C300 0 420 20 480 60 C440 100 300 100 150 60 Z", x: 290, y: 30, label: "wooded hills" }),
    T("village", { x: 470, y: 520, label: "Blindheim", lx: 0, ly: -34 }),
    T("village", { x: 470, y: 290, label: "Oberglauheim", lx: 0, ly: -12 }),
    T("village", { x: 440, y: 110, label: "Lutzingen", lx: 0, ly: -12 }),
    T("village", { x: 150, y: 490, label: "Höchstädt", lx: 0, ly: -12 }),
  ],
  units: [
    u("bl", "b", "Blindheim garrison", "inf", 60, 40),
    u("tc", "b", "Tallard's cavalry", "cav", 50, 130),
    u("ma", "b", "Marsin", "mixed", 50, 110),
    u("el", "b", "Elector of Bavaria", "mixed", 50, 80),
    u("cu", "a", "Cutts", "inf", 40, 70),
    u("mc", "a", "Marlborough's centre", "mixed", 50, 150),
    u("hb", "a", "Holstein-Beck", "inf", 40, 60),
    u("eu", "a", "Eugene", "mixed", 50, 110),
  ],
  steps: [
    {
      title: "13 August 1704",
      caption: "The Franco-Bavarian army under Tallard, Marsin and the Elector of Bavaria camped behind the Nebel stream between the Danube and the wooded hills. Marlborough and Eugene, marching from the east, attacked. Eugene took the northern flank, which meant a long approach through broken ground.",
      units: { bl: p(470, 525), tc: p(380, 400), ma: p(400, 270), el: p(380, 150), cu: p(690, 500), mc: p(700, 360), hb: p(690, 250), eu: p(850, 140) },
    },
    {
      phase: 0,
      title: "Holding attacks",
      caption: "Cutts's British infantry attacked Blindheim and was thrown back. The French commander there, fearing for the village, drew in more and more battalions, until a large part of Tallard's infantry was packed uselessly inside it. Holstein-Beck's attack on Oberglauheim was repulsed until Marlborough sent help.",
      units: { cu: p(560, 470), hb: p(590, 260) },
      arrows: [A("a", "M670 500 C620 495 560 505 510 515"), A("a", "M670 260 C620 270 580 280 545 288"), A("b", "M400 470 C420 490 440 505 450 512", "move")],
    },
    {
      phase: 1,
      title: "Eugene on the right",
      caption: "Eugene reached his position late and attacked Lutzingen several times. He could not break through, but kept Marsin and the Elector fully occupied.",
      units: { eu: p(580, 150) },
      arrows: [A("a", "M540 110 C500 110 470 112 450 115"), A("a", "M540 160 C500 180 470 200 450 230")],
    },
    {
      phase: 2,
      title: "Breakthrough in the centre",
      caption: "Marlborough crossed the Nebel with infantry and cavalry in several lines. Late in the afternoon his cavalry broke Tallard's. Some of the French horse were driven into the Danube; Tallard himself was captured.",
      units: { mc: p(450, 380), tc: p(250, 520, 0, "routed") },
      arrows: [A("a", "M680 370 L485 380"), A("a", "M420 420 C370 450 310 480 280 500"), A("b", "M300 520 C250 560 210 575 180 580", "retreat")],
    },
    {
      phase: 3,
      title: "Blindheim surrenders",
      caption: "With Tallard's cavalry gone, the troops in Blindheim were surrounded. They surrendered in the evening. Marsin and the Elector withdrew westwards in good order.",
      units: { bl: p(470, 525, 0, "surrendered"), tc: p(200, 520, 0, "gone"), ma: p(220, 280, 0, "routed"), el: p(200, 150, 0, "routed"), mc: p(330, 420), eu: p(480, 190) },
      arrows: [A("a", "M360 440 C390 470 420 495 440 510"), A("b", "M380 270 L250 278", "retreat"), A("b", "M360 150 L230 150", "retreat")],
    },
  ],
});

save({
  id: "rossbach-1757",
  note: "Schematic, after Christopher Duffy, Frederick the Great: A Military Life (1985) and Dennis Showalter, The Wars of Frederick the Great (1996). Positions are approximate and not to scale.",
  terrain: [
    T("hill", { d: "M560 150 C610 120 680 130 700 170 C680 210 610 215 560 190 Z", x: 630, y: 120, label: "Janus Hill" }),
    T("hill", { d: "M760 130 C820 110 900 130 910 180 C880 220 800 215 760 180 Z", x: 840, y: 105, label: "Polzen Hill" }),
    T("village", { x: 470, y: 170, label: "Rossbach" }),
    T("village", { x: 330, y: 130, label: "Bedra" }),
    T("village", { x: 760, y: 340, label: "Reichardtswerben", lx: 0, ly: 22 }),
    T("village", { x: 120, y: 330, label: "Mücheln" }),
    T("village", { x: 230, y: 520, label: "Zeuchfeld" }),
  ],
  units: [
    u("pi", "a", "Prussian infantry", "inf", 140, 20),
    u("sd", "a", "Seydlitz's cavalry", "cav", 70, 22),
    u("pg", "a", "Battery", "art", 30, 14),
    u("ac", "b", "Allied cavalry (head of column)", "cav", 90, 18),
    u("ai", "b", "Allied infantry columns", "inf", 160, 22),
    u("sg", "b", "Saint-Germain (rearguard)", "mixed", 60, 18),
  ],
  steps: [
    {
      title: "5 November 1757",
      caption: "Frederick's small army was camped between Bedra and Rossbach. The much larger Franco-Imperial army under Soubise and Hildburghausen set out to march round the Prussian southern flank and cut it off.",
      units: { pi: p(400, 150), sd: p(520, 110), pg: p(470, 210, 0, "hidden"), ac: p(180, 380), ai: p(150, 450, 90), sg: p(200, 230) },
    },
    {
      phase: 0,
      title: "The flank march",
      caption: "The allies marched south and then turned east towards Reichardtswerben, expecting to find the Prussians retreating. In the early afternoon Frederick broke camp and moved east, hidden behind the Janus and Polzen hills.",
      units: { ac: p(470, 460), ai: p(330, 470), pi: p(600, 230), sd: p(820, 220) },
      arrows: [A("b", "M180 400 C220 470 300 480 440 462", "move"), A("a", "M420 160 C480 180 540 200 580 222", "move"), A("a", "M540 110 C640 130 740 160 805 210", "move")],
    },
    {
      phase: 1,
      title: "Seydlitz charges",
      caption: "Seydlitz's cavalry came over the Polzen hill and charged into the head of the allied columns, which were still in march order. The allied cavalry was driven off the field in about half an hour.",
      units: { sd: p(660, 390), ac: p(520, 580, 0, "routed"), pg: p(630, 170) },
      arrows: [A("a", "M820 230 C780 300 720 350 680 380"), A("b", "M500 470 C510 520 515 550 520 570", "retreat")],
    },
    {
      phase: 2,
      title: "Infantry and guns",
      caption: "The Prussian battery on the Janus hill fired into the crowded columns, and the Prussian infantry advanced on them. The allied infantry, trying to deploy, broke and fled; Seydlitz's cavalry, reformed, joined the pursuit. The battle lasted about ninety minutes.",
      units: { pi: p(560, 330, -20), ai: p(380, 520, 0, "routed"), sd: p(560, 470), sg: p(250, 420) },
      arrows: [A("a", "M630 185 C580 280 520 380 450 460", "fire"), A("a", "M560 345 C520 390 470 430 430 470"), A("b", "M360 520 C300 560 240 580 180 590", "retreat")],
    },
  ],
});

save({
  id: "leuthen-1757",
  note: "Schematic, after Christopher Duffy, Frederick the Great: A Military Life (1985) and Dennis Showalter, The Wars of Frederick the Great (1996). Positions are approximate and not to scale.",
  terrain: [
    T("hill", { d: "M300 300 C340 280 400 300 410 360 C400 430 360 460 320 450 C290 410 280 350 300 300 Z", x: 350, y: 290, label: "low hills" }),
    T("village", { x: 170, y: 262, label: "Borne", lx: 34, ly: 18 }),
    T("village", { x: 600, y: 60, label: "Nippern", lx: 40, ly: 4 }),
    T("village", { x: 600, y: 190, label: "Frobelwitz", lx: -50, ly: 4 }),
    T("village", { x: 610, y: 360, label: "Leuthen", lx: 0, ly: -12 }),
    T("village", { x: 600, y: 520, label: "Sagschütz", lx: 0, ly: 22 }),
    T("village", { x: 470, y: 230, label: "Radaxdorf", lx: 0, ly: -12 }),
    T("road", { d: "M0 260 L1000 300", x: 900, y: 285, label: "Breslau road" }),
  ],
  units: [
    u("ar", "b", "Austrian right (Lucchesi)", "mixed", 40, 140),
    u("ac", "b", "Austrian centre", "inf", 40, 140),
    u("al", "b", "Austrian left (Württembergers)", "inf", 40, 100),
    u("pv", "a", "Advance guard", "mixed", 60, 22),
    u("pi", "a", "Prussian infantry", "inf", 140, 40),
    u("zi", "a", "Zieten's cavalry", "cav", 70, 20),
    u("dr", "a", "Driesen's cavalry", "cav", 70, 20),
  ],
  steps: [
    {
      title: "5 December 1757",
      caption: "Prince Charles of Lorraine's Austrian army, much larger than Frederick's, stood in a line about seven kilometres long from Nippern to Sagschütz. The Prussians came from the west along the Breslau road and brushed aside an outpost at Borne.",
      units: { ar: p(660, 110), ac: p(660, 290), al: p(660, 450), pv: p(250, 220), pi: p(110, 340), zi: p(120, 420), dr: p(90, 170) },
    },
    {
      phase: 0,
      title: "The feint",
      caption: "Prussian troops showed themselves opposite the Austrian right. Lucchesi, commanding there, called for reinforcements, and the Austrian reserves moved north.",
      units: { pv: p(430, 110) },
      arrows: [A("a", "M270 205 C320 160 370 130 405 116", "move"), A("b", "M700 360 C705 280 705 220 700 190", "move")],
    },
    {
      phase: 1,
      title: "The oblique attack",
      caption: "Meanwhile the main Prussian army marched south, hidden by the low hills, and turned to attack the Austrian left at Sagschütz in echelon, each battalion slightly behind the one to its right. The Württembergers there broke.",
      units: { pi: p(520, 420, 90), zi: p(440, 560), al: p(760, 470, 0, "routed"), dr: p(400, 210) },
      arrows: [A("a", "M180 350 C260 420 380 470 490 460", "move"), A("a", "M545 460 C580 460 610 458 630 456"), A("a", "M480 555 C560 530 610 510 640 495"), A("a", "M110 190 C200 200 300 205 370 208", "move")],
    },
    {
      phase: 2,
      title: "Leuthen and Driesen's charge",
      caption: "The Austrians formed a new line around Leuthen, where the churchyard was fiercely defended. Lucchesi led his cavalry against the open Prussian left, but Driesen's cavalry, waiting behind Radaxdorf, struck his flank and rear. The Austrian army collapsed in the dusk.",
      units: { ac: p(680, 330), ar: p(760, 160, 0, "routed"), dr: p(470, 215), pi: p(540, 330, 90), al: p(820, 470, 0, "gone") },
      arrows: [A("b", "M640 190 C615 215 595 240 575 262"), A("a", "M410 210 C470 220 520 235 560 250"), A("b", "M600 235 C650 205 690 185 725 170", "retreat"), A("a", "M565 330 L655 330"), A("b", "M705 330 C780 325 860 318 940 312", "retreat")],
    },
  ],
});

save({
  id: "austerlitz-1805",
  note: "Schematic, after David Chandler, The Campaigns of Napoleon (1966) and Robert Goetz, 1805: Austerlitz (2005). Positions are approximate and not to scale.",
  terrain: [
    T("stream", { d: "M300 40 C320 140 330 240 350 330 C365 400 380 460 400 520", x: 280, y: 200, label: "Goldbach" }),
    T("hill", { d: "M470 180 C560 140 690 160 730 240 C720 320 620 360 520 340 C470 300 450 240 470 180 Z", x: 690, y: 160, label: "Pratzen Heights" }),
    T("hill", { d: "M150 90 C180 70 220 80 225 110 C210 135 170 135 150 90 Z", x: 190, y: 70, label: "Santon" }),
    T("lake", { d: "M430 540 C520 520 640 530 700 560 C660 600 520 610 440 590 Z", x: 560, y: 610, label: "Satschan & Menitz ponds (frozen)" }),
    T("village", { x: 365, y: 430, label: "Telnitz", lx: 36, ly: 4 }),
    T("village", { x: 345, y: 340, label: "Sokolnitz", lx: 44, ly: 4 }),
    T("village", { x: 560, y: 220, label: "Pratzen", lx: 0, ly: -12 }),
    T("road", { d: "M0 100 L1000 60", x: 820, y: 50, label: "Olmütz road" }),
  ],
  units: [
    u("dv", "a", "Davout", "inf", 26, 70),
    u("so", "a", "Soult", "inf", 30, 100),
    u("la", "a", "Lannes & Murat", "mixed", 30, 80),
    u("gd", "a", "Guard & Bernadotte", "mixed", 30, 70),
    u("c13", "b", "Allied columns 1–3", "inf", 36, 110),
    u("ko", "b", "Kolowrat (4th column)", "inf", 30, 70),
    u("ba", "b", "Bagration & Liechtenstein", "mixed", 30, 80),
    u("rg", "b", "Russian Guard", "mixed", 30, 60),
  ],
  steps: [
    {
      phase: 0,
      title: "The bait",
      caption: "Napoleon had deliberately given up the Pratzen Heights and left his right weak, behind the Goldbach. The Russian and Austrian commanders planned to strike that flank and cut him off from Vienna. On the morning of 2 December most of their army stood on the heights.",
      units: { dv: p(260, 450), so: p(220, 290), la: p(250, 150), gd: p(110, 230), c13: p(600, 360), ko: p(640, 250), ba: p(480, 90), rg: p(820, 240) },
    },
    {
      phase: 0,
      title: "The columns descend",
      caption: "Three allied columns came down off the heights against Telnitz and Sokolnitz. Davout's corps, arriving after a forced march from Vienna, held the villages in hard fighting.",
      units: { c13: p(480, 420), dv: p(290, 420) },
      arrows: [A("b", "M460 380 C420 365 390 350 360 342"), A("b", "M460 450 C430 440 400 434 375 432"), A("a", "M262 470 L280 445", "move")],
    },
    {
      phase: 1,
      title: "The sun of Austerlitz",
      caption: "As the morning fog lifted, Soult's corps, hidden in the valley, climbed the now weakly held Pratzen Heights and took them. The allied counterattacks, including a charge by the Russian Imperial Guard, were beaten off. In the north, Lannes and Murat fought Bagration along the Olmütz road.",
      units: { so: p(560, 270), ko: p(740, 300, 0, "routed"), rg: p(680, 170), gd: p(460, 200), la: p(340, 120) },
      arrows: [A("a", "M240 280 C360 275 470 272 540 270"), A("b", "M800 230 C760 205 720 185 697 175"), A("a", "M480 195 C560 185 620 178 660 174"), A("b", "M465 95 L360 115")],
    },
    {
      phase: 2,
      title: "Collapse",
      caption: "Holding the heights, Napoleon turned south against the rear of the allied left, trapping it between the Goldbach and the frozen ponds. Some troops escaped across the ice; Napoleon's claim that thousands drowned there was greatly exaggerated. In the north Bagration withdrew. The allied army was broken.",
      units: { so: p(530, 400), gd: p(600, 250), c13: p(420, 500, 0, "routed"), rg: p(880, 250, 0, "routed"), ba: p(780, 90, 0, "routed"), la: p(560, 110) },
      arrows: [A("a", "M600 320 C585 345 565 370 548 385"), A("b", "M440 530 C500 560 550 572 600 575", "retreat"), A("b", "M500 90 C620 90 700 90 760 90", "retreat")],
    },
  ],
});

save({
  id: "trafalgar-1805",
  note: "Schematic, after Roy Adkins, Trafalgar: The Biography of a Battle (2004) and Collingwood's dispatch of 22 October 1805. Positions are approximate and not to scale; each block stands for a group of ships.",
  terrain: [
    T("sea", { d: "M0 0 L860 0 C880 120 870 260 900 360 C920 450 880 540 900 620 L0 620 Z", x: 140, y: 590, label: "Atlantic" }),
    T("label", { x: 950, y: 60, label: "to Cádiz" }),
    T("label", { x: 950, y: 560, label: "Cape Trafalgar" }),
  ],
  units: [
    u("nv", "a", "Weather column (Nelson, Victory)", "fleet", 130, 26),
    u("cl", "a", "Lee column (Collingwood, Royal Sovereign)", "fleet", 140, 26),
    u("vn", "b", "Van (Dumanoir)", "fleet", 26, 140),
    u("ce", "b", "Centre (Villeneuve, Bucentaure)", "fleet", 26, 130),
    u("rr", "b", "Rear (Gravina, Santa Ana)", "fleet", 26, 170),
  ],
  steps: [
    {
      phase: 0,
      title: "Morning, 21 October 1805",
      caption: "The Franco-Spanish fleet under Villeneuve had turned back towards Cádiz and was strung out in a long, irregular line heading north. The British fleet bore down from the west in two columns, under light winds. Nelson signalled “England expects that every man will do his duty”.",
      units: { nv: p(240, 190), cl: p(220, 420), vn: p(700, 110), ce: p(700, 270), rr: p(710, 460) },
      arrows: [A("a", "M320 190 L560 230", "move"), A("a", "M310 420 L560 410", "move")],
    },
    {
      phase: 1,
      title: "Breaking the line",
      caption: "Around noon Collingwood's Royal Sovereign broke through the rear astern of the Santa Ana. Soon afterwards Nelson's Victory cut through astern of Villeneuve's Bucentaure. The British ships following them split the Combined Fleet into isolated groups.",
      units: { nv: p(640, 270, 15), cl: p(640, 440, 0) },
      arrows: [A("a", "M560 255 C620 265 680 275 740 280"), A("a", "M570 440 C630 440 690 435 760 430")],
    },
    {
      phase: 2,
      title: "The mêlée and Nelson's death",
      caption: "The battle became a series of close-range fights between individual ships. Nelson was shot by a marksman from the Redoutable and died that afternoon, after hearing the battle was won. Dumanoir's van was slow to turn back and four of its ships left the battle.",
      units: { ce: p(720, 280, 0, "surrendered"), rr: p(730, 460, 0, "routed"), vn: p(760, 50), nv: p(680, 280, 15), cl: p(690, 450) },
      arrows: [A("b", "M720 120 C700 160 680 190 660 210", "move"), A("b", "M760 100 C800 60 840 30 880 10", "retreat")],
    },
    {
      phase: 3,
      title: "The storm",
      caption: "About eighteen French and Spanish ships were taken or destroyed in the battle, without the loss of a British ship. A storm in the following days wrecked or forced the scuttling of most of the prizes; some escaped back to Cádiz.",
      units: { rr: p(890, 200, 0, "gone"), ce: p(740, 300, 0, "gone") },
      arrows: [A("b", "M740 470 C800 380 850 250 900 120", "retreat")],
    },
  ],
});
