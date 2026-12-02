import { redirect } from "next/navigation";

export default function ActivityLogsPage() {
  redirect("/analytics/audit_logs");
}
