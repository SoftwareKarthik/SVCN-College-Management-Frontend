import { useState } from "react";
import FacultyPhoto from "../components/common/FacultyPhoto";
import { useLocation, useParams } from "react-router-dom";
import PageHero from "../components/common/PageHero";
import { DEPARTMENT_BY_SLUG } from "../data/departments";

const List = ({ items }) => <ul className="dept-chips">{items.map((item) => <li key={item}>{item}</li>)}</ul>;

function Department({ d }) {
  const { hash } = useLocation();
  const tabs = [
    ["About", true],
    ["Vision & Mission", d.vision || d.mission],
    ["Faculty", d.people],
    ["What you study", d.focus],
    ["Laboratories", d.labs],
    ["Industry MoUs", d.mous],
    ["Careers", d.careers],
  ].filter(([, show]) => show).map(([name]) => name);
  const [tab, setTab] = useState(hash === "#people" && d.people ? "Faculty" : "About");

  return (
    <div className="dept-layout">
      <aside className="dept-side">
        <div className="dept-tabs" role="tablist" aria-label="Department sections">
          {tabs.map((name) => <button key={name} type="button" role="tab" aria-selected={tab === name} onClick={() => setTab(name)}>{name}</button>)}
        </div>
      </aside>
      <section className="dept-panel" role="tabpanel">
        <h2>{tab}</h2>
        {tab === "About" && <>
          {d.about.map((text) => <p key={text}>{text}</p>)}
          {d.facts && <dl className="dept-facts">{d.facts.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
          {d.isGeneral && <p className="dept-note">General programme overview. Please confirm details with the SVCN admissions office.</p>}
        </>}
        {tab === "Vision & Mission" && <>
          {d.vision && <><h3>Vision</h3><p>{d.vision}</p></>}
          {d.mission && <><h3>Mission</h3><ul className="dept-bullets">{d.mission.map((m) => <li key={m}>{m}</li>)}</ul></>}
        </>}
        {tab === "Faculty" && <div className="dept-grid">{d.people.map(([name, role]) => <article className="faculty-card" key={name}><FacultyPhoto name={name} /><h3>{name}</h3><p>{role}</p></article>)}</div>}
        {tab === "What you study" && <List items={d.focus} />}
        {tab === "Laboratories" && <div className="dept-grid">{d.labs.map(([name, detail]) => <article key={name}><h3>{name}</h3><p>{detail}</p></article>)}</div>}
        {tab === "Industry MoUs" && <List items={d.mous} />}
        {tab === "Careers" && <List items={d.careers} />}
      </section>
    </div>
  );
}

export default function DepartmentPage() {
  const { slug } = useParams();
  const department = DEPARTMENT_BY_SLUG[slug];

  return (
    <main className="department-page">
      <PageHero title={department ? department.title : "Department not found"} subtitle="Sree Venkateswara College of Engineering, Nellore" />
      {department && <Department key={slug} d={department} />}
    </main>
  );
}
