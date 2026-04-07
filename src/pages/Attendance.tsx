import React, { useState, useEffect } from "react";
import { collection, addDoc, serverTimestamp, query, where, getDocs, Timestamp } from "firebase/firestore";
import { db } from "@/firebase";
import { UserProfile, Student, Attendance } from "@/types";
import { AttendanceScanner } from "@/components/AttendanceScanner";
import { AnimatedPage } from "@/components/AnimatedPage";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { 
  QrCode, 
  UserCheck, 
  Clock, 
  UserMinus, 
  Search,
  History,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface AttendancePageProps {
  user: UserProfile;
}

export function AttendancePage({ user }: AttendancePageProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [lastScanned, setLastScanned] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleScan = async (studentId: string) => {
    if (loading) return;
    setLoading(true);
    setIsScanning(false);

    try {
      // 1. Find student
      const studentDoc = await getDocs(query(collection(db, "students"), where("qrCode", "==", studentId)));
      
      if (studentDoc.empty) {
        toast.error("Student not found. Please check the QR code.");
        setLoading(false);
        return;
      }

      const studentData = { id: studentDoc.docs[0].id, ...studentDoc.docs[0].data() } as Student;

      // 2. Determine status (Present vs Tardy)
      // For this demo, we'll say after 8:30 AM is Tardy
      const now = new Date();
      const tardyThreshold = new Date();
      tardyThreshold.setHours(8, 30, 0, 0);
      
      const status = now > tardyThreshold ? "tardy" : "present";

      // 3. Log attendance
      const attendanceData = {
        studentId: studentData.id,
        date: serverTimestamp(),
        status,
        timeIn: serverTimestamp(),
        method: "QR",
        markedBy: user.uid,
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, "attendance"), attendanceData);
      
      setLastScanned({
        student: studentData,
        status,
        time: now,
      });

      toast.success(`${studentData.firstName} marked as ${status}!`);
    } catch (error) {
      console.error("Error marking attendance:", error);
      toast.error("Failed to mark attendance. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedPage>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Attendance Marking</h1>
            <p className="text-muted-foreground mt-1">
              Scan student QR codes or mark attendance manually.
            </p>
          </div>
          <Button 
            size="lg" 
            onClick={() => setIsScanning(!isScanning)}
            className={cn("gap-2", isScanning ? "bg-destructive hover:bg-destructive/90" : "bg-primary")}
          >
            {isScanning ? <UserMinus className="w-5 h-5" /> : <QrCode className="w-5 h-5" />}
            {isScanning ? "Stop Scanning" : "Start QR Scanner"}
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column: Scanner and Manual Search */}
          <div className="lg:col-span-2 space-y-6">
            {isScanning ? (
              <AttendanceScanner onScan={handleScan} isScanning={isScanning} />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Manual Search</CardTitle>
                  <CardDescription>Search for a student by name or ID to mark manually.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input 
                        placeholder="Search student name..." 
                        className="pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <Button variant="secondary">Search</Button>
                  </div>

                  <div className="mt-6 space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">Recent Students</p>
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer group">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                            S{i}
                          </div>
                          <div>
                            <p className="text-sm font-medium">Student Name {i}</p>
                            <p className="text-xs text-muted-foreground">Class 10-A</p>
                          </div>
                        </div>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button size="sm" variant="outline" className="h-8 text-xs text-green-600 hover:text-green-700">Present</Button>
                          <Button size="sm" variant="outline" className="h-8 text-xs text-amber-600 hover:text-amber-700">Tardy</Button>
                          <Button size="sm" variant="outline" className="h-8 text-xs text-red-600 hover:text-red-700">Absent</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Last Scanned Result */}
            {lastScanned && (
              <Card className={cn(
                "border-l-4",
                lastScanned.status === "present" ? "border-l-green-500" : 
                lastScanned.status === "tardy" ? "border-l-amber-500" : "border-l-red-500"
              )}>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-12 h-12 rounded-full flex items-center justify-center",
                      lastScanned.status === "present" ? "bg-green-100 text-green-600" : 
                      lastScanned.status === "tardy" ? "bg-amber-100 text-amber-600" : "bg-red-100 text-red-600"
                    )}>
                      {lastScanned.status === "present" ? <CheckCircle2 className="w-6 h-6" /> : 
                       lastScanned.status === "tardy" ? <Clock className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">
                        {lastScanned.student.firstName} {lastScanned.student.lastName}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Marked as <span className="font-semibold capitalize">{lastScanned.status}</span> at {lastScanned.time.toLocaleTimeString()}
                      </p>
                    </div>
                    <Badge className={cn("capitalize px-3 py-1", 
                      lastScanned.status === "present" ? "bg-green-500" : 
                      lastScanned.status === "tardy" ? "bg-amber-500" : "bg-red-500"
                    )}>
                      {lastScanned.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column: Quick Stats & History */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Today's Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Marked</span>
                    <span className="font-medium">95 / 120</span>
                  </div>
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-[79%] transition-all duration-500" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2">
                  <div className="text-center p-2 rounded-lg bg-green-50 border border-green-100">
                    <p className="text-xs text-green-600 font-medium">Present</p>
                    <p className="text-lg font-bold text-green-700">85</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-amber-50 border border-amber-100">
                    <p className="text-xs text-amber-600 font-medium">Tardy</p>
                    <p className="text-lg font-bold text-amber-700">10</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-red-50 border border-red-100">
                    <p className="text-xs text-red-600 font-medium">Absent</p>
                    <p className="text-lg font-bold text-red-700">25</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <History className="w-4 h-4" />
                  Recent Scans
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span className="flex-1 truncate">Student {i}</span>
                      <span className="text-xs text-muted-foreground">8:1{i} AM</span>
                    </div>
                  ))}
                  <Button variant="link" className="w-full text-xs h-auto p-0">View Full History</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
}
