import { Timestamp } from "firebase/firestore";

export type Role = "admin" | "teacher" | "parent";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: Role;
  schoolId: string;
  avatar?: string;
  createdAt: Timestamp;
}

export interface School {
  id: string;
  name: string;
  address: string;
  createdAt: Timestamp;
}

export interface Class {
  id: string;
  name: string;
  teacherId: string;
  schoolId: string;
  createdAt: Timestamp;
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  classId: string;
  parentId: string;
  qrCode: string;
  faceEmbedding?: number[];
  createdAt: Timestamp;
}

export interface Attendance {
  id: string;
  studentId: string;
  date: Timestamp;
  status: "present" | "absent" | "tardy";
  timeIn?: Timestamp;
  method: "manual" | "QR" | "face";
  markedBy: string;
  createdAt: Timestamp;
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  parentId: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  startDate: Timestamp;
  endDate: Timestamp;
  attachmentUrl?: string;
  approvedBy?: string;
  createdAt: Timestamp;
}

export interface Notification {
  id: string;
  userId: string;
  studentId: string;
  type: string;
  message: string;
  sentVia: string[];
  status: "sent" | "failed";
  createdAt: Timestamp;
}

export interface Analytics {
  id: string;
  classId: string;
  month: string;
  averageAttendance: number;
  totalStudents: number;
  mostAbsentStudent?: string;
}
