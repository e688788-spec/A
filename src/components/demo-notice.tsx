import { HardDrive, Info } from "lucide-react";

export function DemoNotice({ children = "מצב הדגמה: כל השינויים נשמרים במכשיר הזה בלבד, ללא חיבור לשרת." }: { children?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-primary/15 bg-secondary/65 p-4 text-sm text-secondary-foreground">
      <HardDrive className="mt-0.5 size-5 shrink-0 text-primary" />
      <div>
        <p className="font-semibold">הכול עובד גם בלי שרת</p>
        <p className="mt-0.5 leading-relaxed text-muted-foreground">{children}</p>
      </div>
      <Info className="mr-auto hidden size-4 shrink-0 text-muted-foreground sm:block" />
    </div>
  );
}
