import { SiteShell } from "@/components/design/SiteShell";
import { Symbol } from "@/components/design/Symbol";

export default function CarePage() {
  return (
    <SiteShell>
      <section className="care-hero section-pad">
        <div className="care-orb"><div className="care-orb-inner"><Symbol name="heart" size={32} /></div></div>
        <div className="eyebrow centered"><span className="dot" /> iumrah Care</div>
        <h1>Human support,<br /><span>without the noise.</span></h1>
        <p>One conversation for the entire journey. Calm, contextual, and always connected to your trip.</p>
      </section>
      <section className="care-demo section-pad">
        <div className="chat-window">
          <div className="chat-header"><div className="avatar-mark">i</div><div><strong>iumrah Care</strong><span>Usually replies in a few minutes</span></div><span className="online-dot" /></div>
          <div className="chat-body">
            <div className="day-label">Today</div>
            <div className="bubble incoming">Assalamu alaikum. Your Madinah transfer is confirmed. The driver will meet you after baggage claim.</div>
            <div className="bubble outgoing">Perfect. Will I see the driver details here?</div>
            <div className="bubble incoming">Yes. Name, car and meeting point will appear automatically before landing.</div>
          </div>
          <div className="chat-composer"><span>Message iumrah Care</span><button><Symbol name="message" /></button></div>
        </div>
        <div className="care-points">
          <article><span className="tiny-icon tone-blue"><Symbol name="message" /></span><strong>One thread</strong><p>No scattered WhatsApp chats or forgotten context.</p></article>
          <article><span className="tiny-icon tone-purple"><Symbol name="heart" /></span><strong>Context first</strong><p>Support already knows your itinerary and booking.</p></article>
          <article><span className="tiny-icon tone-mint"><Symbol name="location" /></span><strong>Right when needed</strong><p>Important details surface around the moment they matter.</p></article>
        </div>
      </section>
    </SiteShell>
  );
}
