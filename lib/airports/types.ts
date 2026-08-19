export type AirportSize = "large" | "medium" | "small";

export type Airport = {
  iata: string;
  icao: string | null;
  name: string;
  city: string;
  country: string;
  countryCode: string;
  region: string;
  lat: number;
  lon: number;
  type: AirportSize;
  score: number;
  aliases: string[];
};

export type AirportDatabase = {
  meta: {
    source: string;
    sourceUrl: string;
    generatedAt: string;
    filter: string;
    recordCount: number;
  };
  airports: Airport[];
};

export type AirportSelection = Airport;
