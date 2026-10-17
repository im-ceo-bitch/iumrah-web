/** Never expose an internal supplier room identifier as customer-facing copy. */
export function customerRoomName(name: string | null | undefined, id: string | null | undefined, locale: string, beds?: string | null, capacity?: number | null) {
  const isTech = (value: string) => /(?:^IUM[-_]|EXPEDIA|HOTEL[-_]\d|:[A-Z][A-Z0-9_]+$|^[a-f0-9-]{16,}$)/i.test(value);
  const category = !name || isTech(name) ? (id?.match(/:(SINGLE|DOUBLE|TWIN|TRIPLE|QUAD|SUITE|FAMILY|KING|QUEEN)$/i)?.[1] ?? "ROOM") : name;
  const dict: Record<string, [string, string, string, string]> = {
    ROOM: ["Номер", "Room", "Xona", "Хона"], SINGLE: ["Одноместный номер", "Single room", "Bir kishilik xona", "Бир кишилик хона"],
    DOUBLE: ["Двухместный номер", "Double room", "Ikki kishilik xona", "Икки кишилик хона"],
    TWIN: ["Номер с двумя кроватями", "Twin room", "Ikki yotoqli xona", "Икки ётоқли хона"],
    TRIPLE: ["Трёхместный номер", "Triple room", "Uch kishilik xona", "Уч кишилик хона"],
    QUAD: ["Четырёхместный номер", "Quadruple room", "To‘rt kishilik xona", "Тўрт кишилик хона"],
    SUITE: ["Люкс", "Suite", "Lyuks", "Люкс"], FAMILY: ["Семейный номер", "Family room", "Oilaviy xona", "Оилавий хона"],
    KING: ["Номер с большой кроватью", "King bed room", "Katta yotoqli xona", "Катта ётоқли хона"],
    QUEEN: ["Номер с двуспальной кроватью", "Queen bed room", "Ikki kishilik yotoqli xona", "Икки кишилик ётоқли хона"],
  };
  const lang = locale.includes("Cyrl") ? 3 : locale.startsWith("uz") ? 2 : locale.startsWith("ru") ? 0 : 1;
  const key = category.toUpperCase();
  const label = dict[key]?.[lang] ?? category;
  const details = [beds && !isTech(beds) ? beds : null, capacity && capacity > 0 ? ([`до ${capacity} гостей`, `up to ${capacity} guests`, `${capacity} kishigacha`, `${capacity} кишигача`][lang]) : null].filter(Boolean);
  return [label, ...details].join(" · ");
}
