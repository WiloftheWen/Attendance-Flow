import React, { useState, useEffect } from "react";
import { collection, query, onSnapshot, orderBy, where, updateDoc, doc } from "firebase/firestore";
import { db } from "@/firebase";
import { Notification, UserProfile } from "@/types";
import { AnimatedPage } from "@/components/AnimatedPage";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Bell, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Mail, 
  MessageSquare, 
  Smartphone,
  MoreHorizontal,
  Trash2
} from "lucide-react";
import { formatRelativeTime } from "@/lib/date-utils";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface NotificationsPageProps {
  user: UserProfile;
}

export function NotificationsPage({ user }: NotificationsPageProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "notifications"), 
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification));
      setNotifications(list);
      setLoading(false);
    });

    // Mock data if empty
    if (notifications.length === 0) {
      const mockNotifications: Notification[] = [
        {
          id: "n1",
          userId: user.uid,
          studentId: "s1",
          type: "attendance",
          message: "Student John Doe has been marked as Tardy (8:45 AM).",
          sentVia: ["email", "push"],
          status: "sent",
          createdAt: { toDate: () => new Date() } as any
        },
        {
          id: "n2",
          userId: user.uid,
          studentId: "s1",
          type: "leave",
          message: "Your leave request for Student John Doe has been Approved.",
          sentVia: ["push"],
          status: "sent",
          createdAt: { toDate: () => new Date(Date.now() - 3600000) } as any
        }
      ];
      setNotifications(mockNotifications);
      setLoading(false);
    }

    return () => unsubscribe();
  }, [user]);

  const handleMarkAsRead = async (id: string) => {
    try {
      // In a real app, we'd have a 'read' field
      toast.success("Notification marked as read");
    } catch (error) {
      toast.error("Failed to update notification");
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "attendance": return <Clock className="w-4 h-4 text-amber-500" />;
      case "leave": return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "alert": return <AlertCircle className="w-4 h-4 text-red-500" />;
      default: return <Bell className="w-4 h-4 text-primary" />;
    }
  };

  return (
    <AnimatedPage>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
            <p className="text-muted-foreground mt-1">
              Stay updated with attendance alerts and system messages.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">Mark all as read</Button>
            <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">Clear all</Button>
          </div>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {notifications.length > 0 ? (
            notifications.map((notification) => (
              <Card key={notification.id} className="group hover:bg-muted/30 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                      {getTypeIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="outline" className="capitalize text-[10px] h-5 px-1.5">
                          {notification.type}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">
                          {formatRelativeTime(notification.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm font-medium mt-1 leading-tight">
                        {notification.message}
                      </p>
                      <div className="flex items-center gap-3 mt-3">
                        <div className="flex items-center gap-1">
                          {notification.sentVia.includes("email") && <Mail className="w-3 h-3 text-muted-foreground" />}
                          {notification.sentVia.includes("push") && <Smartphone className="w-3 h-3 text-muted-foreground" />}
                          {notification.sentVia.includes("sms") && <MessageSquare className="w-3 h-3 text-muted-foreground" />}
                        </div>
                        <span className="text-[10px] text-muted-foreground capitalize">
                          Sent via {notification.sentVia.join(", ")}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleMarkAsRead(notification.id)}>
                        <CheckCircle2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="py-20 text-center">
              <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <h3 className="text-lg font-semibold">No notifications yet</h3>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto mt-1">
                We'll notify you when there's an update regarding your child's attendance or leave requests.
              </p>
            </div>
          )}
        </div>
      </div>
    </AnimatedPage>
  );
}
