import { Link } from "@tanstack/react-router";
import { ChefHat, Leaf } from "lucide-react";

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-3" aria-label="יהודית בטעמים — דף הבית">
      <span className={`relative grid size-11 place-items-center rounded-2xl transition-transform group-hover:-rotate-3 ${light ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground"}`}>
        <ChefHat className="size-6" strokeWidth={1.8} />
        <Leaf className="absolute -left-1 -top-1 size-4 text-gold" fill="currentColor" />
      </span>
      <span className="min-w-0">
        <span className={`block font-display text-2xl font-bold leading-none ${light ? "text-primary-foreground" : "text-primary"}`}>יהודית בטעמים</span>
        <span className={`mt-1 block text-[11px] font-medium tracking-wide ${light ? "text-primary-foreground/70" : "text-muted-foreground"}`}>מתכונים שמרגישים כמו בית</span>
      </span>
    </Link>
  );
}
