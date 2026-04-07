import React, { useEffect, useState } from "react";
import { collection, query, where, onSnapshot, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "@/firebase";
import { UserProfile, Attendance, Student } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AttendanceAnalytics } from "@/components/AttendanceAnalytics";
import { AnimatedPage } from "@/components/AnimatedPage";
import { formatRelativeTime, getAttendanceStatusColor } from "@/lib/date-utils";
import { 
  Users, 
  CalendarCheck, 
  AlertCircle, 
  Clock, 
  TrendingUp,
  UserCheck,
  UserMinus,
  UserPlus
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardProps {
  user: UserProfile;
}

export function Dashboard({ user }: DashboardProps) {
  const [stats, setStats] = useState({
    totalStudents: 0,
    presentToday: 0,
    absentToday: 0,
    tardyToday: 0,
  });
  const [recentAttendance, setRecentAttendance] = useState<Attendance[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any[]>([]);

  useEffect(() => {
    // Real-time stats for today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // This is a simplified version. In a real app, you'd aggregate this.
    // For now, we'll just fetch recent attendance records.
    const q = query(
      collection(db, "attendance"),
      orderBy("createdAt", "desc"),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const records = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Attendance));
      setRecentAttendance(records);
      
      // Mock stats update
      setStats({
        totalStudents: 120,
        presentToday: 95,
        absentToday: 15,
        tardyToday: 10,
      });
    });

    // Mock analytics data
    setAnalyticsData([
      { name: "Mon", present: 98, absent: 12, tardy: 10 },
      { name: "Tue", present: 105, absent: 5, tardy: 10 },
      { name: "Wed", present: 92, absent: 18, tardy: 10 },
      { name: "Thu", present: 110, absent: 2, tardy: 8 },
      { name: "Fri", present: 85, absent: 25, tardy: 10 },
    ]);

    return () => unsubscribe();
  }, [user]);

  return (
    <AnimatedPage>
      <div className="space-y-8">
        {/* Header Section */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user.name}</h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening at your school today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-l-primary">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalStudents}</div>
              <p className="text-xs text-muted-foreground mt-1">+2 from last month</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Present Today</CardTitle>
              <UserCheck className="w-4 h-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.presentToday}</div>
              <p className="text-xs text-muted-foreground mt-1">79% attendance rate</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-amber-500">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Tardy Today</CardTitle>
              <Clock className="w-4 h-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.tardyToday}</div>
              <p className="text-xs text-muted-foreground mt-1">Requires attention</p>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-red-500">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Absent Today</CardTitle>
              <UserMinus className="w-4 h-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.absentToday}</div>
              <p className="text-xs text-muted-foreground mt-1">Parents notified</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts and Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-7">
          <div className="lg:col-span-4">
            <AttendanceAnalytics 
              data={analyticsData} 
              type="bar" 
              title="Weekly Attendance Overview" 
            />
          </div>
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest attendance logs from entry points.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {recentAttendance.length > 0 ? (
                  recentAttendance.map((record) => (
                    <div key={record.id} className="flex items-start gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                        record.status === "present" ? "bg-green-100 text-green-600" : 
                        record.status === "tardy" ? "bg-amber-100 text-amber-600" : "bg-red-100 text-red-600"
                      )}>
                        {record.status === "present" ? <UserCheck className="w-5 h-5" /> : 
                         record.status === "tardy" ? <Clock className="w-5 h-5" /> : <UserMinus className="w-5 h-5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-none">
                          Student {record.studentId.substring(0, 5)}...
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Marked as <span className="font-semibold">{record.status}</span> via {record.method}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {formatRelativeTime(record.createdAt)}
                        </p>
                      </div>
                      <Badge variant="outline" className={cn("capitalize", getAttendanceStatusColor(record.status))}>
                        {record.status}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10">
                    <CalendarCheck className="w-10 h-10 text-muted-foreground mx-auto mb-2 opacity-20" />
                    <p className="text-sm text-muted-foreground">No recent activity found.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* At-Risk Students (Admin/Teacher Only) */}
        {(user.role === "admin" || user.role === "teacher") && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-destructive" />
                At-Risk Students
              </CardTitle>
              <CardDescription>Students with attendance rate below 75% this month.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg border bg-muted/50">
                    <div className="w-10 h-10 rounded-full bg-destructive/10 text-destructive flex items-center justify-center font-bold">
                      S{i}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">Student Name {i}</p>
                      <p className="text-xs text-muted-foreground">Class 10-A • 68% Attendance</p>
                    </div>
                    <TrendingUp className="w-4 h-4 text-destructive rotate-180" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AnimatedPage>
  );
}
