/** Native iOS estimate and spectral lattice, ported without changing the equations. */
export const ESTIMATE_SECONDS = 1800;
export function availabilityRemaining(start: string | undefined, created: string, deadline: string | undefined, now: number): number | null {
  const anchor = [start, created].map(v => v ? Date.parse(v) : NaN).find(Number.isFinite);
  if (anchor === undefined) return null;
  const server = deadline ? Date.parse(deadline) : NaN;
  const end = Math.min(anchor + ESTIMATE_SECONDS * 1000, Number.isFinite(server) ? server : Infinity);
  return Math.ceil(Math.max(0, Math.min(ESTIMATE_SECONDS, (end - now) / 1000)));
}
export function isCheckingAvailability(status?: string) { return !status || ["new", "availability_check"].includes(status.toLowerCase()); }
export function maskBookingContact(channel: "sms" | "email", contact: string) {
  if (channel === "sms") return contact.length > 5 ? `${contact.slice(0, 4)} ••• ${contact.slice(-4)}` : "";
  const at = contact.lastIndexOf("@");
  return at > 0 ? `${contact.slice(0, 1)}•••${contact.slice(at)}` : "";
}
export const DOME_POINTS = Array.from({length: 18}, (_, ring) => {
  const theta = .085 + (Math.PI / 2 - .115 - .085) * ring / 17;
  const sin = Math.sin(theta), cos = Math.cos(theta), count = Math.max(6, Math.round(48 * sin));
  return Array.from({length: count}, (_, index) => {
    const phi = Math.PI * (index + .5 + (ring % 2 === 0 ? 0 : .25)) / count;
    const depth = sin * Math.sin(phi);
    return {x: sin * Math.cos(phi) * (.94 + .06 * depth), y: -cos, depth};
  });
}).flat().sort((a,b) => a.depth - b.depth);
const mod = (n: number, d: number) => ((n % d) + d) % d;
// SwiftUI Color(hue:saturation:brightness:) uses HSV, not CSS HSL.
function rgb(hue: number) {
  const h = hue * 6, c = .78, x = c * (1 - Math.abs(h % 2 - 1)), m = 1 - c;
  const a = h < 1 ? [c,x,0] : h < 2 ? [x,c,0] : h < 3 ? [0,c,x] : h < 4 ? [0,x,c] : h < 5 ? [x,0,c] : [c,0,x];
  return `rgb(${a.map(n => Math.round((n+m)*255)).join(",")})`;
}
export function drawBookingDome(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
  ctx.clearRect(0,0,w,h);
  const progress = mod(time,4.6)/4.6, radius = Math.min(w*.49,h*.79), unit = w*.00615;
  const circle = (x:number,y:number,r:number,color:string,alpha:number) => {ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
  const breathe=.5+.5*Math.sin(2*Math.PI*(2*progress+.08));
  for (const p of DOME_POINTS) {
    const d=p.depth, nx=p.x, ny=p.y+1;
    const x=w*.5+p.x*radius*(.88+.18*d), y=h*1.005+p.y*radius*(.90+.18*d), r=unit*(.66+.68*d);
    const hue=mod(.585+progress+.235*nx+.055*ny+.045*d,1);
    const travel=.5+.5*Math.sin(2*Math.PI*(progress+.30*nx-.10*ny+.07*d));
    const intensity=Math.min(1,Math.max(.06,.10+.90*(.28+.72*travel)*(.20+.80*breathe)));
    const color=rgb(hue);
    circle(x,y,r,"white",.17+.16*d); circle(x,y,r*1.62,color,.10*intensity); circle(x,y,r,color,.92*intensity);
    circle(x,y,r*.43,"rgb(5,5,6)",.92); circle(x-r*.27,y-r*.28,Math.max(.28,r*.17),"white",.26*intensity);
  }
  ctx.globalAlpha=1;
}
const SOUND = "/iumrah/audio/iumrah-booking-created.wav";
let audio: AudioContext | undefined;
let buffer: Promise<AudioBuffer | null> | undefined;
/** Must be called synchronously inside the actual submit gesture, before fetch. */
export function prepareBookingCreatedSound() {
  try {
    const Audio = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Audio) return;
    audio ??= new Audio();
    void audio.resume().catch(() => {});
    if (!buffer) buffer = fetch(SOUND).then(r => { if (!r.ok) throw Error("audio"); return r.arrayBuffer(); }).then(b => audio!.decodeAudioData(b)).catch(() => { buffer=undefined; return null; });
  } catch { /* Device/browser may not expose Web Audio. */ }
}
export async function playBookingCreatedSound(): Promise<boolean> {
  try {
    if (!audio || audio.state !== "running" || !buffer) return false;
    const decoded=await buffer;
    if (!decoded || audio.state !== "running") return false;
    const source=audio.createBufferSource(); source.buffer=decoded; source.connect(audio.destination); source.start(); return true;
  } catch { return false; }
}
export async function replayBookingCreatedSound() { try { const sound=new Audio(SOUND); await sound.play(); return true; } catch { return false; } }
