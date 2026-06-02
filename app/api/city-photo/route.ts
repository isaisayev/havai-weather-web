import { NextRequest, NextResponse } from "next/server";

const HEADERS = { "Cache-Control": "public,max-age=86400" };

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const city    = (searchParams.get("city")    ?? "").trim();
  const country = (searchParams.get("country") ?? "").trim();
  if (!city) return NextResponse.json({ url: null }, { status: 400 });

  const resolved    = resolveCity(city, country);
  const countryName = resolveCountry(country);

  // Strategy 1: Direct article lookup — most reliable for well-known cities
  const directTitles = dedupe([resolved, city]);
  for (const title of directTitles) {
    const url = await articlePhoto(title);
    if (url) return NextResponse.json({ url }, { headers: HEADERS });
  }

  // Strategy 2: Search with country context — e.g. "Muratpaşa Turkey"
  if (countryName) {
    const sCountry = await searchWikipediaPhoto(`${city} ${countryName}`);
    if (sCountry) return NextResponse.json({ url: sCountry }, { headers: HEADERS });
  }

  // Strategy 3: Search "{city} panorama" / "{city}"
  for (const q of dedupe([`${resolved} panorama`, resolved, `${city} city`, city])) {
    const url = await searchWikipediaPhoto(q);
    if (url) return NextResponse.json({ url }, { headers: HEADERS });
  }

  // Strategy 4: Major city of the country — guaranteed good photo
  const majorCity = resolveCountryMajorCity(country);
  if (majorCity) {
    const url = await articlePhoto(majorCity);
    if (url) return NextResponse.json({ url }, { headers: HEADERS });
  }

  // Strategy 5: Country article (last resort)
  if (countryName) {
    const url = await articlePhoto(countryName);
    if (url) return NextResponse.json({ url }, { headers: HEADERS });
  }

  return NextResponse.json({ url: null });
}

function dedupe<T>(arr: T[]): T[] {
  return Array.from(new Set(arr.filter(Boolean)));
}

/* ── Wikipedia generator search ──────────────────────────────────────── */
async function searchWikipediaPhoto(query: string): Promise<string | null> {
  try {
    const qs = new URLSearchParams({
      action:       "query",
      generator:    "search",
      gsrsearch:    query,
      gsrlimit:     "8",
      gsrnamespace: "0",
      prop:         "pageimages",
      pithumbsize:  "1200",
      format:       "json",
      formatversion:"2",
    });

    const res = await fetch(`https://en.wikipedia.org/w/api.php?${qs}`, {
      headers: { "User-Agent": "HAVAi-WeatherApp/1.0 (weather PWA)" },
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;

    const data = await res.json();
    const pages: any[] = data.query?.pages ?? [];

    for (const page of pages) {
      const src: string | undefined = page?.thumbnail?.source;
      if (src && isValidPhoto(src)) return src;
    }
    return null;
  } catch { return null; }
}

/* ── Direct article page image ───────────────────────────────────────── */
async function articlePhoto(title: string): Promise<string | null> {
  try {
    const qs = new URLSearchParams({
      action:       "query",
      titles:       title,
      prop:         "pageimages",
      pithumbsize:  "1200",
      redirects:    "1",
      format:       "json",
      formatversion:"2",
    });

    const res = await fetch(`https://en.wikipedia.org/w/api.php?${qs}`, {
      headers: { "User-Agent": "HAVAi-WeatherApp/1.0 (weather PWA)" },
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;

    const data = await res.json();
    const pages: any[] = data.query?.pages ?? [];
    const page = pages[0];
    if (!page || page.missing) return null;

    const src: string | undefined = page?.thumbnail?.source;
    if (src && isValidPhoto(src)) return src;
    return null;
  } catch { return null; }
}

/* ── Filter out flags, maps, logos, SVGs ─────────────────────────────── */
function isValidPhoto(url: string): boolean {
  const lower = url.toLowerCase();
  if (lower.endsWith(".svg")) return false;
  // Match keywords that appear after common filename delimiters
  if (/[-_(](flag|coat|arms|emblem|locator|location|map|logo|seal|blank|coa|outline|relief|topograph)[-_).]/.test(lower)) return false;
  // Also catch when these keywords appear at the very start or end of a segment
  if (/(\/|^)(flag|coat_of_arms|locator_map|location_map|relief_map|topographic_map|outline_map)(\/|$|\.|-|_)/.test(lower)) return false;
  return true;
}

/* ── Major city of country (guaranteed great Wikipedia photo) ───────── */
function resolveCountryMajorCity(code: string): string | null {
  const map: Record<string, string> = {
    TR: "Istanbul",        AZ: "Baku",           RU: "Moscow",
    DE: "Berlin",          FR: "Paris",          GB: "London",
    IT: "Rome",            ES: "Madrid",         US: "New York City",
    CN: "Shanghai",        JP: "Tokyo",          IN: "Mumbai",
    AE: "Dubai",           SA: "Riyadh",         EG: "Cairo",
    AU: "Sydney",          BR: "Rio de Janeiro", CA: "Toronto",
    KR: "Seoul",           SG: "Singapore",      TH: "Bangkok",
    GR: "Athens",          NL: "Amsterdam",      SE: "Stockholm",
    NO: "Oslo",            DK: "Copenhagen",     FI: "Helsinki",
    BE: "Brussels",        PT: "Lisbon",         AT: "Vienna",
    PL: "Warsaw",          CZ: "Prague",         HU: "Budapest",
    UA: "Kyiv",            ZA: "Cape Town",      NG: "Lagos",
    KE: "Nairobi",         MA: "Casablanca",     NZ: "Auckland",
    AR: "Buenos Aires",    MX: "Mexico City",    PH: "Manila",
    ID: "Jakarta",         MY: "Kuala Lumpur",   PK: "Karachi",
    IR: "Tehran",          IQ: "Baghdad",        IL: "Tel Aviv",
    JO: "Amman",           LB: "Beirut",         SY: "Damascus",
    QA: "Doha",            KW: "Kuwait City",    BH: "Manama",
    OM: "Muscat",          YE: "Sanaa",          GE: "Tbilisi",
    AM: "Yerevan",         KZ: "Almaty",         UZ: "Tashkent",
    KG: "Bishkek",         TJ: "Dushanbe",       TM: "Ashgabat",
    AF: "Kabul",           BD: "Dhaka",          LK: "Colombo",
    NP: "Kathmandu",       MM: "Yangon",         VN: "Ho Chi Minh City",
    KH: "Phnom Penh",      LA: "Vientiane",      MN: "Ulaanbaatar",
    BG: "Sofia",           RO: "Bucharest",      RS: "Belgrade",
    HR: "Zagreb",          SI: "Ljubljana",      SK: "Bratislava",
    LT: "Vilnius",         LV: "Riga",           EE: "Tallinn",
    IE: "Dublin",          IS: "Reykjavik",      CH: "Zürich",
    LU: "Luxembourg City", MT: "Valletta",       CY: "Nicosia",
    AL: "Tirana",          MK: "Skopje",         BA: "Sarajevo",
    ME: "Podgorica",       XK: "Pristina",       MD: "Chișinău",
    BY: "Minsk",           CL: "Santiago",       CO: "Bogotá",
    PE: "Lima",            VE: "Caracas",        EC: "Quito",
    BO: "La Paz",          PY: "Asunción",       UY: "Montevideo",
    CR: "San José, Costa Rica", PA: "Panama City", DO: "Santo Domingo",
    CU: "Havana",          JM: "Kingston",       GT: "Guatemala City",
    HN: "Tegucigalpa",     NI: "Managua",        SV: "San Salvador",
    DZ: "Algiers",         TN: "Tunis",          LY: "Tripoli",
    SD: "Khartoum",        ET: "Addis Ababa",    GH: "Accra",
    CI: "Abidjan",         SN: "Dakar",          UG: "Kampala",
    TZ: "Dar es Salaam",   ZW: "Harare",         AO: "Luanda",
    MZ: "Maputo",          MG: "Antananarivo",
  };
  return map[code.toUpperCase()] ?? null;
}

/* ── Resolve country code → Wikipedia article title ─────────────────── */
function resolveCountry(code: string): string | null {
  const map: Record<string, string> = {
    TR: "Turkey", AZ: "Azerbaijan", RU: "Russia", DE: "Germany",
    FR: "France", GB: "United Kingdom", IT: "Italy", ES: "Spain",
    US: "United States", CN: "China", JP: "Japan", IN: "India",
    AE: "United Arab Emirates", SA: "Saudi Arabia", EG: "Egypt",
    AU: "Australia", BR: "Brazil", CA: "Canada", KR: "South Korea",
    SG: "Singapore", TH: "Thailand", PK: "Pakistan", GR: "Greece",
    NL: "Netherlands", SE: "Sweden", NO: "Norway", DK: "Denmark",
    FI: "Finland", BE: "Belgium", PT: "Portugal", AT: "Austria",
    PL: "Poland", CZ: "Czech Republic", HU: "Hungary", UA: "Ukraine",
    ZA: "South Africa", NG: "Nigeria", KE: "Kenya", MA: "Morocco",
    NZ: "New Zealand", AR: "Argentina", MX: "Mexico", PH: "Philippines",
    ID: "Indonesia", MY: "Malaysia",
  };
  return map[code.toUpperCase()] ?? null;
}

/* ── Resolve city name → Wikipedia article title ─────────────────────── */
function resolveCity(city: string, country: string): string {
  const map: Record<string, string> = {
    // Azerbaijan
    "bakı": "Baku", "baku": "Baku", "gəncə": "Ganja, Azerbaijan",
    "sumqayit": "Sumqayit", "sumqayıt": "Sumqayit",

    // Turkey — major cities
    "istanbul": "Istanbul", "i̇stanbul": "Istanbul", "stambul": "Istanbul",
    "ankara": "Ankara", "izmir": "İzmir", "antalya": "Antalya",
    "bursa": "Bursa", "adana": "Adana", "gaziantep": "Gaziantep",
    "konya": "Konya", "trabzon": "Trabzon", "kayseri": "Kayseri",
    "eskisehir": "Eskişehir", "eskişehir": "Eskişehir",
    "samsun": "Samsun", "diyarbakir": "Diyarbakır", "diyarbakır": "Diyarbakır",
    "mersin": "Mersin", "malatya": "Malatya", "erzurum": "Erzurum",
    "van": "Van, Turkey", "denizli": "Denizli",
    "manisa": "Manisa", "kahramanmaras": "Kahramanmaraş", "kahramanmaraş": "Kahramanmaraş",
    "hatay": "Hatay Province", "mardin": "Mardin", "tekirdag": "Tekirdağ",
    "urfa": "Şanlıurfa", "sanliurfa": "Şanlıurfa", "şanlıurfa": "Şanlıurfa",
    "bodrum": "Bodrum",  "marmaris": "Marmaris", "alanya": "Alanya",
    "side": "Side, Antalya", "belek": "Belek",
    // Istanbul districts → Istanbul
    "kadiköy": "Istanbul", "kadikoy": "Istanbul", "besiktas": "Istanbul",
    "beşiktaş": "Istanbul", "sisli": "Istanbul", "şişli": "Istanbul",
    "uskudar": "Istanbul", "üsküdar": "Istanbul", "beyoglu": "Istanbul",
    "beyoğlu": "Istanbul", "fatih": "Istanbul", "eyup": "Istanbul",
    "eyüp": "Istanbul", "bakirköy": "Istanbul", "bakirkoy": "Istanbul",
    "maltepe": "Istanbul", "pendik": "Istanbul", "umraniye": "Istanbul",
    "ümraniye": "Istanbul", "kartal": "Istanbul", "tuzla": "Istanbul",
    "sariyer": "Istanbul", "sarıyer": "Istanbul", "gaziosmanpasa": "Istanbul",
    "gaziosmanpaşa": "Istanbul", "bagcilar": "Istanbul", "bağcılar": "Istanbul",
    "sultanbeyli": "Istanbul", "sultangazı": "Istanbul", "sultangazi": "Istanbul",
    // Ankara districts → Ankara
    "cankaya": "Ankara", "çankaya": "Ankara", "kecioren": "Ankara",
    "keçiören": "Ankara", "yenimahalle": "Ankara", "mamak": "Ankara",
    "sincan": "Ankara", "etimesgut": "Ankara", "pursaklar": "Ankara",
    "altindag": "Ankara", "altındağ": "Ankara",
    // Antalya districts → Antalya
    "muratpasa": "Antalya", "muratpaşa": "Antalya",
    "kepez": "Antalya", "konyaalti": "Antalya", "konyaaltı": "Antalya",
    "aksu": "Antalya", "dosemealti": "Antalya", "döşemealtı": "Antalya",
    "lara": "Antalya", "kundu": "Antalya",
    // Izmir districts → Izmir
    "konak": "İzmir", "karsiyaka": "İzmir", "karşıyaka": "İzmir",
    "bornova": "İzmir", "buca": "İzmir", "bayrakli": "İzmir", "bayraklı": "İzmir",
    "gaziemir": "İzmir", "cigli": "İzmir", "çiğli": "İzmir",
    // Bursa districts → Bursa
    "osmangazi": "Bursa", "nilufer": "Bursa", "nilüfer": "Bursa", "yildirim": "Bursa",

    // Russia
    "moskva": "Moscow", "moscow": "Moscow",
    "saint petersburg": "Saint Petersburg", "sankt-peterburq": "Saint Petersburg",
    "novosibirsk": "Novosibirsk", "yekaterinburg": "Yekaterinburg",

    // Europe
    "london": "London", "paris": "Paris", "berlin": "Berlin", "madrid": "Madrid",
    "roma": "Rome", "rome": "Rome", "amsterdam": "Amsterdam",
    "barselona": "Barcelona", "barcelona": "Barcelona",
    "vyana": "Vienna", "vienna": "Vienna", "varşava": "Warsaw", "warsaw": "Warsaw",
    "praqa": "Prague", "prague": "Prague", "budapeşt": "Budapest", "budapest": "Budapest",
    "afina": "Athens", "athens": "Athens", "stokholm": "Stockholm", "stockholm": "Stockholm",
    "koppenhagen": "Copenhagen", "copenhagen": "Copenhagen",
    "oslo": "Oslo", "helsinki": "Helsinki",
    "brüssel": "Brussels", "brussels": "Brussels",
    "lissabon": "Lisbon", "lisbon": "Lisbon",
    "zürich": "Zürich", "zurich": "Zürich",
    "milan": "Milan", "milano": "Milan",
    "munich": "Munich", "münchen": "Munich",
    "hamburg": "Hamburg", "frankfurt": "Frankfurt",

    // Middle East & Asia
    "dubai": "Dubai", "abu dabi": "Abu Dhabi", "abu dhabi": "Abu Dhabi",
    "riyad": "Riyadh", "riyadh": "Riyadh", "doha": "Doha", "tehran": "Tehran",
    "mumbai": "Mumbai", "delhi": "Delhi", "yeni delhi": "New Delhi", "new delhi": "New Delhi",
    "beijing": "Beijing", "pekin": "Beijing",
    "şanxay": "Shanghai", "shanghai": "Shanghai",
    "hong kong": "Hong Kong", "tokyo": "Tokyo",
    "seul": "Seoul", "seoul": "Seoul", "osaka": "Osaka",
    "bangkok": "Bangkok", "singapur": "Singapore", "singapore": "Singapore",
    "karachi": "Karachi", "lahore": "Lahore", "islamabad": "Islamabad",
    "kuala lumpur": "Kuala Lumpur", "jakarta": "Jakarta",

    // Americas
    "nyu-york": "New York City", "new york": "New York City", "nyu york": "New York City",
    "los-anceles": "Los Angeles", "los angeles": "Los Angeles",
    "çikaqo": "Chicago", "chicago": "Chicago", "toronto": "Toronto",
    "buenos aires": "Buenos Aires", "meksiko": "Mexico City", "mexico city": "Mexico City",
    "lima": "Lima", "san-fransisko": "San Francisco", "san francisco": "San Francisco",
    "miami": "Miami", "houston": "Houston", "dallas": "Dallas",
    "seattle": "Seattle", "boston": "Boston", "atlanta": "Atlanta",

    // Africa & Oceania
    "qahirə": "Cairo", "cairo": "Cairo", "lagos": "Lagos", "nairobi": "Nairobi",
    "yohannesburq": "Johannesburg", "johannesburg": "Johannesburg",
    "kap toun": "Cape Town", "cape town": "Cape Town",
    "kasablanka": "Casablanca", "casablanca": "Casablanca",
    "sidney": "Sydney", "sydney": "Sydney",
    "melburn": "Melbourne", "melbourne": "Melbourne",
    "brisbane": "Brisbane", "perth": "Perth, Western Australia",
  };

  // NFD normalize — strips diacritics for comparison
  const norm = city.toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();

  // Also normalize the city itself (without diacritics removal, just lowercase)
  const lower = city.toLowerCase().trim();

  return map[norm] ?? map[lower] ?? city;
}
