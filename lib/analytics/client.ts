// Consent-gated, first-party installation ID; no URL, input, GPS or account data.
const endpoint = "https://iumrah-backend.helloiumrah.workers.dev/api/catalog/hotels/intelligence/events";
export const consentKey = "iumrah.analytics.consent.v2";
const idKey = "iumrah.analytics.visitor";
const sessionKey = "iumrah.analytics.session.v2";
const timeout = 30 * 60 * 1000;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const allowed = new Set(["home","flights","hotels","generator","manual","smart","booking","account","care","support","journey","plan","products","status"]);
export function screenForPath(path: string): string {
  const segments = path.split("/").filter(Boolean);
  if (!segments.length) return "home";
  return allowed.has(segments[0]) ? segments[0] : "";
}
export function getConsent(): string { try { return localStorage.getItem(consentKey) || ""; } catch { return ""; } }
export function setConsent(value: "yes" | "no") {
  try {
    localStorage.setItem(consentKey, value);
    if (value === "no") { localStorage.removeItem(idKey); sessionStorage.removeItem(sessionKey); }
  } catch { /* no persistent storage, no tracking */ }
}
type Event = {id: string; name: string; screen: string; occurredAt: string; durationMs?: number};
type Batch = {sessionId: string; events: Event[]};
export function createAnalytics() {
  if (getConsent() !== "yes") return null;
  let visitorId: string;
  let first = false;
  try {
    const previous = localStorage.getItem(idKey) || "";
    first = !uuid.test(previous); visitorId = first ? crypto.randomUUID() : previous;
    localStorage.setItem(idKey, visitorId);
  } catch { return null; }
  let active = true, busy = false, current = "", started = 0;
  let queue: Batch[] = [];
  let session = "", last = 0;
  try { const saved = JSON.parse(sessionStorage.getItem(sessionKey) || "null"); if (uuid.test(saved?.id || "") && Number.isFinite(saved?.last)) {session = saved.id; last = saved.last;} } catch { /* new session */ }
  const push = (name: string, screen: string, stamp: number, durationMs?: number) => {
    const event: Event = {id:crypto.randomUUID(),name,screen,occurredAt:new Date(stamp).toISOString()};
    if (durationMs !== undefined) event.durationMs = durationMs;
    let batch = queue[queue.length-1];
    if (!batch || batch.sessionId !== session || batch.events.length >= 30) { batch={sessionId:session,events:[]};queue.push(batch); }
    batch.events.push(event); if(queue.length>10) queue.shift();
  };
  const ensureSession = () => {
    const now=Date.now();
    if (!session || now-last>=timeout || now<last) { session=crypto.randomUUID(); push("app_open",current,now); }
    last=now; try {sessionStorage.setItem(sessionKey,JSON.stringify({id:session,last}));} catch { /* no persistence */ }
  };
  const emit = (name: string, screen: string, durationMs?: number) => {
    if (!active || getConsent() !== "yes") return;
    ensureSession(); push(name,screen,Date.now(),durationMs);
  };
  async function flush() {
    if (!active || busy || !queue.length || getConsent() !== "yes") return;
    busy=true;
    try {
      const batch=queue.shift()!;
      try {
        const response=await fetch(endpoint,{method:"POST",headers:{"content-type":"application/json"},credentials:"omit",cache:"no-store",keepalive:true,body:JSON.stringify({visitorId,sessionId:batch.sessionId,platform:"web",appVersion:"web-2",events:batch.events})});
        if (!response.ok && (response.status>=500 || response.status===429)) throw Error("retry");
      } catch {if(active) queue.unshift(batch);}
    } finally {busy=false;}
  }
  function leave() {
    if (!current || !started) return;
    const duration=Math.max(0,Math.min(3600000,Date.now()-started));
    // Do not associate a long-idle exit with a newly created session.
    if (Date.now()-last<timeout) emit("screen_exit",current,duration);
    started=0;
  }
  function screen(next: string) {
    if (!active || getConsent() !== "yes" || next===current && started) return;
    leave();current=next;
    if (!next || document.visibilityState==="hidden") return;
    if(first){emit("app_first_open",next);first=false;}
    emit("screen_view",next);started=Date.now();void flush();
  }
  function visibility() {
    if(document.visibilityState==="hidden") {leave(); if(current && Date.now()-last<timeout) emit("app_background",current);void flush();}
    else if(current) screen(current);
  }
  const timer=window.setInterval(()=>{void flush();},10000);
  document.addEventListener("visibilitychange",visibility);
  return {screen,stop(){active=false;queue=[];window.clearInterval(timer);document.removeEventListener("visibilitychange",visibility);}};
}
