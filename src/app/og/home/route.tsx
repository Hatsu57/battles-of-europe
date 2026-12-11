import { getAllBattles, getImportedBattles } from "@/lib/battles";
import { renderCard } from "../_card";

export async function GET() {
  const stars = [
    ...getImportedBattles().filter((b) => b.tier === 2).map((b) => ({ lat: b.location.lat, lng: b.location.lng, major: false })),
    ...getAllBattles().map((b) => ({ lat: b.location.lat, lng: b.location.lng, major: true })),
  ];
  return renderCard({
    eyebrow: "An interactive atlas · AD 100–1945",
    title: "Battles of Europe",
    lines: [
      `${(getAllBattles().length + getImportedBattles().length).toLocaleString("en-GB")} battles and sieges on one map`,
      "Europe · North Africa · the Middle East",
    ],
    result: "Every battle sourced",
    stars,
  });
}
