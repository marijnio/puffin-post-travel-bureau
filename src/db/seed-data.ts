import { eq } from "drizzle-orm";
import { getDb, getSqlite } from "@/db";
import { DEFAULT_DOSSIER } from "@/db/init";
import {
  chatMessages,
  familyDossier,
  tripNotes,
  tripProposals,
  tripStamps,
} from "@/db/schema";
import {
  addTripNote,
  addVettedStay,
  appendChatMessage,
  createTripProposal,
  getBureauSettings,
  updateFamilyDossier,
  upsertTripStamp,
} from "@/db/queries";
import type { TripProposalInput } from "@/lib/schemas";

const SEED_DORDOGNE: TripProposalInput = {
  code: "SFR-01",
  title: "Dordogne & Lot River Valleys",
  region: "Dordogne (Périgord Noir)",
  country: "France",
  tagline: "Shallow pebble beaches, storybook stone castles, and warm shady gîtes.",
  kidFitSummary:
    "The Périgord Noir is a dream balance for a 6-year-old explorer and a 3-year-old toddler: gentle river beaches with calm wading shallows, short 15–25 minute hops between stone villages, prehistoric animal caves (great cool escapes), and plenty of fenced holiday cottages with splash pools and grass lawns.",
  kidFitScore: 5,
  budgetTier: "mid_range",
  stayStyleSummary: "Fenced gîte village or riverside holiday park",
  driveTimeHours: 9.5,
  driveDistanceKm: 920,
  driveSummary:
    "Smooth autoroute from Utrecht via Brussels and Paris bypass (A20/A71). Best split comfortably into two relaxed driving days under your 6.5h/day cap.",
  midwayStopoverTown: "Orléans or Bourges",
  midwayStopoverNotes:
    "~5h from Utrecht to Orléans (park along the Loire riverfront for ice cream & playground run) leaving a gentle ~4.5h morning cruise south into the Dordogne.",
  summerWeatherNotes:
    "Warm & sunny (25–30°C in July/August) with cool stone-village mornings and pleasant shaded evenings. Start outings by 09:30 and save pools/siestas for 13:30–16:30.",
  crowdNotes:
    "Busy right around Sarlat market square on Saturday mornings; choose a quieter valley base like Beynac, Carsac-Aillac, or Saint-Cyprien for calm evenings and easy parking.",
  centerLat: 44.864,
  centerLng: 1.195,
  baseVillages: [
    {
      name: "Carsac-Aillac",
      character: "Leafy riverside village 10 min south of Sarlat",
      whyForFamily:
        "Flat cycling path (Voie Verte), shallow river swimming, bakeries within easy stroll, and far calmer parking than central Sarlat.",
      searchQuery: "Carsac-Aillac Dordogne family cottage",
    },
    {
      name: "Saint-Cyprien",
      character: "Sunny hilltop market town above the Dordogne",
      whyForFamily:
        "Great local Sunday market, nearby canoe-free wading beaches, and lots of gated farm gîtes with fenced pools.",
      searchQuery: "Saint-Cyprien Dordogne France",
    },
    {
      name: "Domme / Cénac",
      character: "Classic bastide village overlooking golden cliffs",
      whyForFamily:
        "Iconic panoramic views (stroller-friendly little tourist train up the hill) and quick access to the easiest pebble beaches.",
      searchQuery: "Cénac-et-Saint-Julien Dordogne",
    },
  ],
  stayOptions: [
    {
      name: "Village de Gîtes — Périgord Noir",
      kind: "Small Holiday Park / Cottages",
      location: "Carsac-Aillac / Sarlat area",
      budgetTier: "mid_range",
      highlights: [
        "Fenced heated toddler splash pool",
        "Traffic-free lawns & playground",
        "2–3 separate bedrooms + dishwasher",
      ],
      note: "Search family-run 'Village de Gîtes' clusters for the friendly Landal-like atmosphere with French stone charm.",
    },
    {
      name: "Yelloh! Village / Domaine Riverside Park",
      kind: "Holiday Park",
      location: "Lower Dordogne Valley",
      budgetTier: "mid_range",
      highlights: [
        "Shallow lagoon entry pool",
        "Bakery delivery & kids' club option",
        "Shady timber decks for toddler naps",
      ],
      note: "Ideal if Milo (6) wants pool slides while Nora (3) splashes safely in a separate zero-depth zone.",
    },
    {
      name: "Converted Stone Farmhouse (Airbnb)",
      kind: "Vacation Home / Farm Stay",
      location: "Saint-Cyprien countryside",
      budgetTier: "value",
      highlights: [
        "Private enclosed garden",
        "Alarms or fences on French pools (required by law)",
        "Quiet starry nights & BBQ terrace",
      ],
      note: "Always double-check photos for a rigid pool fence (not just an alarm) when traveling with a 3-year-old.",
    },
  ],
  itinerary: [
    {
      day: 1,
      title: "Arrival, Bakery Run & Pool Splash",
      morning:
        "Finish the second leg (~4.5h) from your Orléans/Bourges stopover, pick up fresh peaches and bread at a village boulangerie, and check in.",
      afternoon:
        "Unpack with zero schedule: let Milo and Nora explore the fenced garden and take a cool-down dip in the shallow pool.",
      dining: "Simple terrace picnic with French cheeses, cherry tomatoes, and roast chicken.",
      toddlerTip: "Skip restaurant dining tonight — everyone sleeps better after a calm home supper.",
    },
    {
      day: 2,
      title: "Castle Dress-Up & Calm River Wading",
      morning:
        "Visit Château de Castelnaud (medieval catapults & kids' wooden-sword workshop — big hit for a 6-year-old!).",
      afternoon:
        "Drive 10 min down to the shallow pebble beach at La Roque-Gageac or Vitrac for gentle ankle-deep splashing and shaded sandcastles.",
      dining: "Early crêperie dinner in Cénac before the evening rush.",
      toddlerTip: "Bring water shoes — Dordogne river pebbles are smooth but easier to walk on with grip.",
    },
    {
      day: 3,
      title: "Shady Voie Verte Bikes & Market Treat",
      morning:
        "Rent bikes with a child trailer along the completely flat, car-free Voie Verte cycle path from Sarlat to Cazoulès.",
      afternoon:
        "Long shaded terrace lunch + nap/quiet reading back at the gîte followed by relaxed garden playtime.",
      dining: "Easy pasta or homemade burgers while kids catch grasshoppers on the lawn.",
      toddlerTip: "Start by 09:00 so the bike lane stays breezy and tree-shaded.",
    },
    {
      day: 4,
      title: "Aquarium du Périgord Noir & River Ferry",
      morning:
        "Explore the open-air freshwater Aquarium du Périgord Noir in Le Bugue (giant carp feeding + shaded jungle walkthrough).",
      afternoon:
        "Gentle afternoon gabare wooden boat cruise from Beynac (about 50 min — just right for small attention spans).",
      dining: "Riverside pizza terrace with room for little legs to stretch.",
      toddlerTip: "Double-check nap timing — the boat's gentle rumble makes an awesome bonus nap spot!",
    },
    {
      day: 5,
      title: "Domme Little Train & Walnut Orchard",
      morning:
        "Ride the cute blue tourist train up into bastide village Domme and peek at the panoramic valley terrace.",
      afternoon:
        "Stop at an easygoing walnut mill farm for a quick tasting and shaded lawn run, then pool time back home.",
      dining: "Village night market (Marché Gourmand) — grab small plates at picnic tables with a festive buzz.",
      toddlerTip: "Pack a light carrier for Domme's cobbles instead of a bulky stroller.",
    },
    {
      day: 6,
      title: "Cave Art Wonder & Souvenir Postcards",
      morning:
        "Walk through Lascaux IV replica cave (air-conditioned, magical glowing paintings, stroller-accessible ramps).",
      afternoon:
        "Write Pip a postcard, buy wooden magnets, and enjoy a final golden-hour swim before the relaxed drive north.",
      dining: "Favorite repeat bakery & galette spot.",
      toddlerTip: "Bring a thin sweater for inside Lascaux IV — it stays a crisp 16°C even on hot days.",
    },
  ],
  rainyDayBackups: [
    {
      title: "Lascaux IV International Centre",
      location: "Montignac-Lascaux",
      description:
        "Stunning full-scale replica of the prehistoric painted caves with interactive tablets kids genuinely love.",
      ageNote: "Stroller-friendly ramps & cool indoor comfort for both ages.",
    },
    {
      title: "Aquarium du Périgord Noir (Covered Halls)",
      location: "Le Bugue",
      description:
        "Indoor river-fish tunnels, turtle tanks, and feeding talks for curious 3- and 6-year-olds.",
      ageNote: "Plan 1.5–2 hours before lunch.",
    },
    {
      title: "Village du Bournat (Covered Craft Barns)",
      location: "Le Bugue",
      description:
        "1900s open-air village with vintage carousel rides, wood-fired bakery workshops, and sheltered craft demonstrations.",
      ageNote: "Best in light drizzle with boots & rain jackets.",
    },
    {
      title: "Indoor Heated Pool & Craft Afternoon",
      location: "Base Holiday Park",
      description:
        "Zero-driving reset day with card games, croissants, and a warm indoor splash session.",
      ageNote: "Perfect mid-trip energy recharge for parents too.",
    },
  ],
  pins: [
    {
      name: "Carsac-Aillac Village Base",
      category: "stay_base",
      description: "Calm riverside base 10 min from Sarlat with flat Voie Verte path and bakeries.",
      address: "Carsac-Aillac, 24200, France",
      lat: 44.8396,
      lng: 1.2759,
      googleMapsUri: "https://www.google.com/maps/search/?api=1&query=Carsac-Aillac+France",
    },
    {
      name: "Saint-Cyprien Countryside Gîtes",
      category: "stay_base",
      description: "Sunny market town surrounded by fenced farm cottages and quiet lanes.",
      address: "Saint-Cyprien, 24220, France",
      lat: 44.8694,
      lng: 1.0442,
      googleMapsUri: "https://www.google.com/maps/search/?api=1&query=Saint-Cyprien+Dordogne+France",
    },
    {
      name: "Château de Castelnaud",
      category: "kid_activity",
      description: "Dramatic medieval castle with working catapult demos and kids' workshops.",
      address: "24250 Castelnaud-la-Chapelle, France",
      lat: 44.8159,
      lng: 1.1489,
      googleMapsUri: "https://www.google.com/maps/search/?api=1&query=Chateau+de+Castelnaud+France",
    },
    {
      name: "Plage de Vitrac (Shallow River Beach)",
      category: "water_nature",
      description: "Calm pebble riverbank ideal for toddler wading and shaded family picnics.",
      address: "Vitrac, 24200, France",
      lat: 44.8231,
      lng: 1.2305,
      googleMapsUri: "https://www.google.com/maps/search/?api=1&query=Vitrac+Dordogne+beach+France",
    },
    {
      name: "Lascaux IV Cave Museum",
      category: "rainy_day",
      description: "Stroller-accessible, air-conditioned prehistoric art replica — top rainy-day win.",
      address: "Avenue de Lascaux, 24290 Montignac-Lascaux, France",
      lat: 45.0528,
      lng: 1.1684,
      googleMapsUri: "https://www.google.com/maps/search/?api=1&query=Lascaux+IV+Montignac+France",
    },
    {
      name: "Aquarium du Périgord Noir",
      category: "rainy_day",
      description: "Freshwater fish tunnels, alligator park, and sheltered family viewing halls.",
      address: "Allée Paul-Jean Souriau, 24260 Le Bugue, France",
      lat: 44.9182,
      lng: 0.9317,
      googleMapsUri: "https://www.google.com/maps/search/?api=1&query=Aquarium+du+Perigord+Noir+France",
    },
  ],
  citations: [
    {
      title: "Périgord Noir Official Family Tourism Guide",
      url: "https://www.sarlat-tourisme.com/en/",
      sourceType: "web",
    },
    {
      title: "Lascaux IV Visitor Information",
      url: "https://www.lascaux.fr/en",
      sourceType: "web",
    },
    {
      title: "Carsac-Aillac on Google Maps",
      url: "https://www.google.com/maps/search/?api=1&query=Carsac-Aillac+France",
      sourceType: "maps",
    },
  ],
};

const SEED_BOHEMIA: TripProposalInput = {
  code: "BOH-02",
  title: "South Bohemia & Lipno Lake",
  region: "South Bohemia (Lipensko)",
  country: "Czechia",
  tagline: "Forest treetop walkways, gentle lakeside swimming, and pastel fairy-tale towns.",
  kidFitSummary:
    "South Bohemia feels quietly magical and refreshingly unhurried compared to classic alpine hotspots. Around Lake Lipno you get direct Landal-style lakeside lodges with flat stroller promenades, a dry wooden treetop tower with a giant slide, castle gardens teeming with gentle wildlife, and super family-friendly Czech hospitality at friendly mid-range prices.",
  kidFitScore: 5,
  budgetTier: "value",
  stayStyleSummary: "Lakeside Landal-style holiday park or timber chalet",
  driveTimeHours: 8.5,
  driveDistanceKm: 830,
  driveSummary:
    "Relaxed Autobahn route from Utrecht via Frankfurt/Nuremberg into southern Czechia. Splitting overnight around Bamberg keeps both days stress-free.",
  midwayStopoverTown: "Bamberg or Nuremberg",
  midwayStopoverNotes:
    "~5.2h from Utrecht to Bamberg (charming canals, riverside beer garden with kids' play area), leaving just ~3.3h the next morning straight to Lake Lipno.",
  summerWeatherNotes:
    "Pleasant central European summer (21–27°C in July/August), refreshing lake breeze, occasional short afternoon thunderstorm that keeps the pine forests lush and green.",
  crowdNotes:
    "Český Krumlov fills with day-trippers from 11:00–16:00, so visit early morning or late afternoon. Lipno's west shore stays blissfully calm and local-feeling.",
  centerLat: 48.698,
  centerLng: 14.236,
  baseVillages: [
    {
      name: "Lipno nad Vltavou",
      character: "Car-lite lakeside resort village with flat boardwalk",
      whyForFamily:
        "Home to Landal Marina Lipno — walk straight to shallow lake beaches, playgrounds, bakery, and indoor Aquaworld pool without touching the car.",
      searchQuery: "Lipno nad Vltavou family apartments",
    },
    {
      name: "Frymburk",
      character: "Quiet pastel peninsula village across the water",
      whyForFamily:
        "Sleepier alternative to Lipno with a tiny car ferry, shallow sandy swimming coves, and easy cycling paths.",
      searchQuery: "Frymburk Lipno Czechia",
    },
    {
      name: "Hluboká nad Vltavou",
      character: "Leafy town beside a white storybook castle",
      whyForFamily:
        "Ideal secondary base or excursion hub with a brilliant flat riverside zoo and zero steep hills.",
      searchQuery: "Hluboka nad Vltavou family stay",
    },
  ],
  stayOptions: [
    {
      name: "Landal Marina Lipno",
      kind: "Holiday Park (Landal)",
      location: "Lipno nad Vltavou",
      budgetTier: "mid_range",
      highlights: [
        "Walkable to shallow sandy beach",
        "Free Aquaworld indoor pool access",
        "Separate bedrooms, dishwasher & crib/highchair",
      ],
      note: "Exact match for your family dossier — Dutch-friendly signage, zero-stress parking, and tons of kids for Milo to befriend.",
    },
    {
      name: "Lakeside Timber Chalets (Frymburk)",
      kind: "Vacation Home / Cottage",
      location: "Frymburk Peninsula",
      budgetTier: "value",
      highlights: [
        "Grassy lakeside lawns",
        "Easy evening bike rides to ice cream stands",
        "Lower summer nightly rate than alpine lakes",
      ],
      note: "Look for ground-floor apartments with fenced patios near the marina lawn.",
    },
    {
      name: "Family Farmstead Pension (Šumava Foothills)",
      kind: "Farm Stay",
      location: "Near Horní Planá",
      budgetTier: "value",
      highlights: [
        "Rabbits, ponies & meadow playground",
        "Fresh breakfast rolls at the door",
        "Quiet pine-forest air",
      ],
      note: "Great pick if you want rustic fairy-tale quiet within 20 min of the lake.",
    },
  ],
  itinerary: [
    {
      day: 1,
      title: "Stopover Arrival & Sunset Boardwalk",
      morning:
        "Cruise ~3.3h from Bamberg through the pine forests to Lake Lipno, check into your lakeside lodge.",
      afternoon:
        "Stroll the flat marina boardwalk, dip toes in the shallow lake cove, and watch sailboats glide past.",
      dining: "Cozy Czech family tavern near the marina with crispy schnitzel and dumplings.",
      toddlerTip: "Grab groceries at the small Coop market right beside the promenade.",
    },
    {
      day: 2,
      title: "Treetop Walkway & Forest Kingdom",
      morning:
        "Take the gentle cable car up to the Lipno Treetop Walkway (completely stroller-friendly spiral ramp through pine crowns!).",
      afternoon:
        "Explore Království lesa (Forest Kingdom) wooden climbing playground while Nora plays in the giant sandboxes and rope villages.",
      dining: "Casual lakeside pizza terrace back down by the pier.",
      toddlerTip: "There's a gentle dry slide inside the tower for 6-year-olds while toddlers walk safely down the ramp.",
    },
    {
      day: 3,
      title: "Frymburk Ferry & Beach Day",
      morning:
        "Hop on the tiny 10-minute ferry across the lake to Frymburk and wander the quiet square for warm trdelník pastry.",
      afternoon:
        "Lazy sandy lake beach afternoon — gentle entry, wooden jetties, and calm waves ideal for floaties.",
      dining: "Early lakeside grill supper with grilled trout and potato pancakes.",
      toddlerTip: "Pack a pop-up UV beach tent for toddler shade.",
    },
    {
      day: 4,
      title: "Storybook Český Krumlov Morning",
      morning:
        "Arrive by 09:00 in pastel Český Krumlov: peek at the castle moat, cross the wooden bridge, and admire the river bend.",
      afternoon:
        "Head back to Lipno before afternoon crowds build; quiet indoor Aquaworld splash and ice cream on the balcony.",
      dining: "Cook a simple pasta dinner at your lodge after a big castle morning.",
      toddlerTip: "Bring a compact travel stroller or carrier for the cobbled old-town lanes.",
    },
    {
      day: 5,
      title: "Hluboká Castle Gardens & Lakeside Zoo",
      morning:
        "Day trip (~50 min) to Hluboká nad Vltavou Zoo — compact, completely flat, shady lakeside paths with otters, owls, and goats.",
      afternoon:
        "Picnic in the sprawling manicured gardens outside white Neo-Gothic Hluboká Castle (looks straight out of a Disney picture book!).",
      dining: "Garden café near the park entrance for lemonade & pancakes.",
      toddlerTip: "The zoo is designed for tiny legs — you can see everything happily in 2 hours.",
    },
    {
      day: 6,
      title: "Forest Train & Easy Goodbye",
      morning:
        "Short flat riverside walk along Čertova stěna lookout or rent a family pedal boat (swan boat!) for an hour on the calm bay.",
      afternoon:
        "Pack slowly, pick up wooden Czech toys as souvenirs, and enjoy a final lakeside playground romp.",
      dining: "Favorite marina spot for one last sunset over Lipno.",
      toddlerTip: "Swan pedal boats carry the whole family comfortably with life vests included.",
    },
  ],
  rainyDayBackups: [
    {
      title: "Aquaworld Lipno",
      location: "Lipno nad Vltavou",
      description:
        "Warm indoor recreational pool with toddler splash zone, gentle lazy river, and sauna corner for parents.",
      ageNote: "Directly walkable from Landal Marina Lipno — often included with stays.",
    },
    {
      title: "Hopsárium Indoor Play World",
      location: "Lipno nad Vltavou",
      description:
        "Bright multi-level soft play, climbing towers, and toddler corner for burning energy on wet afternoons.",
      ageNote: "Separate padded area for 3-year-olds.",
    },
    {
      title: "World of Under the Water (Svět pod hladinou)",
      location: "Frymburk",
      description:
        "Interactive freshwater aquarium and Baltic Sea exhibit with playful kid-height viewing tunnels.",
      ageNote: "Calm 60–90 minute rainy-day stop.",
    },
    {
      title: "Museum of Marionettes / Fairy Tale House",
      location: "Český Krumlov",
      description:
        "Whimsical traditional Czech wooden puppets and miniature castle theaters tucked out of the drizzle.",
      ageNote: "Enchanting for ages 3 and 6 alike.",
    },
  ],
  pins: [
    {
      name: "Landal Marina Lipno",
      category: "stay_base",
      description: "Lakeside holiday park with direct promenade, playground, bakery, and Aquaworld access.",
      address: "Lipno nad Vltavou 310, 382 78, Czechia",
      lat: 48.6365,
      lng: 14.2286,
      googleMapsUri: "https://www.google.com/maps/search/?api=1&query=Landal+Marina+Lipno+Czechia",
    },
    {
      name: "Frymburk Lakeside Village",
      category: "stay_base",
      description: "Quieter pastel peninsula village with shallow swimming coves and tiny ferry.",
      address: "Frymburk, 382 79, Czechia",
      lat: 48.6606,
      lng: 14.1654,
      googleMapsUri: "https://www.google.com/maps/search/?api=1&query=Frymburk+Lipno+Czechia",
    },
    {
      name: "Lipno Treetop Walkway & Forest Kingdom",
      category: "kid_activity",
      description: "Stroller-friendly wooden spire through pine canopies plus massive forest playground.",
      address: "Lipno nad Vltavou, 382 78, Czechia",
      lat: 48.6458,
      lng: 14.2414,
      googleMapsUri: "https://www.google.com/maps/search/?api=1&query=Lipno+Treetop+Walkway+Czechia",
    },
    {
      name: "Hluboká nad Vltavou Zoo & Castle Park",
      category: "water_nature",
      description: "Flat, shady lakeside zoo right below a shimmering white storybook castle.",
      address: "Ohrada 417, 373 41 Hluboká nad Vltavou, Czechia",
      lat: 49.0419,
      lng: 14.4326,
      googleMapsUri: "https://www.google.com/maps/search/?api=1&query=Zoo+Hluboka+Czechia",
    },
    {
      name: "Aquaworld Lipno",
      category: "rainy_day",
      description: "Indoor heated family pool with shallow toddler splash zone right beside the lake.",
      address: "Lipno nad Vltavou 307, 382 78, Czechia",
      lat: 48.6361,
      lng: 14.2294,
      googleMapsUri: "https://www.google.com/maps/search/?api=1&query=Aquaworld+Lipno+Czechia",
    },
    {
      name: "Svět pod hladinou (Frymburk Aquarium)",
      category: "rainy_day",
      description: "Cozy indoor aquatic museum filled with South Bohemian river fish and marine tanks.",
      address: "Frymburk 140, 382 79, Czechia",
      lat: 48.6612,
      lng: 14.1619,
      googleMapsUri: "https://www.google.com/maps/search/?api=1&query=Svet+pod+hladinou+Frymburk",
    },
  ],
  citations: [
    {
      title: "Landal Marina Lipno Official Park Overview",
      url: "https://www.landal.com/parks/marina-lipno",
      sourceType: "web",
    },
    {
      title: "Lipno Treetop Walkway (Stezka korunami stromů)",
      url: "https://www.stezkakorunamistromu.cz/en/",
      sourceType: "web",
    },
    {
      title: "Lipno nad Vltavou on Google Maps",
      url: "https://www.google.com/maps/search/?api=1&query=Lipno+nad+Vltavou+Czechia",
      sourceType: "maps",
    },
  ],
};

export interface SeedResult {
  seededDossier: boolean;
  tripsCreated: number;
  messagesAdded: number;
}

/**
 * Loads the realistic demo Family Dossier and 2 complete sample brochures
 * (Southern France & South Bohemia, Czechia). Safe to run idempotently or with
 * `{ reset: true }` to restore the clean demo bureau.
 */
export function seedDemoBureau(options?: { reset?: boolean }): SeedResult {
  const db = getDb();
  const sqlite = getSqlite();
  const reset = Boolean(options?.reset);

  if (reset) {
    sqlite.exec(`
      DELETE FROM trip_proposals;
      DELETE FROM chat_messages;
      DELETE FROM research_jobs;
    `);
  }

  let seededDossier = false;
  if (reset) {
    updateFamilyDossier(DEFAULT_DOSSIER);
    seededDossier = true;
  } else {
    const existing = db
      .select()
      .from(familyDossier)
      .where(eq(familyDossier.id, 1))
      .get();
    if (!existing) {
      updateFamilyDossier(DEFAULT_DOSSIER);
      seededDossier = true;
    }
  }

  let tripsCreated = 0;
  const existingDordogne = db
    .select()
    .from(tripProposals)
    .where(eq(tripProposals.id, "trip_seed_dordogne"))
    .get();

  if (!existingDordogne) {
    createTripProposal(SEED_DORDOGNE, {
      id: "trip_seed_dordogne",
      sourceType: "seed",
      pinStatus: "seeded",
    });
    upsertTripStamp("trip_seed_dordogne", "partner_a", "shortlist");
    upsertTripStamp("trip_seed_dordogne", "partner_b", "loved_it");
    addTripNote(
      "trip_seed_dordogne",
      "partner_b",
      "Castelnaud + the flat Voie Verte bike path look dreamy! Let's check for a fenced pool."
    );
    addVettedStay(
      {
        tripId: "trip_seed_dordogne",
        title: "Sample Check: Stone Cottage near Carsac-Aillac",
        provider: "Airbnb (Demo Sample)",
        locationName: "Carsac-Aillac",
        verdict: "great_fit",
        summary:
          "Example vetted listing showing how Pip checks real URLs against your Family Passport. Enclosed garden, ground-floor living, separate kids' bedroom, and 4-minute drive to the bakery.",
        pros: [
          "Fully fenced courtyard lawn with shaded oak tree",
          "Separate bedroom with two low single beds",
          "Dishwasher and washing machine included",
        ],
        toddlerSafetyNotes: [
          "Confirm the pool gate self-latches above toddler reach (French pool law requires protection, not always a fence).",
          "Check whether the stone steps inside have a removable stair gate.",
        ],
        hostQuestions: [
          "Is the pool enclosed by a rigid fence with a childproof latch, or only an immersion alarm?",
          "Are a travel cot and highchair available at no extra fee?",
        ],
        dossierConflicts: [],
      },
      "pip"
    );
    tripsCreated++;
  }

  const existingBohemia = db
    .select()
    .from(tripProposals)
    .where(eq(tripProposals.id, "trip_seed_bohemia"))
    .get();

  if (!existingBohemia) {
    createTripProposal(SEED_BOHEMIA, {
      id: "trip_seed_bohemia",
      sourceType: "seed",
      pinStatus: "seeded",
    });
    upsertTripStamp("trip_seed_bohemia", "partner_a", "loved_it");
    upsertTripStamp("trip_seed_bohemia", "partner_b", "shortlist");
    addTripNote(
      "trip_seed_bohemia",
      "partner_a",
      "Walkable Landal Marina Lipno + Treetop Walkway + value budget tier is super compelling!"
    );
    tripsCreated++;
  }

  let messagesAdded = 0;
  const settings = getBureauSettings();
  const existingMsgs = db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.threadId, settings.activeChatThreadId))
    .all();

  if (existingMsgs.length === 0) {
    appendChatMessage({
      threadId: settings.activeChatThreadId,
      role: "assistant",
      content:
        "Well hello there, and welcome back to the **Puffin Post Travel Bureau**! *Adjusts brass spectacles.* I've already tucked two demo brochures onto your board — **Dordogne & Lot River Valleys** and **South Bohemia & Lipno Lake** — so you can flip through pins, rubber-stamp favorites, and try the Compare Matrix right away.\n\nWhenever you're ready, tell me what sounds lovely for next summer (or drop a vacation-home URL straight onto the counter and I'll vet it against your Family Passport for ages 3 and 6).",
      mood: "welcoming",
      activityPills: [
        {
          tool: "get_bureau_state",
          label: "Loaded Family Passport",
          detail: "2 adults · Milo (6) & Nora (3) · Utrecht",
          status: "ok",
        },
      ],
      quickReplies: [
        "Update our drive limit or budget",
        "Suggest a cooler lakeside alternative",
        "Compare France vs Czechia for ages 3 & 6",
        "Plan a Back Office Deep Research mission",
      ],
    });
    messagesAdded++;
  }

  // Silence unused import warnings
  void tripNotes;
  void tripStamps;

  return { seededDossier, tripsCreated, messagesAdded };
}
