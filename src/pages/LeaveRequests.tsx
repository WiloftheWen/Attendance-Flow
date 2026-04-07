import React, { useState, useEffect } from "react";
import { collection, query, onSnapshot, orderBy, where, addDoc, serverTimestamp, updateDoc, doc, getDocs } from "firebase/firestore";
import { db } from "@/firebase";
import { LeaveRequest, UserProfile, Student } from "@/types";
import { AnimatedPage } from "@/components/AnimatedPage";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  FileText, 
  Plus, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Paperclip,
  MoreVertical
} from "lucide-react";
import { formatFirebaseTimestamp } from "@/lib/date-utils";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface LeaveRequestsPageProps {
  user: UserProfile;
}

export function LeaveRequestsPage({ user }: LeaveRequestsPageProps) {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    studentId: "",
    reason: "",
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    let q = query(collection(db, "leave_requests"), orderBy("createdAt", "desc"));
    
    // Parents only see their own requests
    if (user.role === "parent") {
      q = query(collection(db, "leave_requests"), where("parentId", "==", user.uid), orderBy("createdAt", "desc"));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LeaveRequest));
      setRequests(list);
      setLoading(false);
    });

    // Fetch students for parent
    if (user.role === "parent") {
      const sq = query(collection(db, "students"), where("parentId", "==", user.uid));
      getDocs(sq).then(snapshot => {
        setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student)));
      });
    }

    return () => unsubscribe();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.studentId || !formData.reason || !formData.startDate || !formData.endDate) {
      toast.error("Please fill in all required fields.");
      return;
    }

    try {
      await addDoc(collection(db, "leave_requests"), {
        ...formData,
        parentId: user.uid,
        status: "pending",
        startDate: new Date(formData.startDate),
        endDate: new Date(formData.endDate),
        createdAt: serverTimestamp(),
      });
      toast.success("Leave request submitted successfully!");
      setIsAdding(false);
      setFormData({ studentId: "", reason: "", startDate: "", endDate: "" });
    } catch (error) {
      console.error("Error submitting leave request:", error);
      toast.error("Failed to submit request.");
    }
  };

  const handleStatusUpdate = async (requestId: string, status: "approved" | "rejected") => {
    try {
      await updateDoc(doc(db, "leave_requests", requestId), {
        status,
        approvedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      toast.success(`Request ${status}!`);
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update status.");
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved": return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "rejected": return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-amber-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved": return <Badge className="bg-green-500">Approved</Badge>;
      case "rejected": return <Badge variant="destructive">Rejected</Badge>;
      default: return <Badge variant="secondary" className="bg-amber-100 text-amber-700">Pending</Badge>;
    }
  };

  return (
    <AnimatedPage>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Leave Management</h1>
            <p className="text-muted-foreground mt-1">
              Submit and manage student leave requests and medical certificates.
            </p>
          </div>
          {user.role === "parent" && (
            <Dialog open={isAdding} onOpenChange={setIsAdding}>
              <DialogTrigger render={<Button className="gap-2" />}>
                <Plus className="w-4 h-4" />
                New Request
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSubmit}>
                  <DialogHeader>
                    <DialogTitle>Submit Leave Request</DialogTitle>
                    <DialogDescription>
                      Fill in the details for your child's leave of absence.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="student">Student</Label>
                      <Select onValueChange={(v: string) => setFormData({ ...formData, studentId: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select student" />
                        </SelectTrigger>
                        <SelectContent>
                          {students.map(s => (
                            <SelectItem key={s.id} value={s.id}>{s.firstName} {s.lastName}</SelectItem>
                          ))}
                          {/* Mock if empty */}
                          {students.length === 0 && <SelectItem value="s1">Student Name 1</SelectItem>}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="startDate">Start Date</Label>
                        <Input 
                          id="startDate" 
                          type="date" 
                          value={formData.startDate}
                          onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="endDate">End Date</Label>
                        <Input 
                          id="endDate" 
                          type="date" 
                          value={formData.endDate}
                          onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reason">Reason for Leave</Label>
                      <Textarea 
                        id="reason" 
                        placeholder="Please provide a brief reason..." 
                        className="min-h-[100px]"
                        value={formData.reason}
                        onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="attachment">Attachment (Optional)</Label>
                      <div className="flex items-center gap-2 p-3 border rounded-md border-dashed bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors">
                        <Paperclip className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Upload medical certificate or document</span>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit">Submit Request</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {requests.length > 0 ? (
            requests.map((request) => (
              <Card key={request.id} className="flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(request.status)}
                      {getStatusBadge(request.status)}
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </div>
                  <CardTitle className="text-lg mt-4">
                    Student {request.studentId.substring(0, 5)}...
                  </CardTitle>
                  <CardDescription className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatFirebaseTimestamp(request.startDate, "MMM d")} - {formatFirebaseTimestamp(request.endDate, "MMM d, yyyy")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {request.reason}
                  </p>
                  {request.attachmentUrl && (
                    <div className="mt-4 p-2 bg-muted rounded flex items-center gap-2 text-xs font-medium">
                      <FileText className="w-3 h-3" />
                      Medical_Certificate.pdf
                    </div>
                  )}
                </CardContent>
                <CardFooter className="pt-3 border-t bg-muted/20 flex justify-between items-center">
                  <span className="text-[10px] text-muted-foreground">
                    Submitted {formatFirebaseTimestamp(request.createdAt, "MMM d, p")}
                  </span>
                  {(user.role === "admin" || user.role === "teacher") && request.status === "pending" && (
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="h-8 text-xs text-red-600 hover:text-red-700"
                        onClick={() => handleStatusUpdate(request.id, "rejected")}
                      >
                        Reject
                      </Button>
                      <Button 
                        size="sm" 
                        className="h-8 text-xs bg-green-600 hover:bg-green-700"
                        onClick={() => handleStatusUpdate(request.id, "approved")}
                      >
                        Approve
                      </Button>
                    </div>
                  )}
                </CardFooter>
              </Card>
            ))
          ) : (
            <div className="col-span-full py-20 text-center border-2 border-dashed rounded-xl">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <h3 className="text-lg font-semibold">No leave requests found</h3>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto mt-1">
                {user.role === "parent" 
                  ? "You haven't submitted any leave requests yet." 
                  : "There are no pending or history requests to display."}
              </p>
            </div>
          )}
        </div>
      </div>
    </AnimatedPage>
  );
}
