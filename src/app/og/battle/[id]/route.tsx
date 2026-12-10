import { notFound } from "next/navigation";
import { getAllBattles, getBattle, getImportedBattle, getImportedBattles } from "@/lib/battles";
import { formatDate } from "@/lib/format";
import { TIER_LABEL } from "@/lib/labels";
import { renderCard } from "../../_card";

/** Share images for Tier 1 and 2 are drawn at build time; Tier 3 on first request. */
export function generateStaticParams() {
  return [...getAllBattles(), ...getImportedBattles().filter((b) => b.tier === 2)].map((b) => ({ id: b.id }));
}

const year = (iso: string) => iso.slice(0, 4).replace(/^0+/, "");

export async function GET(_req: Request, ctx: RouteContext<"/og/battle/[id]">) {
  const { id } = await ctx.params;
  const b = getBattle(id);
  if (b) {
    return renderCard({
      eyebrow: `${TIER_LABEL[b.tier]} · ${year(b.date.start)}`,
      title: b.name,
      lines: [`${formatDate(b.date)} · ${b.location.place}`, b.war],
      result: b.result.label,
      point: b.location,
    });
  }
  const imp = getImportedBattle(id);
  if (!imp) notFound();
  return renderCard({
    eyebrow: `${TIER_LABEL[imp.tier]} · ${year(imp.date.start)}`,
    title: imp.name,
    lines: [[formatDate(imp.date), imp.location.place || imp.location.modernCountry].filter(Boolean).join(" · "), imp.war ?? ""],
    result: imp.result,
    point: imp.location,
  });
}
