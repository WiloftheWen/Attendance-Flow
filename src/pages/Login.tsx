import React, { useState } from "react";
import { loginWithGoogle } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { School as SchoolIcon, LogIn, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function Login() {
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      toast.success("Successfully logged in!");
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Failed to login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex items-center justify-center bg-muted/30 p-4">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-3xl" />
      </div>

      <Card className="w-full max-w-md shadow-xl border-t-4 border-t-primary">
        <CardHeader className="text-center space-y-4">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground mx-auto shadow-lg shadow-primary/20">
            <SchoolIcon className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-bold tracking-tight">EduTrack</CardTitle>
            <CardDescription className="text-base">
              Modern School Attendance Tracking System
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          <div className="space-y-4 text-center">
            <p className="text-sm text-muted-foreground">
              Welcome back! Please sign in with your school account to access the dashboard.
            </p>
            <Button 
              className="w-full h-12 text-base gap-3 shadow-md hover:shadow-lg transition-all" 
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign in with Google
                </>
              )}
            </Button>
          </div>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Role-Based Access</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="space-y-1">
              <div className="text-xs font-semibold">Admins</div>
              <p className="text-[10px] text-muted-foreground">Full Control</p>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-semibold">Teachers</div>
              <p className="text-[10px] text-muted-foreground">Class Mgmt</p>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-semibold">Parents</div>
              <p className="text-[10px] text-muted-foreground">View Only</p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center border-t bg-muted/50 py-6">
          <p className="text-xs text-muted-foreground">
            By signing in, you agree to our <span className="underline cursor-pointer">Terms of Service</span> and <span className="underline cursor-pointer">Privacy Policy</span>.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
