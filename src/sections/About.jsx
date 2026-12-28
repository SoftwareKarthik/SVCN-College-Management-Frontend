import { ABOUT } from "../data/content";
import Reveal from "../components/common/Reveal";
import Icon from "../components/common/Icon";
import "./About.css";

export default function About() {
  const { intro, details, vision, mission } = ABOUT;
  return (
    <section id="about" className="section-padding ab">
      <div className="container">
        <div className="ab-grid">
          <Reveal className="ab-copy">
            <span>Campus</span>
            <h2>A campus built for your ambitions</h2>
            <p>{intro}</p>
            <p>{details}</p>
            <p>SVCN is a UGC autonomous institution, approved by AICTE, New Delhi and permanently affiliated to JNTUA, Anantapur. It holds NAAC A grade, NBA accreditation and ISO 9001:2015 certification.</p>
          </Reveal>
          <Reveal className="ab-media" delay={120}>
            <img src="/img/svcn-college-building.jpg" alt="Sree Venkateswara College of Engineering main building" width="1000" height="600" />
          </Reveal>
        </div>

        <div className="vm-grid">
          <Reveal className="vm-card">
            <span className="vm-ico tone-indigo"><Icon name="trophy" /></span>
            <h3>Our vision</h3>
            <p>{vision}</p>
          </Reveal>
          <Reveal className="vm-card" delay={100}>
            <span className="vm-ico tone-coral"><Icon name="cap" /></span>
            <h3>Our mission</h3>
            <ul className="tick-list small">
              {mission.map((m) => <li key={m}><Icon name="check" />{m}</li>)}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}