import VisionMission from "./pages/VisionMission";
import PrincipalPage from "./pages/PrincipalPage";
import Careers from "./pages/Careers";
import PreviewNotice from "./components/common/PreviewNotice";
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import ScrollTop from "./components/layout/ScrollTop";
import AnnouncementTicker from "./sections/AnnouncementTicker";
import Home from "./pages/Home";
import DepartmentPage from "./pages/DepartmentPage";
import ParentPortal from "./pages/ParentPortal";
import PortalContentPage from "./pages/PortalContentPage";
import { StudentPortalProvider } from "./student-portal/context/StudentPortalContext";
import StudentPortalLayout from "./student-portal/components/StudentPortalLayout";
import StudentLogin from "./student-portal/pages/StudentLogin";
import ForgotPassword from "./student-portal/pages/ForgotPassword";
import Dashboard from "./student-portal/pages/Dashboard";
import Attendance from "./student-portal/pages/Attendance";
import Timetable from "./student-portal/pages/Timetable";
import Results from "./student-portal/pages/Results";
import Notifications from "./student-portal/pages/Notifications";
import Assignments from "./student-portal/pages/Assignments";
import StudyMaterials from "./student-portal/pages/StudyMaterials";
import FeedbackGrievances from "./student-portal/pages/FeedbackGrievances";
import LeaveRequests from "./student-portal/pages/LeaveRequests";
import Fees from "./student-portal/pages/Fees";
import Library from "./student-portal/pages/Library";
import Placements from "./student-portal/pages/Placements";
import DocumentRequests from "./student-portal/pages/DocumentRequests";
import ProfileSettings from "./student-portal/pages/ProfileSettings";
import "./student-portal/styles/studentPortal.css";
import { FacultyPortalProvider } from "./faculty-portal/context/FacultyPortalContext";
import FacultyPortalLayout from "./faculty-portal/components/FacultyPortalLayout";
import FacultyLogin from "./faculty-portal/pages/FacultyLogin";
import FacultyDashboard from "./faculty-portal/pages/FacultyDashboard";
import ClassTeacherDashboard from "./faculty-portal/pages/ClassTeacherDashboard";
import FacultyTimetable from "./faculty-portal/pages/FacultyTimetable";
import FacultyClasses from "./faculty-portal/pages/FacultyClasses";
import FacultyStudents from "./faculty-portal/pages/FacultyStudents";
import FacultyAttendance from "./faculty-portal/pages/FacultyAttendance";
import FacultyAssignments from "./faculty-portal/pages/FacultyAssignments";
import FacultyMaterials from "./faculty-portal/pages/FacultyMaterials";
import FacultyExams from "./faculty-portal/pages/FacultyExams";
import FacultyProgress from "./faculty-portal/pages/FacultyProgress";
import FacultyAnnouncements from "./faculty-portal/pages/FacultyAnnouncements";
import FacultyGrievances from "./faculty-portal/pages/FacultyGrievances";
import FacultyLeave from "./faculty-portal/pages/FacultyLeave";
import FacultyProfile from "./faculty-portal/pages/FacultyProfile";
import AttendanceTracking from "./faculty-portal/pages/AttendanceTracking";
import StudentAttendanceDetail from "./faculty-portal/pages/StudentAttendanceDetail";
import "./faculty-portal/styles/facultyPortal.css";
import { ParentPortalProvider } from "./parent-portal/context/ParentPortalContext";
import ParentPortalLayout from "./parent-portal/components/ParentPortalLayout";
import ParentAuth from "./parent-portal/pages/ParentAuth";
import ParentDashboard from "./parent-portal/pages/ParentDashboard";
import ParentAttendance from "./parent-portal/pages/ParentAttendance";
import ParentResults from "./parent-portal/pages/ParentResults";
import ParentFees from "./parent-portal/pages/ParentFees";
import ContactHod from "./parent-portal/pages/ContactHod";
import ParentNotifications from "./parent-portal/pages/ParentNotifications";
import AcademicCalendar from "./parent-portal/pages/AcademicCalendar";
import ParentProgressReport from "./parent-portal/pages/ParentProgressReport";
import ParentProfile from "./parent-portal/pages/ParentProfile";
import "./parent-portal/styles/parentPortal.css";

import { ErpHome, ErpPage, ErpStaffLayout } from "./erp/Erp";
import { access as erpAccess } from "./erp/catalog";
import PaymentVerification from "./erp/PaymentVerification";
import AdminTools from "./erp/AdminTools";
import HodPortal from "./hod-portal/HodPortal";

function ResetScroll() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    window.requestAnimationFrame(() => {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    });
  }, [pathname, hash]);
  return null;
}

function Preloader() {
  const [visible, setVisible] = useState(true);
  const [hiding, setHiding] = useState(false);

  useEffect(() => {
    const startedAt = performance.now();
    const minimumVisibleMs = 1400;
    let hideTimer;
    let removeTimer;
    let fallbackTimer;
    let hideScheduled = false;
    const hide = () => {
      if (hideScheduled) return;
      hideScheduled = true;
      window.clearTimeout(fallbackTimer);
      hideTimer = window.setTimeout(() => {
        setHiding(true);
        removeTimer = window.setTimeout(() => setVisible(false), 650);
      }, Math.max(0, minimumVisibleMs - (performance.now() - startedAt)));
    };
    if (document.readyState === "complete") hide();
    else {
      window.addEventListener("load", hide, { once: true });
      fallbackTimer = window.setTimeout(hide, 4500);
    }
    return () => {
      window.removeEventListener("load", hide);
      window.clearTimeout(hideTimer);
      window.clearTimeout(removeTimer);
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  return visible ? (
    <div className={`preloaders ${hiding ? "is-hiding" : ""}`} aria-label="Loading Sree Venkateswara College of Engineering" role="status">
      <div className="sx">
        <span className="sx-emblem"><img src="/img/svcn-official-emblem.png" alt="" width="112" height="111" /></span>
        <h1>Sree Venkateswara <span>College of Engineering</span></h1>
        <p>An Autonomous Institution · Nellore</p>
        <span className="sx-bar" aria-hidden="true"><span /></span>
      </div>
    </div>
  ) : null;
}

export default function App() {
  return (
    <ParentPortalProvider>
    <FacultyPortalProvider>
    <StudentPortalProvider>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ResetScroll />
      <PreviewNotice />
      <Preloader />
      <Routes>
        <Route path="/about/vision-mission" element={<><Navbar /><AnnouncementTicker /><VisionMission /><Footer /><ScrollTop /></>} />
        <Route path="/careers/:type?" element={<><Navbar /><AnnouncementTicker /><Careers /><Footer /><ScrollTop /></>} />
        <Route path="/about/principal" element={<><Navbar /><AnnouncementTicker /><PrincipalPage /><Footer /><ScrollTop /></>} />
        {["admin", "recruiter"].map((role) => (
          <Route key={role} path={erpAccess[role].root} element={<ErpStaffLayout role={role} />}>
            <Route index element={<ErpHome role={role} />} />
            {role === "admin" && <Route path="manage" element={<AdminTools />} />}
            {role === "admin" && <Route path="payment-verification" element={<PaymentVerification />} />}
            <Route path=":service" element={<ErpPage role={role} />} />
          </Route>
        ))}
        <Route path="/faculty-portal/login" element={<FacultyLogin />} />
        <Route path="/faculty-portal" element={<FacultyPortalLayout />}>
          <Route path="erp" element={<ErpHome role="faculty" />} />
          <Route path="erp/:service" element={<ErpPage role="faculty" />} />
          <Route index element={<FacultyDashboard />} />
          <Route path="dashboard" element={<FacultyDashboard />} />
          <Route path="class-teacher" element={<ClassTeacherDashboard />} />
          <Route path="timetable" element={<FacultyTimetable />} />
          <Route path="calendar" element={<AcademicCalendar />} />
          <Route path="classes" element={<FacultyClasses />} />
          <Route path="students" element={<FacultyStudents />} />
          <Route path="attendance" element={<FacultyAttendance />} />
          <Route path="attendance-tracking" element={<AttendanceTracking />} />
          <Route path="attendance-tracking/:usn" element={<StudentAttendanceDetail />} />
          <Route path="assignments" element={<FacultyAssignments />} />
          <Route path="materials" element={<FacultyMaterials />} />
          <Route path="exams" element={<FacultyExams />} />
          <Route path="progress" element={<FacultyProgress />} />
          <Route path="announcements" element={<FacultyAnnouncements />} />
          <Route path="grievances" element={<FacultyGrievances />} />
          <Route path="leave" element={<FacultyLeave />} />
          <Route path="profile" element={<FacultyProfile />} />
        </Route>
        <Route path="/student-portal/login" element={<StudentLogin />} />
        <Route path="/student-portal/forgot-password" element={<ForgotPassword />} />
        <Route path="/student-portal" element={<StudentPortalLayout />}>
          <Route path="erp" element={<ErpHome role="student" />} />
          <Route path="erp/:service" element={<ErpPage role="student" />} />
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<ProfileSettings mode="profile" />} />
          <Route path="timetable" element={<Timetable />} />
          <Route path="calendar" element={<AcademicCalendar />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="study-materials" element={<StudyMaterials />} />
          <Route path="results" element={<Results />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="feedback" element={<FeedbackGrievances />} />
          <Route path="leave" element={<LeaveRequests />} />
          <Route path="fees" element={<Fees />} />
          <Route path="library" element={<Library />} />
          <Route path="placements" element={<Placements />} />
          <Route path="documents" element={<DocumentRequests />} />
          <Route path="settings" element={<ProfileSettings mode="settings" />} />
        </Route>
        <Route path="/parent-portal/login" element={<ParentAuth />} />
        <Route path="/parent-portal/signup" element={<ParentAuth signup />} />
        <Route path="/parent-portal" element={<ParentPortal />} />
        <Route path="/parent-portal/:portal" element={<Navigate to="/parent-portal/login" replace />} />
        <Route path="/parent-portal" element={<ParentPortalLayout />}>
          <Route path="erp" element={<ErpHome role="parent" />} />
          <Route path="erp/:service" element={<ErpPage role="parent" />} />
          <Route path="dashboard" element={<ParentDashboard />} />
          <Route path="attendance" element={<ParentAttendance />} />
          <Route path="results" element={<ParentResults />} />
          <Route path="fees" element={<ParentFees />} />
          <Route path="contact-hod" element={<ContactHod />} />
          <Route path="notifications" element={<ParentNotifications />} />
          <Route path="calendar" element={<AcademicCalendar />} />
          <Route path="progress" element={<ParentProgressReport />} />
          <Route path="profile" element={<ParentProfile />} />
        </Route>
        <Route
          path="/departments/:slug"
          element={
            <>
              <Navbar />
              <AnnouncementTicker />
              <DepartmentPage />
              <Footer />
              <ScrollTop />
            </>
          }
        />
        <Route path="/hod-portal" element={<HodPortal />} />
        <Route path="/hod-portal/login" element={<HodPortal />} />
        <Route path="/" element={<><Navbar /><AnnouncementTicker /><Home /><Footer /><ScrollTop /></>} />
        <Route path="*" element={<><Navbar /><AnnouncementTicker /><PortalContentPage /><Footer /><ScrollTop /></>} />
      </Routes>
    </BrowserRouter>
    </StudentPortalProvider>
    </FacultyPortalProvider>
    </ParentPortalProvider>
  );
}
