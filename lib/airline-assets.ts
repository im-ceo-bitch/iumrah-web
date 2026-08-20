const AIRLINE_CODES: Array<[RegExp, string]> = [
  [/\buzbekistan airways\b/i, "HY"],
  [/\bturkish airlines\b/i, "TK"],
  [/\bajet\b/i, "VF"],
  [/\bpegasus(?: airlines)?\b/i, "PC"],
  [/\bsaudia\b|\bsaudi arabian airlines\b/i, "SV"],
  [/\bflynas\b/i, "XY"],
  [/\bqatar airways\b/i, "QR"],
  [/\bemirates\b/i, "EK"],
  [/\bflydubai\b/i, "FZ"],
  [/\betihad airways\b|\betihad\b/i, "EY"],
  [/\bair arabia\b/i, "G9"],
  [/\bjazeera airways\b/i, "J9"],
  [/\bkuwait airways\b/i, "KU"],
  [/\boman air\b/i, "WY"],
  [/\bsalamair\b/i, "OV"],
  [/\bgulf air\b/i, "GF"],
  [/\bair astana\b/i, "KC"],
  [/\bazal\b|\bazerbaijan airlines\b/i, "J2"],
  [/\baeroflot\b/i, "SU"],
  [/\bs7 airlines\b|\bsiberia airlines\b/i, "S7"],
  [/\bpobeda\b/i, "DP"],
  [/\bural airlines\b/i, "U6"],
  [/\bred wings\b/i, "WZ"],
  [/\bwizz air abu dhabi\b/i, "5W"],
  [/\bwizz air\b/i, "W6"],
  [/\bindigo\b/i, "6E"],
  [/\bair india express\b/i, "IX"],
  [/\bair india\b/i, "AI"],
  [/\bpakistan international airlines\b|\bpia\b/i, "PK"],
  [/\bbiman bangladesh airlines\b|\bbiman\b/i, "BG"],
  [/\bgaruda indonesia\b/i, "GA"],
  [/\blion air\b/i, "JT"],
  [/\bbatik air\b/i, "ID"],
  [/\bairasia\b/i, "AK"],
  [/\bmalaysia airlines\b/i, "MH"],
  [/\bsingapore airlines\b/i, "SQ"],
  [/\bscoot\b/i, "TR"],
  [/\bkorean air\b/i, "KE"],
  [/\basiana airlines\b|\basiana\b/i, "OZ"],
  [/\blufthansa\b/i, "LH"],
  [/\blot polish airlines\b|\blot\b/i, "LO"],
  [/\bair france\b/i, "AF"],
  [/\bklm\b/i, "KL"],
  [/\bbritish airways\b/i, "BA"],
];

export function airlineIataCode(name: string): string | null {
  const normalized = name.trim();
  if (!normalized) return null;
  for (const [pattern, code] of AIRLINE_CODES) {
    if (pattern.test(normalized)) return code;
  }
  return null;
}

export function airlineLogoUrl(name: string): string | null {
  const code = airlineIataCode(name);
  return code ? `https://pics.avs.io/200/80/${encodeURIComponent(code)}.png` : null;
}
