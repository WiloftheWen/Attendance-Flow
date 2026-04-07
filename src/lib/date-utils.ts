import { format, formatDistanceToNow, isToday, isYesterday } from "date-fns";
import { Timestamp } from "firebase/firestore";

export function formatFirebaseTimestamp(timestamp: Timestamp | null | undefined, formatStr: string = "PPP p"): string {
  if (!timestamp) return "N/A";
  const date = timestamp.toDate();
  return format(date, formatStr);
}

export function formatRelativeTime(timestamp: Timestamp | null | undefined): string {
  if (!timestamp) return "N/A";
  const date = timestamp.toDate();
  if (isToday(date)) {
    return `Today at ${format(date, "p")}`;
  }
  if (isYesterday(date)) {
    return `Yesterday at ${format(date, "p")}`;
  }
  return formatDistanceToNow(date, { addSuffix: true });
}

export function getAttendanceStatusColor(status: string) {
  switch (status) {
    case "present":
      return "text-green-600 bg-green-50 border-green-200";
    case "absent":
      return "text-red-600 bg-red-50 border-red-200";
    case "tardy":
      return "text-amber-600 bg-amber-50 border-amber-200";
    default:
      return "text-gray-600 bg-gray-50 border-gray-200";
  }
}
