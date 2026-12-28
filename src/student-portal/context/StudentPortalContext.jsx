import { createContext, useContext } from "react";
import { toStudent } from "../data/toStudent";
import { usePortalSession } from "../../usePortalSession";

const StudentPortalContext = createContext(null);


const EMPTY = {
  profile: null,
  notifications: [],
  assignments: [],
  grievances: [],
  leaves: [],
  docRequests: [],
  books: [],
  feedbacks: [],
  fees: { totalFee: 0, paidAmount: 0, pendingAmount: 0, dueDate: "", history: [] },
  examReceipt: null,
  prefs: { emailAlerts: true, attendanceWarnings: true, examUpdates: true },
  attendance: { overallPercentage: 0, totalClasses: 0, attendedClasses: 0, subjects: [], monthly: [], history: [] },
  announcements: [],
  timetable: [],
  results: [],
  materials: [],
};

export function StudentPortalProvider({ children }) {
  const { isAuthenticated, data, setData, ready, loadError, refresh, login, logout, send } =
    usePortalSession("student", EMPTY);

  const patch = (key, update) => setData((prev) => ({ ...prev, [key]: update(prev[key]) }));
  const replace = (key, item) => patch(key, (rows) => rows.map((row) => (row.id === item.id ? item : row)));

  const add = async (key, path, entry) => {
    const item = await send(path, "POST", entry);
    if (item) patch(key, (rows) => [item, ...rows]);
    return item;
  };

  const markNotificationRead = async (id) => {
    if (await send("/notifications/read", "PATCH", { id })) {
      patch("notifications", (rows) => rows.map((n) => (n.id === id ? { ...n, read: true } : n)));
    }
  };

  const markAllNotificationsRead = async () => {
    if (await send("/notifications/read", "PATCH", {})) {
      patch("notifications", (rows) => rows.map((n) => ({ ...n, read: true })));
    }
  };

  const submitAssignment = async (id, fileName, fileId) => {
    const item = await send(`/assignments/${id}`, "PATCH", { fileName, ...(fileId ? { fileId } : {}) });
    if (item) replace("assignments", item);
    return item;
  };

  const renewBook = async (id) => {
    const item = await send(`/books/${id}/renew`, "PATCH", {});
    if (item) replace("books", item);
  };

  const setPrefs = async (next) => {
    const value = typeof next === "function" ? next(data.prefs) : next;
    const saved = await send("/prefs", "PATCH", value);
    if (saved) patch("prefs", () => saved);
  };

  // Demo only: no real payment happens.
  const unreadCount = data.notifications.filter((n) => !n.read).length;
  const student = toStudent(data.profile);

  return (
    <StudentPortalContext.Provider
      value={{
        ...data,
        isAuthenticated,
        ready,
        loadError,
        refresh,
        login,
        logout,
        student,
        unreadCount,
        markNotificationRead,
        markAllNotificationsRead,
        submitAssignment,
        addGrievance: (entry) => add("grievances", "/grievances", entry),
        addLeave: (entry) => add("leaves", "/leaves", entry),
        addDocRequest: (entry) => add("docRequests", "/documents", entry),
        renewBook,
        addFeedback: (entry) => add("feedbacks", "/feedbacks", entry),
        setPrefs,
      }}
    >
      {children}
    </StudentPortalContext.Provider>
  );
}

export function useStudentPortal() {
  const ctx = useContext(StudentPortalContext);
  if (!ctx) throw new Error("useStudentPortal must be used inside StudentPortalProvider");
  return ctx;
}
