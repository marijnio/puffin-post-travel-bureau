import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { tripPins } from "@/db/schema";
import { getServerEnv } from "@/lib/env";
import type { TripPinDTO } from "@/lib/schemas";

interface PlacesSearchResponse {
  places?: Array<{
    id?: string;
    displayName?: { text?: string };
    formattedAddress?: string;
    location?: { latitude?: number; longitude?: number };
    rating?: number;
    userRatingCount?: number;
    googleMapsUri?: string;
  }>;
}

export async function enrichSinglePin(
  pin: Pick<TripPinDTO, "id" | "name" | "lat" | "lng">,
  regionContext: string
): Promise<{
  enriched: boolean;
  googlePlaceId?: string;
  address?: string;
  lat?: number;
  lng?: number;
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
}> {
  const { googleMapsServerApiKey } = getServerEnv();
  if (!googleMapsServerApiKey) {
    return { enriched: false };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": googleMapsServerApiKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.googleMapsUri",
      },
      body: JSON.stringify({
        textQuery: `${pin.name}, ${regionContext}`,
        maxResultCount: 1,
        locationBias: {
          circle: {
            center: { latitude: pin.lat, longitude: pin.lng },
            radius: 50000,
          },
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      return { enriched: false };
    }

    const data = (await res.json()) as PlacesSearchResponse;
    const place = data.places?.[0];
    if (!place) {
      return { enriched: false };
    }

    return {
      enriched: true,
      googlePlaceId: place.id,
      address: place.formattedAddress,
      lat: place.location?.latitude,
      lng: place.location?.longitude,
      rating: place.rating,
      userRatingCount: place.userRatingCount,
      googleMapsUri: place.googleMapsUri,
    };
  } catch {
    return { enriched: false };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Enriches all unverified pins for a saved trip with Google Places API (New)
 * coordinates, ratings, addresses, and Maps URIs. Gracefully no-ops if
 * `GOOGLE_MAPS_SERVER_API_KEY` is absent.
 */
export async function enrichTripPins(
  tripId: string,
  regionContext: string
): Promise<number> {
  const { googleMapsServerApiKey } = getServerEnv();
  if (!googleMapsServerApiKey) return 0;

  const db = getDb();
  const pins = db
    .select()
    .from(tripPins)
    .where(eq(tripPins.tripId, tripId))
    .all()
    .filter((p) => p.enrichmentStatus !== "enriched");

  let count = 0;
  // Sequential small batches to respect API rate limits politely.
  for (const pin of pins.slice(0, 12)) {
    const result = await enrichSinglePin(
      { id: pin.id, name: pin.name, lat: pin.lat, lng: pin.lng },
      regionContext
    );
    if (result.enriched) {
      db.update(tripPins)
        .set({
          googlePlaceId: result.googlePlaceId ?? pin.googlePlaceId,
          address: result.address ?? pin.address,
          lat: result.lat ?? pin.lat,
          lng: result.lng ?? pin.lng,
          rating: result.rating ?? pin.rating,
          userRatingCount: result.userRatingCount ?? pin.userRatingCount,
          googleMapsUri: result.googleMapsUri ?? pin.googleMapsUri,
          enrichmentStatus: "enriched",
        })
        .where(eq(tripPins.id, pin.id))
        .run();
      count++;
    }
  }
  return count;
}
