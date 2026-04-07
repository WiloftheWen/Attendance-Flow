/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthGuard } from "@/components/AuthGuard";
import { Layout } from "@/components/Layout";
import { Login } from "@/pages/Login";
import { Dashboard } from "@/pages/Dashboard";
import { AttendancePage } from "@/pages/Attendance";
import { StudentsPage } from "@/pages/Students";
import { LeaveRequestsPage } from "@/pages/LeaveRequests";
import { NotificationsPage } from "@/pages/Notifications";
import { SettingsPage } from "@/pages/Settings";
import { UsersPage } from "@/pages/Users";
import { logout } from "@/firebase";

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <AuthGuard>
        {(user) => {
          if (!user) {
            return (
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            );
          }

          return (
            <Layout user={user} onLogout={logout}>
              <Routes>
                <Route path="/" element={<Dashboard user={user} />} />
                <Route path="/attendance" element={<AttendancePage user={user} />} />
                <Route path="/students" element={<StudentsPage />} />
                <Route path="/leave" element={<LeaveRequestsPage user={user} />} />
                <Route path="/notifications" element={<NotificationsPage user={user} />} />
                <Route path="/settings" element={<SettingsPage user={user} />} />
                {user.role === "admin" && <Route path="/users" element={<UsersPage />} />}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          );
        }}
      </AuthGuard>
    </>
  );
}
