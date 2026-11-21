/**
 * iOS V7 hotel-catalog stability contract.
 * Source of truth: NuiteeCatalogModel, NuiteeHotelsCatalogView.swift.
 * Supplier order and IDs are not influenced by asynchronous rate hydration.
 */
export type CatalogHotel = {
  id: string;
  name: string;
  stars?: number;
  rating?: number;
  reviewCount?: number;
  minimumRate?: { price: number; currency: string; hotelId?: string };
  rateStatus?: string;
};

export function uniqueHotels<T extends CatalogHotel>(rows: readonly T[]): T[] {
  const seen = new Set<string>();
  return rows.filter(row => {
    if (!row.id.trim() || seen.has(row.id)) return false;
    seen.add(row.id);
    return true;
  });
}

/** Preserve the scrolled order and scope-matched prices on a same-search refresh. */
export function reconcileCatalog<T extends CatalogHotel>(
  prior: readonly T[],
  incoming: readonly T[],
  sameSearch: boolean,
): T[] {
  const clean = uniqueHotels(incoming);
  if (!sameSearch) {
    return clean.map(h => ({ ...h, minimumRate: undefined, rateStatus: 'not_requested' }));
  }
  const oldByID = new Map(prior.map(h => [h.id, h]));
  const oldOrder = new Map(prior.map((h, index) => [h.id, index]));
  return clean
    .map((h, index) => ({ h, index }))
    .sort((a, b) => (oldOrder.get(a.h.id) ?? Infinity) - (oldOrder.get(b.h.id) ?? Infinity) || a.index - b.index)
    .map(({ h }) => {
      const old = oldByID.get(h.id);
      return { ...h, minimumRate: old?.minimumRate, rateStatus: old?.rateStatus ?? 'not_requested' };
    });
}

function validRate(row: CatalogHotel): boolean {
  const rate = row.minimumRate;
  return !!rate && Number.isFinite(rate.price) && rate.price > 0 && rate.currency?.toUpperCase() === 'USD'
    && (!rate.hotelId || rate.hotelId === row.id);
}

/** Rates only update price fields; they must never reorder or overwrite hotel metadata. */
export function mergeHotelRates<T extends CatalogHotel>(
  catalog: readonly T[],
  pricedRows: readonly T[],
  options: { pricesStale?: boolean; rateError?: string } = {},
): T[] {
  const byID = new Map(uniqueHotels(pricedRows).map(row => [row.id, row]));
  return catalog.map(hotel => {
    const price = byID.get(hotel.id);
    if (price && validRate(price)) {
      return { ...hotel, minimumRate: price.minimumRate, rateStatus: options.pricesStale ? 'cached' : 'available' };
    }
    // Explicit no-availability is distinct from an incomplete or failed supplier response.
    if (price?.rateStatus === 'no_availability') {
      return { ...hotel, minimumRate: undefined, rateStatus: 'no_availability' };
    }
    if (hotel.minimumRate) return hotel;
    return { ...hotel, minimumRate: undefined, rateStatus: options.rateError || !price ? 'provider_error' : 'no_availability' };
  });
}

export function markRatesFailed<T extends CatalogHotel>(catalog: readonly T[]): T[] {
  return catalog.map(h => h.minimumRate ? h : { ...h, rateStatus: 'provider_error' });
}

/** Stars/unrated grouping matches iOS. Never sort by dynamically fetched price. */
export function visibleHotelRows<T extends CatalogHotel>(rows: readonly T[], stars: number, query: string): T[] {
  const term = query.trim().toLocaleLowerCase();
  const accepted = rows.filter(h => (!term || h.name.toLocaleLowerCase().includes(term))
    && (!stars || Math.round(h.stars ?? 0) === stars || Math.round(h.stars ?? 0) === 0));
  return !stars ? accepted : [
    ...accepted.filter(h => Math.round(h.stars ?? 0) === stars),
    ...accepted.filter(h => Math.round(h.stars ?? 0) === 0),
  ];
}

export function publicReviewScore(hotel: CatalogHotel): number | null {
  return Number.isFinite(hotel.rating) && (hotel.reviewCount ?? 0) > 0 && (hotel.rating ?? 0) > 0
    ? hotel.rating! : null;
}

/** Apply a Nuitee price page to ONLY its requested IDs; preserve all other rows. */
export function mergeRateDelta<T extends CatalogHotel>(
  catalog: readonly T[], delta: readonly {id:string;minimumRate?:{price:number;currency:string;hotelId?:string};rateStatus?:string}[],
  stale = false,
): T[] {
  const byID = new Map(delta.map(row => [row.id,row]));
  return catalog.map(hotel => {
    const row=byID.get(hotel.id);
    if (!row) return hotel;
    if (row.minimumRate && validRate({...hotel, minimumRate:row.minimumRate})) {
      return {...hotel,minimumRate:row.minimumRate,rateStatus:stale?'cached':'available'};
    }
    if (row.rateStatus === 'loading')return {...hotel,rateStatus:'loading'};
    if (hotel.minimumRate && row.rateStatus!=='no_availability')return hotel;
    return {...hotel,minimumRate:undefined,rateStatus:row.rateStatus==='no_availability'?'no_availability':'provider_error'};
  });
}
