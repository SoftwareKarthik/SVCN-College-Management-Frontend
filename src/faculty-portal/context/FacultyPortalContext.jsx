import { createContext, useContext } from "react";
import { FACULTY_PROFILE, SECTION_A_STUDENTS } from "../data/facultyMockData";
import { usePortalSession } from "../../usePortalSession";

const FacultyPortalContext = createContext(null);

const EMPTY = {
  profile: null,
  assignments: [],
  announcements: [],
  grievances: [],
  leaves: [],
  studentLeaves: [],
  materials: [],
  students: [],
  timetable: [],
  attendanceSessions: {},
};

export function FacultyPortalProvider({ children }) {
  const { isAuthenticated, data, setData, ready, loadError, refresh, login, logout, send } =
    usePortalSession("faculty", EMPTY);

  const add = async (key, entry) => {
    const item = await send(`/${key}`, "POST", entry);
    if (item) setData((prev) => ({ ...prev, [key]: [item, ...(prev[key] || [])] }));
    return item;
  };

  const deleteAnnouncement = async (id) => {
    if (!(await send(`/announcements/${id}`, "DELETE"))) return false;
    setData((prev) => ({ ...prev, announcements: prev.announcements.filter((a) => a.id !== id) }));
    return true;
  };

  const reviewStudentLeave = async (id, status, remarks = "") => {
    const updated = await send(`/student-leaves/${id}`, "PATCH", { status, remarks });
    if (updated) {
      setData((prev) => ({
        ...prev,
        studentLeaves: (prev.studentLeaves || []).map((l) => (l.id === id ? { ...l, ...updated } : l)),
      }));
    }
    return updated;
  };

  const updateGrievanceStatus = async (id, status) => {
    if (!(await send(`/grievances/${id}`, "PATCH", { status }))) return;
    setData((prev) => ({ ...prev, grievances: prev.grievances.map((g) => (g.id === id ? { ...g, status } : g)) }));
  };

  const saveAttendance = async (session) => {
    const saved = await send("/attendance", "POST", session);
    if (saved) {
      setData((prev) => ({ ...prev, attendanceSessions: { ...prev.attendanceSessions, [saved.key]: saved } }));
    }
    return saved;
  };

  const faculty = data.profile
    ? {
        ...FACULTY_PROFILE,
        ...data.profile,
        employeeId: data.profile.employeeId || data.profile.empId || FACULTY_PROFILE.employeeId,
        assignedSection: data.profile.assignedSection || data.profile.classTeacherOf || FACULTY_PROFILE.assignedSection,
      }
    : FACULTY_PROFILE;
  const students = Array.isArray(data.students) && data.students.length > 0 ? data.students : SECTION_A_STUDENTS;

  return (
    <FacultyPortalContext.Provider
      value={{
        ...data,
        isAuthenticated,
        ready,
        loadError,
        refresh,
        login,
        logout,
        faculty,
        students,
        addAssignment: (entry) => add("assignments", entry),
        addAnnouncement: (entry) => add("announcements", entry),
        deleteAnnouncement,
        addMaterial: (entry) => add("materials", entry),
        reviewStudentLeave,
        updateGrievanceStatus,
        addLeave: (entry) => add("leaves", entry),
        saveAttendance,
      }}
    >
      {children}
    </FacultyPortalContext.Provider>
  );
}

export function useFacultyPortal() {
  const ctx = useContext(FacultyPortalContext);
  if (!ctx) throw new Error("useFacultyPortal must be used inside FacultyPortalProvider");
  return ctx;
}
