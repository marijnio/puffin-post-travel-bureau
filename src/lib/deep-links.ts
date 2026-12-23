import type { FamilyDossier } from "@/lib/schemas";

export interface DeepLinkSet {
  airbnbUrl: string;
  bookingUrl: string;
  landalSearchUrl: string;
}

/**
 * Deterministic pre-filtered accommodation search URLs built directly from the
 * Family Dossier guest counts and target region. Never scrapes live sites.
 */
export function buildStayDeepLinks(
  locationQuery: string,
  dossier: Pick<FamilyDossier, "travelers" | "targetWindow">
): DeepLinkSet {
  const adults = Math.max(
    1,
    dossier.travelers.filter((t) => t.role === "adult").length
  );
  const children = dossier.travelers.filter((t) => t.role === "child");
  const infants = children.filter((c) => c.age < 2).length;
  const olderChildren = children.filter((c) => c.age >= 2).length;

  const encodedLocation = encodeURIComponent(locationQuery.trim());

  const airbnbParams = new URLSearchParams({
    query: locationQuery.trim(),
    adults: String(adults),
    children: String(olderChildren),
  });
  if (infants > 0) {
    airbnbParams.set("infants", String(infants));
  }

  const bookingParams = new URLSearchParams({
    ss: locationQuery.trim(),
    group_adults: String(adults),
    group_children: String(children.length),
    no_rooms: "1",
  });
  for (const child of children) {
    bookingParams.append("age", String(child.age));
  }

  const holidayParkQuery = `("Landal" OR "Center Parcs" OR "holiday park" OR "vakantiepark" OR "family gite") ${locationQuery.trim()} kids pool`;
  const landalSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(holidayParkQuery)}`;

  return {
    airbnbUrl: `https://www.airbnb.com/s/${encodedLocation}/homes?${airbnbParams.toString()}`,
    bookingUrl: `https://www.booking.com/searchresults.html?${bookingParams.toString()}`,
    landalSearchUrl,
  };
}
