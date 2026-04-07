import React, { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/firebase";
import { UserProfile, Role } from "@/types";
import { Loader2 } from "lucide-react";

interface AuthGuardProps {
  children: (user: UserProfile | null) => React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userRef = doc(db, "users", firebaseUser.uid);
          const userDoc = await getDoc(userRef);
          
          if (userDoc.exists()) {
            setUser({ uid: firebaseUser.uid, ...userDoc.data() } as UserProfile);
          } else {
            // User exists in Auth but not in Firestore - Create a default profile
            const isDefaultAdmin = firebaseUser.email === "memqry.dvo@gmail.com";
            const newProfile: Partial<UserProfile> = {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || "New User",
              email: firebaseUser.email || "",
              role: (isDefaultAdmin ? "admin" : "parent") as Role,
              schoolId: "default-school",
              avatar: firebaseUser.photoURL || undefined,
              createdAt: serverTimestamp() as any,
            };
            
            await setDoc(userRef, newProfile);
            setUser({ ...newProfile, uid: firebaseUser.uid } as UserProfile);
          }
        } catch (error) {
          console.error("Error fetching or creating user profile:", error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground font-medium">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return <>{children(user)}</>;
}
