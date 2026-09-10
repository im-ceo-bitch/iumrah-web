import { SiteShell } from "@/components/design/SiteShell";
import { Symbol } from "@/components/design/Symbol";

const itinerary = [
  { time: "08:20", icon: "airplane", title: "Flight to Madinah", meta: "HY 341 · Tashkent International", tone: "blue" },
  { time: "13:05", icon: "car", title: "Private airport pickup", meta: "Meet & greet · GMC Yukon", tone: "peach" },
  { time: "14:10", icon: "bed", title: "Check in", meta: "Madinah · 3 nights", tone: "purple" },
  { time: "18:30", icon: "map", title: "Evening in Madinah", meta: "Your time · no rush", tone: "mint" },
] as const;

export default function JourneyPage() {
  return (
    <SiteShell>
      <section className="page-intro section-pad compact-intro journey-intro">
        <div className="eyebrow"><span className="dot" /> Everything in one timeline</div>
        <h1>Your journey,<br /><span>already organized.</span></h1>
      </section>
      <section className="journey-layout section-pad">
        <div className="journey-summary">
          <div className="summary-top"><span className="summary-city">Madinah</span><span className="summary-arrow">→</span><span className="summary-city muted">Makkah</span></div>
          <div className="summary-date">12–19 October</div>
          <div className="summary-weather"><span>27°</span><small>Clear evening</small></div>
        </div>
        <div className="timeline-card">
          <div className="timeline-title"><div><small>Monday · 12 October</small><h2>Arrival day</h2></div><button className="glass-icon"><Symbol name="plus" /></button></div>
          <div className="timeline-list">
            {itinerary.map((item, index) => (
              <div className="timeline-row" key={item.title}>
                <time>{item.time}</time>
                <div className="rail"><span className={`rail-icon tone-${item.tone}`}><Symbol name={item.icon} /></span>{index !== itinerary.length - 1 && <i />}</div>
                <div className="timeline-copy"><strong>{item.title}</strong><span>{item.meta}</span></div>
                <Symbol name="chevron" className="timeline-chevron" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
