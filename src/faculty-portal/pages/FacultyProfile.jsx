import ChangePassword from "../../components/common/ChangePassword";
import { useFacultyPortal } from "../context/FacultyPortalContext";

export default function FacultyProfile() {
  const { faculty } = useFacultyPortal();
  return (
    <div className="fp-page">
      <div className="fp-page-head"><div><h1>Profile &amp; Settings</h1><p>Faculty academic profile and SVCN credentials.</p></div></div>
      <section className="fp-card">
        <h3>Faculty Details</h3>
        <table className="fp-table fp-detail-table">
          <tbody>
            <tr><th scope="row">Name</th><td>{faculty.name}</td></tr>
            <tr><th scope="row">Employee ID</th><td>{faculty.employeeId}</td></tr>
            <tr><th scope="row">Designation</th><td>{faculty.designation}</td></tr>
            <tr><th scope="row">Department</th><td>{faculty.department}</td></tr>
            <tr><th scope="row">Email</th><td>{faculty.email}</td></tr>
            <tr><th scope="row">Qualification</th><td>{faculty.qualification}</td></tr>
            <tr><th scope="row">Experience</th><td>{faculty.experience}</td></tr>
            <tr><th scope="row">Class Teacher</th><td>{faculty.assignedSection.semester} · {faculty.assignedSection.section}</td></tr>
          </tbody>
        </table>
        <ChangePassword role="faculty" />
      </section>
    </div>
  );
}
