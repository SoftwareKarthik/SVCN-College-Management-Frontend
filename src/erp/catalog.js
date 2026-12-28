const catalog = {
  Admissions: [
    ["applications", "Admission Applications", "Full name|Program|Email:email|Phone:tel|Date of birth:date|Gender|Category|Guardian name|Address:long|School or college|Qualifying marks:number|Supporting document:file|Declaration:check", "Submitted|Under review|Documents verified|Approved|Rejected|Enrolled", "Submit application"],
    ["student-register", "Student Register", "Student|USN|Program|Batch|Email:email|Enrollment date:date", "Active|Inactive"],
    ["admission-report", "Admission Report", "Program|Academic year|Applications:number|Enrolled:number", "", null, "applications"],
  ],
  Faculty: [
    ["faculty-records", "Faculty Records", "Faculty name|Employee ID|Department|Designation|Email:email|Joining date:date", "Active|Inactive"],
    ["faculty-leave", "Faculty Leave", "Faculty name|Leave type|From date:date|To date:date|Reason:long", "Requested|Approved|Rejected", "Request leave"],
    ["faculty-attendance", "Faculty Attendance", "Faculty name|Date:date|Check in:time|Check out:time", "Present|Absent|On leave"],
    ["workload", "Faculty Workload", "Faculty name|Subject|Section|Weekly hours:number"],
    ["payroll", "Payroll & Payslips", "Faculty name|Month:month|Basic pay:money|Allowances:money|Deductions:money", "Draft|Processed|Paid"],
    ["reviews", "Performance Evaluation", "Faculty name|Review date:date|Rating:score|Feedback:long", "Draft|Final"],
  ],
  Attendance: [
    ["attendance-sessions", "Attendance Sessions", "Subject|Section|Session date:date|Start time:time|End time:time|Student", "Scheduled|Present|Absent|Late|Excused", "Record attendance"],
    ["attendance-report", "Attendance Report", "", "", null, "attendance-sessions"],
    ["timetable-slots", "Timetable Slots", "Subject|Section|Faculty name|Day|Start time:time|End time:time|Room"],
  ],
  Fees: [
    ["fee-structures", "Fee Structures", "Program|Academic year|Tuition:money|Exam fee:money|Other fees:money", "Active|Inactive"],
    ["scholarships", "Scholarships & Concessions", "Student|Scheme|Amount:money|Reason:long", "Requested|Approved|Rejected"],
    ["invoices", "Invoices & Student Fee Status", "Student|Term|Tuition:money|Exam fee:money|Other fees:money|Scholarship:money|Concession:money|Due date:date", "Draft|Due|Paid", "Generate invoice"],
    ["payments", "Payments & Receipts", "Invoice|Student|Amount:money|Payment date:date|Method:Cash,Card,Bank transfer,UPI|Reference", "Recorded|Voided", "Record payment"],
    ["refunds", "Refunds", "Invoice|Payment reference|Amount:money|Reason:long", "Requested|Approved|Rejected|Refunded", "Request refund"],
    ["fee-report", "Fee Reports", "", "", null, "invoices"],
  ],
  Examinations: [
    ["exams", "Examinations", "Examination|Program|Semester:number|Academic year", "Draft|Scheduled|Completed"],
    ["exam-schedule", "Exam Schedule & Hall Tickets", "Examination|Subject|Date:date|Start time:time|End time:time|Room", "Scheduled|Completed"],
    ["marks", "Marks Entry", "Student|Examination|Subject|Marks obtained:number|Maximum marks:number", "Draft|Submitted|Published", "Enter marks"],
    ["results", "Results & Marksheets", "", "", null, "marks"],
    ["revaluation", "Revaluation Requests", "Student|Examination|Subject|Reason:long", "Requested|Under review|Completed|Rejected", "Request revaluation"],
  ],
  Placement: [
    ["companies", "Companies & Recruiters", "Company|Industry|Website:url|Contact person|Email:email|Phone:tel"],
    ["drives", "Campus Drives", "Company|Drive title|Drive date:date|Venue|Eligible programs", "Scheduled|Completed|Cancelled"],
    ["jobs", "Jobs & Internships", "Company|Job title|Location|Package (LPA):money|Vacancies:number|Eligible programs|Deadline:date|Description:long", "Open|Closed", "Post job"],
    ["placement-profiles", "Placement Profiles", "Student|Skills|Resume:file|LinkedIn:url?|GitHub:url?|Summary:long", "Registered|Withdrawn"],
    ["job-applications", "Placement Applications", "Student|Job title|Resume:file|Interview date:date?|Remarks:long?", "Applied|Shortlisted|Interview|Offered|Rejected", "Apply for job"],
    ["placement-report", "Placement Statistics", "", "", null, "job-applications"],
  ],
  Library: [
    ["book-catalogue", "Book Catalogue", "Book title|ISBN|Author|Category|Total copies:number", "Available|Unavailable"],
    ["book-issues", "Issues, Returns & Fines", "Book title|Borrower|Issue date:date|Due date:date|Fine:money", "Issued|Renewed|Returned|Fine paid", "Issue book"],
  ],
  Hostel: [
    ["hostels", "Hostels", "Hostel|Warden|Phone:tel|Address:long", "Active|Inactive"],
    ["blocks", "Blocks", "Hostel|Block|Description:long"],
    ["floors", "Floors", "Block|Floor number:number"],
    ["rooms", "Rooms", "Block|Floor number:number|Room|Capacity:number", "Available|Full|Maintenance"],
    ["beds", "Beds", "Room|Bed number", "Available|Allocated|Maintenance"],
    ["hostel-applications", "Hostel Applications", "Student|Hostel|Room preference|Reason:long", "Submitted|Approved|Rejected|Allocated", "Apply for hostel"],
    ["allocations", "Allocations & Resident Register", "Student|Hostel|Room|Bed number|Check-in date:date", "Allocated|Checked in|Checked out", "Allocate bed"],
    ["room-changes", "Room Change Requests", "Student|Current room|Requested room|Reason:long", "Requested|Approved|Rejected", "Request room change"],
    ["hostel-attendance", "Hostel Attendance & Verification", "Student|Hostel|Date:date|Time:time", "Present|Absent|Pending verification|Verified", "Mark hostel attendance"],
    ["hostel-attendance-report", "Hostel Attendance Report", "", "", null, "hostel-attendance"],
    ["hostel-leaves", "Hostel Leave", "Student|From date:date|To date:date|Destination|Reason:long", "Requested|Approved|Rejected|Returned", "Request hostel leave"],
    ["outpasses", "Outpasses & Gate Desk", "Student|Purpose|Departure:datetime-local|Expected return:datetime-local", "Requested|Approved|Rejected|Checked out|Checked in", "Request outpass"],
    ["visitors", "Visitors", "Student|Visitor name|Relationship|Visit time:datetime-local|Phone:tel", "Expected|Checked in|Checked out", "Register visitor"],
    ["mess", "Mess Menu", "Date:date|Meal:Breakfast,Lunch,Snacks,Dinner|Menu:long", "Planned|Served"],
    ["mess-attendance", "Mess Attendance", "Student|Date:date|Meal:Breakfast,Lunch,Snacks,Dinner", "Present|Absent"],
    ["complaints", "Hostel Complaints", "Student|Room|Category:Plumbing,Electrical,Housekeeping,Other|Details:long", "Open|Assigned|Resolved", "Submit complaint"],
    ["maintenance", "Maintenance", "Room|Issue|Assigned staff|Date:date|Notes:long", "Open|In progress|Complete"],
    ["hostel-staff", "Hostel Staff & Duties", "Name|Designation|Assigned hostel|Shift:Morning,Evening,Night|Phone:tel", "Active|Inactive"],
    ["hostel-staff-attendance", "Hostel Staff Attendance", "Name|Date:date|Shift:Morning,Evening,Night", "Present|Absent|On leave"],
    ["hostel-fee-structures", "Room Rates & Hostel Fee Structures", "Hostel|Room type|Room fee:money|Mess fee:money|Effective date:date", "Active|Inactive"],
    ["hostel-fees", "Hostel Billing & Receipts", "Student|Hostel|Month:month|Room fee:money|Mess fee:money|Due date:date", "Due|Paid|Waived", "Create hostel bill"],
    ["hostel-finance", "Hostel Finance Report", "", "", null, "hostel-fees"],
    ["hostel-discounts", "Hostel Discounts", "Student|Amount:money|Reason:long", "Requested|Approved|Rejected"],
    ["hostel-rules", "Hostel Rules", "Title|Rule:long", "Active|Archived"],
    ["hostel-notices", "Hostel Notices", "Title|Published date:date|Notice:long", "Draft|Published|Archived"],
    ["disciplinary", "Disciplinary Records", "Student|Incident date:date|Incident:long|Action taken:long", "Open|Resolved"],
    ["hostel-report", "Hostel Occupancy Report", "", "", null, "allocations"],
  ],
  Administration: [
    ["departments", "Departments", "Department name|Code|Head of department|Description:long"],
    ["programs", "Courses & Programs", "Program name|Code|Department|Level:UG,PG,PhD|Duration:number|Semesters:number|Seats:number|Eligibility:long", "Active|Inactive"],
    ["batches", "Batches & Academic Years", "Program|Academic year|Start year:number|Section|Current semester:number"],
    ["subjects", "Subjects & Allocation", "Subject|Subject code|Program|Semester:number|Faculty name|Credits:number"],
    ["roles", "Users & Roles", "Name|Email:email|Role:Administrator,Faculty,Student,Parent,Recruiter,Librarian,Warden,Accounts", "Active|Inactive"],
    ["notifications", "ERP Notifications", "Title|Audience:Students,Parents,Faculty,Staff,All|Date:date|Message:long", "Draft|Published|Archived"],
    ["audit", "Demo Activity Log", "Action|Page|Time", "", null, "activity"],
  ],
  "Website Content": [
    ["events", "Events", "Title|Date:date|Venue|Details:long", "Draft|Published|Archived"],
    ["news", "Notices & News", "Title|Date:date|Category|Details:long", "Draft|Published|Archived"],
    ["faqs", "FAQs", "Question|Answer:long", "Draft|Published|Archived"],
    ["enquiries", "Website Enquiries", "Name|Email:email|Subject|Message:long", "New|In progress|Closed"],
  ],
};

export const modules = Object.entries(catalog).map(([group, definitions]) => ({
  group,
  pages: definitions.map(([id, title, fields, states = "", addLabel, source]) => ({
    id, title, source: source ?? id, addLabel: addLabel ?? "Add record",
    states: states ? states.split("|") : [],
    fields: fields ? fields.split("|").map((field) => {
      const [label, type = "text"] = field.replace(/\?$/, "").split(":");
      return { label, type, required: !field.endsWith("?") };
    }) : [],
  })),
}));

const residents = ["allocations", "hostel-attendance", "hostel-leaves", "outpasses", "visitors", "mess", "mess-attendance", "complaints", "hostel-fees", "hostel-rules", "hostel-notices"];
export const access = {
  admin: { root: "/erp-admin", title: "ERP Administration", read: "all", write: "all" },
  recruiter: { root: "/erp-recruiter", title: "Recruiter Workspace", read: ["drives", "jobs", "job-applications", "placement-report"], write: ["jobs", "job-applications"] },
  student: { root: "/student-portal/erp", title: "ERP Services", read: ["applications", "invoices", "payments", "exam-schedule", "results", "revaluation", "jobs", "placement-profiles", "job-applications", "book-catalogue", "book-issues", "hostel-applications", "room-changes", ...residents], create: ["applications", "revaluation", "placement-profiles", "job-applications", "hostel-applications", "room-changes", "hostel-leaves", "outpasses", "visitors", "complaints"] },
  parent: { root: "/parent-portal/erp", title: "ERP Services", read: ["exam-schedule", "invoices", "payments", "results", ...residents.filter((id) => id !== "complaints")] },
  faculty: { root: "/faculty-portal/erp", title: "ERP Services", read: ["faculty-leave", "faculty-attendance", "workload", "payroll", "attendance-sessions", "attendance-report", "exam-schedule", "marks"], create: ["faculty-leave"], write: ["attendance-sessions", "marks"] },
};
