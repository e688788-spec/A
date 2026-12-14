import { createFileRoute } from "@tanstack/react-router";
import { RoutePending } from "@/components/route-pending";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/contact")({ head: () => pageHead("צור קשר", "יצירת קשר עם יהודית בטעמים."), component: ContactPage });
function ContactPage() { return <RoutePending eyebrow="נשמח לשמוע" title="צור קשר" description="שאלות, הצעות ומתכונים שכדאי להכיר." />; }
