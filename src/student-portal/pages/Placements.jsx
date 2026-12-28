import { useEvents } from "../../components/common/useEvents";

export default function Placements() {
  const drives = useEvents("Placement");
  return (
    <div className="sp-page">
      <div className="sp-page-header"><div><h1>Placements &amp; Internships</h1><p>Training &amp; Placement Cell announcements.</p></div></div>
      {drives.length === 0 && <div className="sp-card"><p>No placement updates yet.</p></div>}
      <div className="sp-cards-grid">
        {drives.map((p) => (
          <div key={p.id} className="sp-card"><h3>{p.title}</h3><p>{p.details}</p><p className="sp-meta-line">Date: <strong>{p.date}</strong></p></div>
        ))}
      </div>
    </div>
  );
}
