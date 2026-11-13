/** Parse the homepage search without changing the existing booking workflow. */
export function parseHomeSearch(query: string, today: string) {
  const p = new URLSearchParams(query);
  if (p.get('mode') !== 'recommended') return null;
  const origin = p.get('origin') ?? '';
  const destination = p.get('destination') ?? '';
  const scope = p.get('scope');
  const departure = p.get('departure') ?? '';
  const returnDate = p.get('returnDate') ?? '';
  const validDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10) === d;
  const adults = Number(p.get('adults'));
  const children = Number(p.get('children'));
  const infants = Number(p.get('infants'));
  if (!/^[A-Z]{3}$/.test(origin) || !['JED','MED'].includes(destination) || (scope !== 'makkah' && scope !== 'both') || (scope === 'makkah' && destination !== 'JED') || !validDate(departure) || !validDate(returnDate) || departure < today || returnDate <= departure || ![adults,children,infants].every(Number.isInteger) || adults<1 || children<0 || infants<0 || infants>adults || adults+children+infants>9) return null;
  const rawCabin=p.get('cabin')??'economy';
  const cabin=['economy','premium_economy','business','first'].includes(rawCabin)?rawCabin:'economy';
  const rawFlex=Number(p.get('flex')??0);
  const flex=Number.isInteger(rawFlex)&&rawFlex>=0&&rawFlex<=4?rawFlex:0;
  return {origin,destination,scope:scope as "makkah" | "both",departure,returnDate,adults,children,infants,cabin,flex};
}
