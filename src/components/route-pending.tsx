import { Link } from "@tanstack/react-router";
import { ArrowRight, Construction } from "lucide-react";
import { PageHero } from "./page-hero";

export function RoutePending({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <main><PageHero eyebrow={eyebrow} title={title} description={description} /><section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10"><div className="rounded-3xl border border-dashed border-input bg-muted/40 p-8 text-center"><Construction className="mx-auto size-9 text-terracotta" /><h2 className="mt-4 font-display text-2xl font-bold text-primary">העמוד עדיין בהכנה</h2><p className="mt-2 text-muted-foreground">החלק הזה טרם הושלם. שאר עמודי המתכונים והגלריה זמינים כבר עכשיו.</p><Link to="/recipes" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground"><ArrowRight className="size-4" />חזרה למתכונים</Link></div></section></main>;
}
