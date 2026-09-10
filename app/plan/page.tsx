import { SiteShell } from "@/components/design/SiteShell";
import { Symbol } from "@/components/design/Symbol";

const cards = [
  { icon: "calendar", title: "When are you going?", text: "12 Oct — 19 Oct", tone: "blue" },
  { icon: "person", title: "Who is travelling?", text: "2 adults", tone: "purple" },
  { icon: "bed", title: "Choose your comfort", text: "Comfort", tone: "peach" },
  { icon: "location", title: "Where from?", text: "Tashkent", tone: "mint" },
] as const;

export default function PlanPage() {
  return (
    <SiteShell>
      <section className="page-intro section-pad compact-intro">
        <div className="eyebrow"><span className="dot" /> A quieter way to begin</div>
        <h1>Build your journey<br /><span>without the form.</span></h1>
        <p>Four clear choices. Nothing more until you need it.</p>
      </section>
      <section className="planner section-pad">
        <div className="planner-shell">
          <div className="planner-header"><span>Plan your Umrah</span><span className="step-pill">01 / 04</span></div>
          <div className="planner-grid">
            {cards.map((card) => (
              <article className="choice-card" key={card.title}>
                <div className={`choice-icon tone-${card.tone}`}><Symbol name={card.icon} size={22} /></div>
                <div><small>{card.title}</small><strong>{card.text}</strong></div>
                <Symbol name="chevron" className="choice-chevron" />
              </article>
            ))}
          </div>
          <button className="wide-button">Continue <Symbol name="chevron" /></button>
        </div>
        <div className="planner-note"><Symbol name="sparkles" /><p>Every choice feels like one native iOS sheet — focused, reversible, and calm.</p></div>
      </section>
    </SiteShell>
  );
}
