import { createFileRoute } from "@tanstack/react-router";
import { RoutePending } from "@/components/route-pending";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/about")({ head: () => pageHead("אודות", "הסיפור של יהודית בטעמים."), component: AboutPage });
function AboutPage() { return <RoutePending eyebrow="הסיפור שלנו" title="אודות יהודית בטעמים" description="מתכונים ביתיים, זיכרונות וטעמים שעוברים מדור לדור." />; }
