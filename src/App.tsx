import { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { LoginScreen } from "./components/auth/LoginScreen";
import { StudentHome } from "./components/student/StudentHome";
import { CheckInScreen } from "./components/student/CheckInScreen";
import { AttendanceHistory } from "./components/student/AttendanceHistory";
import { StudentStats } from "./components/student/StudentStats";
import { InstructorHome } from "./components/instructor/InstructorHome";
import { LiveSession } from "./components/instructor/LiveSession";
import { SessionHistory } from "./components/instructor/SessionHistory";
import { AdminDashboard } from "./components/admin/AdminDashboard";
import { SettingsScreen } from "./components/SettingsScreen";
import { FeatureShowcase } from "./components/FeatureShowcase";
import { CourseSection } from "./lib/api";
import { Toaster } from "./components/ui/sonner";
import { themeManager } from "./lib/theme";
import "./lib/console-helper";

type StudentView =
  | "home"
  | "checkin"
  | "history"
  | "stats"
  | "settings";
type InstructorView =
  | "home"
  | "session"
  | "history"
  | "settings";
type AdminView = "dashboard" | "settings";

function AppContent() {
  const { isAuthenticated, user } = useAuth();

  // Student state
  const [studentView, setStudentView] =
    useState<StudentView>("home");
  const [selectedCourse, setSelectedCourse] =
    useState<CourseSection | null>(null);

  // Instructor state
  const [instructorView, setInstructorView] =
    useState<InstructorView>("home");
  const [activeSection, setActiveSection] =
    useState<CourseSection | null>(null);

  // Admin state
  const [adminView, setAdminView] =
    useState<AdminView>("dashboard");

  // Initialize theme
  useEffect(() => {
    themeManager.initialize();
  }, []);

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  // Admin Flow
  if (user?.role === "admin") {
    if (adminView === "settings") {
      return (
        <SettingsScreen
          onBack={() => setAdminView("dashboard")}
        />
      );
    }

    return (
      <AdminDashboard
        onSettings={() => setAdminView("settings")}
      />
    );
  }

  // Student Flow
  if (user?.role === "student") {
    if (studentView === "checkin" && selectedCourse) {
      return (
        <CheckInScreen
          section={selectedCourse}
          onBack={() => {
            setStudentView("home");
            setSelectedCourse(null);
          }}
        />
      );
    }

    if (studentView === "history") {
      return (
        <AttendanceHistory
          onBack={() => setStudentView("home")}
        />
      );
    }

    if (studentView === "stats") {
      return (
        <StudentStats onBack={() => setStudentView("home")} />
      );
    }

    if (studentView === "settings") {
      return (
        <SettingsScreen onBack={() => setStudentView("home")} />
      );
    }

    return (
      <StudentHome
        onCheckIn={(section) => {
          setSelectedCourse(section);
          setStudentView("checkin");
        }}
        onViewHistory={() => setStudentView("history")}
        onViewStats={() => setStudentView("stats")}
        onSettings={() => setStudentView("settings")}
      />
    );
  }

  // Instructor Flow
  if (user?.role === "instructor") {
    if (instructorView === "session" && activeSection) {
      return (
        <LiveSession
          section={activeSection}
          onBack={() => {
            setInstructorView("home");
            setActiveSection(null);
          }}
        />
      );
    }

    if (instructorView === "history") {
      return (
        <SessionHistory
          onBack={() => setInstructorView("home")}
        />
      );
    }

    if (instructorView === "settings") {
      return (
        <SettingsScreen
          onBack={() => setInstructorView("home")}
        />
      );
    }

    return (
      <InstructorHome
        onStartSession={(section) => {
          setActiveSection(section);
          setInstructorView("session");
        }}
        onViewHistory={() => setInstructorView("history")}
        onSettings={() => setInstructorView("settings")}
      />
    );
  }

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <FeatureShowcase />
      <AppContent />
      <Toaster />
    </AuthProvider>
  );
}