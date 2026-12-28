import { createContext, useContext } from "react";
import { toStudent } from "../../student-portal/data/toStudent";
import { toResults } from "../../student-portal/data/results";
import { usePortalSession } from "../../usePortalSession";

const ParentPortalContext = createContext(null);

const EMPTY = {
  feeSummary: { totalFee: 0, paidAmount: 0, pendingAmount: 0, dueDate: "", fines: 0, history: [] },
  enquiries: [],
  notifications: [],
  extraAttendance: {},
  attendance: null,
  studentProfile: null,
  leaves: [],
  announcements: [],
  results: [],
  linkedChildren: [],
};

export function ParentPortalProvider({ children }) {
  const { isAuthenticated, data, setData, ready, loadError, refresh, login, logout, send } =
    usePortalSession("parent", EMPTY);

  const attendance = (data.attendance?.subjects || []).map((s) => ({
    code: s.code || s.subject,
    subject: s.subject,
    conducted: s.conducted ?? s.total ?? 0,
    attended: s.attended ?? 0,
  }));
  const results = toResults(data.results);
  const student = {
    ...toStudent(data.studentProfile),
    guardianName: data.parentName || data.studentProfile?.parentName || "Parent",
    guardianRelation: "Parent",
  };

  const submitHodEnquiry = async (entry) => {
    const item = await send("/enquiries", "POST", entry);
    if (item) setData((prev) => ({ ...prev, enquiries: [item, ...prev.enquiries] }));
    return item;
  };

  const markNotificationRead = async (id) => {
    if (!(await send("/notifications/read", "PATCH", { id }))) return;
    setData((prev) => ({ ...prev, notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }));
  };

  return (
    <ParentPortalContext.Provider
      value={{
        isAuthenticated,
        ready,
        loadError,
        refresh,
        login,
        logout,
        student,
        parentEmail: data.parentEmail,
        linkedChildren: data.linkedChildren || [],
        leaves: data.leaves || [],
        announcements: data.announcements || [],
        attendance,
        results,
        feeSummary: data.feeSummary,
        enquiries: data.enquiries,
        submitHodEnquiry,
        notifications: data.notifications,
        markNotificationRead,
      }}
    >
      {children}
    </ParentPortalContext.Provider>
  );
}

export function useParentPortal() {
  const ctx = useContext(ParentPortalContext);
  if (!ctx) throw new Error("useParentPortal must be used inside ParentPortalProvider");
  return ctx;
}
