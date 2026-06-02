export type WeatherCondition =
  | "sunny"
  | "cloudy"
  | "rainy"
  | "snowy"
  | "stormy"
  | "partly_cloudy"
  | "foggy";

export interface CurrentWeather {
  city: string;
  country: string;
  temp: number;
  feelsLike: number;
  condition: WeatherCondition;
  description: string;
  humidity: number;
  windSpeed: number;
  visibility: number;
  pressure: number;
  sunrise: string;
  sunset: string;
  localTime?: string;   // şəhərin yerli saatı "HH:MM" (API verir)
  isDay?: boolean;      // gündüz/gecə (API verir; undefined = gündüz say)
  icon: string;
}

export interface HourlyData {
  time: string;
  temp: number;
  condition: WeatherCondition;
  icon: string;
  precipChance: number;
}

export interface DailyData {
  day: string;
  date: string;
  high: number;
  low: number;
  condition: WeatherCondition;
  icon: string;
  precipChance: number;
}

export interface WeatherData {
  current: CurrentWeather;
  hourly: HourlyData[];
  daily: DailyData[];
}

export const conditionIcons: Record<WeatherCondition, string> = {
  sunny: "☀️",
  cloudy: "☁️",
  rainy: "🌧️",
  snowy: "❄️",
  stormy: "⛈️",
  partly_cloudy: "⛅",
  foggy: "🌫️",
};

export const conditionColors: Record<WeatherCondition, string> = {
  sunny: "from-amber-400 to-orange-500",
  cloudy: "from-slate-400 to-slate-600",
  rainy: "from-blue-500 to-indigo-700",
  snowy: "from-blue-200 to-blue-400",
  stormy: "from-gray-600 to-gray-900",
  partly_cloudy: "from-sky-400 to-blue-500",
  foggy: "from-gray-300 to-gray-500",
};

export const mockCities: Record<string, WeatherData> = {
  Bakı: {
    current: {
      city: "Bakı",
      country: "AZ",
      temp: 24,
      feelsLike: 26,
      condition: "partly_cloudy",
      description: "Qismən buludlu",
      humidity: 62,
      windSpeed: 14,
      visibility: 10,
      pressure: 1013,
      sunrise: "05:42",
      sunset: "20:18",
      icon: "⛅",
    },
    hourly: [
      { time: "06:00", temp: 18, condition: "sunny", icon: "☀️", precipChance: 0 },
      { time: "09:00", temp: 21, condition: "sunny", icon: "☀️", precipChance: 0 },
      { time: "12:00", temp: 24, condition: "partly_cloudy", icon: "⛅", precipChance: 10 },
      { time: "15:00", temp: 26, condition: "partly_cloudy", icon: "⛅", precipChance: 15 },
      { time: "18:00", temp: 23, condition: "cloudy", icon: "☁️", precipChance: 25 },
      { time: "21:00", temp: 19, condition: "rainy", icon: "🌧️", precipChance: 60 },
      { time: "00:00", temp: 16, condition: "rainy", icon: "🌧️", precipChance: 70 },
      { time: "03:00", temp: 15, condition: "cloudy", icon: "☁️", precipChance: 30 },
    ],
    daily: [
      { day: "Bu gün", date: "10 May", high: 26, low: 15, condition: "partly_cloudy", icon: "⛅", precipChance: 20 },
      { day: "Sabah", date: "11 May", high: 22, low: 14, condition: "rainy", icon: "🌧️", precipChance: 75 },
      { day: "Çərş", date: "12 May", high: 20, low: 13, condition: "rainy", icon: "🌧️", precipChance: 80 },
      { day: "Cümə ax", date: "13 May", high: 23, low: 15, condition: "cloudy", icon: "☁️", precipChance: 30 },
      { day: "Cümə", date: "14 May", high: 25, low: 16, condition: "sunny", icon: "☀️", precipChance: 5 },
      { day: "Şənbə", date: "15 May", high: 28, low: 18, condition: "sunny", icon: "☀️", precipChance: 0 },
      { day: "Bazar", date: "16 May", high: 27, low: 17, condition: "partly_cloudy", icon: "⛅", precipChance: 10 },
    ],
  },
  Istanbul: {
    current: {
      city: "Istanbul",
      country: "TR",
      temp: 19,
      feelsLike: 17,
      condition: "rainy",
      description: "Yağışlı",
      humidity: 78,
      windSpeed: 22,
      visibility: 7,
      pressure: 1008,
      sunrise: "06:01",
      sunset: "20:05",
      icon: "🌧️",
    },
    hourly: [
      { time: "06:00", temp: 15, condition: "rainy", icon: "🌧️", precipChance: 80 },
      { time: "09:00", temp: 17, condition: "rainy", icon: "🌧️", precipChance: 75 },
      { time: "12:00", temp: 19, condition: "cloudy", icon: "☁️", precipChance: 40 },
      { time: "15:00", temp: 20, condition: "partly_cloudy", icon: "⛅", precipChance: 20 },
      { time: "18:00", temp: 18, condition: "cloudy", icon: "☁️", precipChance: 35 },
      { time: "21:00", temp: 15, condition: "rainy", icon: "🌧️", precipChance: 65 },
      { time: "00:00", temp: 13, condition: "rainy", icon: "🌧️", precipChance: 70 },
      { time: "03:00", temp: 12, condition: "cloudy", icon: "☁️", precipChance: 45 },
    ],
    daily: [
      { day: "Bu gün", date: "10 May", high: 20, low: 12, condition: "rainy", icon: "🌧️", precipChance: 75 },
      { day: "Sabah", date: "11 May", high: 22, low: 13, condition: "partly_cloudy", icon: "⛅", precipChance: 25 },
      { day: "Çərş", date: "12 May", high: 24, low: 14, condition: "sunny", icon: "☀️", precipChance: 5 },
      { day: "Cümə ax", date: "13 May", high: 23, low: 15, condition: "sunny", icon: "☀️", precipChance: 0 },
      { day: "Cümə", date: "14 May", high: 21, low: 14, condition: "partly_cloudy", icon: "⛅", precipChance: 15 },
      { day: "Şənbə", date: "15 May", high: 19, low: 12, condition: "rainy", icon: "🌧️", precipChance: 60 },
      { day: "Bazar", date: "16 May", high: 20, low: 13, condition: "cloudy", icon: "☁️", precipChance: 40 },
    ],
  },
  London: {
    current: {
      city: "London",
      country: "GB",
      temp: 14,
      feelsLike: 11,
      condition: "cloudy",
      description: "Buludlu",
      humidity: 82,
      windSpeed: 30,
      visibility: 8,
      pressure: 1005,
      sunrise: "05:20",
      sunset: "21:01",
      icon: "☁️",
    },
    hourly: [
      { time: "06:00", temp: 11, condition: "foggy", icon: "🌫️", precipChance: 20 },
      { time: "09:00", temp: 13, condition: "cloudy", icon: "☁️", precipChance: 30 },
      { time: "12:00", temp: 14, condition: "partly_cloudy", icon: "⛅", precipChance: 20 },
      { time: "15:00", temp: 15, condition: "partly_cloudy", icon: "⛅", precipChance: 15 },
      { time: "18:00", temp: 13, condition: "cloudy", icon: "☁️", precipChance: 35 },
      { time: "21:00", temp: 11, condition: "rainy", icon: "🌧️", precipChance: 55 },
      { time: "00:00", temp: 10, condition: "rainy", icon: "🌧️", precipChance: 60 },
      { time: "03:00", temp: 9, condition: "cloudy", icon: "☁️", precipChance: 40 },
    ],
    daily: [
      { day: "Bu gün", date: "10 May", high: 15, low: 9, condition: "cloudy", icon: "☁️", precipChance: 40 },
      { day: "Sabah", date: "11 May", high: 13, low: 8, condition: "rainy", icon: "🌧️", precipChance: 70 },
      { day: "Çərş", date: "12 May", high: 12, low: 7, condition: "rainy", icon: "🌧️", precipChance: 80 },
      { day: "Cümə ax", date: "13 May", high: 14, low: 8, condition: "cloudy", icon: "☁️", precipChance: 35 },
      { day: "Cümə", date: "14 May", high: 16, low: 9, condition: "partly_cloudy", icon: "⛅", precipChance: 20 },
      { day: "Şənbə", date: "15 May", high: 17, low: 10, condition: "sunny", icon: "☀️", precipChance: 5 },
      { day: "Bazar", date: "16 May", high: 16, low: 10, condition: "partly_cloudy", icon: "⛅", precipChance: 15 },
    ],
  },
  Dubai: {
    current: {
      city: "Dubai",
      country: "AE",
      temp: 38,
      feelsLike: 42,
      condition: "sunny",
      description: "Günəşli",
      humidity: 35,
      windSpeed: 18,
      visibility: 10,
      pressure: 1002,
      sunrise: "05:55",
      sunset: "19:10",
      icon: "☀️",
    },
    hourly: [
      { time: "06:00", temp: 32, condition: "sunny", icon: "☀️", precipChance: 0 },
      { time: "09:00", temp: 36, condition: "sunny", icon: "☀️", precipChance: 0 },
      { time: "12:00", temp: 38, condition: "sunny", icon: "☀️", precipChance: 0 },
      { time: "15:00", temp: 40, condition: "sunny", icon: "☀️", precipChance: 0 },
      { time: "18:00", temp: 37, condition: "sunny", icon: "☀️", precipChance: 0 },
      { time: "21:00", temp: 34, condition: "partly_cloudy", icon: "⛅", precipChance: 5 },
      { time: "00:00", temp: 31, condition: "partly_cloudy", icon: "⛅", precipChance: 5 },
      { time: "03:00", temp: 30, condition: "sunny", icon: "☀️", precipChance: 0 },
    ],
    daily: [
      { day: "Bu gün", date: "10 May", high: 40, low: 29, condition: "sunny", icon: "☀️", precipChance: 0 },
      { day: "Sabah", date: "11 May", high: 41, low: 30, condition: "sunny", icon: "☀️", precipChance: 0 },
      { day: "Çərş", date: "12 May", high: 39, low: 29, condition: "partly_cloudy", icon: "⛅", precipChance: 5 },
      { day: "Cümə ax", date: "13 May", high: 40, low: 30, condition: "sunny", icon: "☀️", precipChance: 0 },
      { day: "Cümə", date: "14 May", high: 42, low: 31, condition: "sunny", icon: "☀️", precipChance: 0 },
      { day: "Şənbə", date: "15 May", high: 41, low: 30, condition: "sunny", icon: "☀️", precipChance: 0 },
      { day: "Bazar", date: "16 May", high: 39, low: 29, condition: "partly_cloudy", icon: "⛅", precipChance: 5 },
    ],
  },
};

export const popularCities = ["Bakı", "Istanbul", "London", "Dubai", "Paris", "Berlin", "Moscow", "Tokyo"];

export function searchCity(query: string): WeatherData | null {
  const key = Object.keys(mockCities).find(
    (k) => k.toLowerCase() === query.toLowerCase()
  );
  if (key) return mockCities[key];
  // Return Baku as default for unknown cities (simulate API)
  const defaultData = { ...mockCities["Bakı"] };
  defaultData.current = { ...defaultData.current, city: query };
  return defaultData;
}

export interface PlaceRecommendation {
  name: string;
  type: string;
  icon: string;
  reason: string;
}

export function getPlaceRecommendations(condition: WeatherCondition, lang: "az" | "en"): PlaceRecommendation[] {
  const recommendations: Record<WeatherCondition, PlaceRecommendation[]> = {
    rainy: [
      { name: lang === "az" ? "Yaxın Kafe" : "Nearby Café", type: "cafe", icon: "☕", reason: lang === "az" ? "Yağışdan qorunmaq üçün ideal" : "Perfect shelter from rain" },
      { name: lang === "az" ? "Ticarət Mərkəzi" : "Shopping Mall", type: "mall", icon: "🛍️", reason: lang === "az" ? "Qapalı əyləncə məkanı" : "Indoor entertainment" },
      { name: lang === "az" ? "Restoran" : "Restaurant", type: "restaurant", icon: "🍽️", reason: lang === "az" ? "Rahat bir nahar vaxtı" : "Perfect time for a cozy lunch" },
      { name: lang === "az" ? "Kino" : "Cinema", type: "cinema", icon: "🎬", reason: lang === "az" ? "Film izləmək üçün münasib gün" : "Great day for a movie" },
    ],
    sunny: [
      { name: lang === "az" ? "Park" : "City Park", type: "park", icon: "🌳", reason: lang === "az" ? "Günəşli hava üçün əla" : "Perfect for sunny weather" },
      { name: lang === "az" ? "Çay Kənarı" : "Waterfront", type: "outdoor", icon: "🌊", reason: lang === "az" ? "Gəzinti üçün ideal məkan" : "Ideal for a walk" },
      { name: lang === "az" ? "Açıq Kafe" : "Outdoor Café", type: "cafe", icon: "🌞", reason: lang === "az" ? "Açıq havada qəhvə içmək" : "Coffee under the sun" },
      { name: lang === "az" ? "İdman Sahəsi" : "Sports Ground", type: "sports", icon: "⚽", reason: lang === "az" ? "Açıq idman üçün uyğun" : "Great for outdoor sports" },
    ],
    partly_cloudy: [
      { name: lang === "az" ? "Park" : "City Park", type: "park", icon: "🌳", reason: lang === "az" ? "Yüngül gəzinti üçün ideal" : "Great for a light walk" },
      { name: lang === "az" ? "Bazarlıq" : "Market", type: "market", icon: "🛒", reason: lang === "az" ? "Açıq bazar gəzmək üçün yaxşı" : "Good weather for open market" },
      { name: lang === "az" ? "Müzey" : "Museum", type: "museum", icon: "🏛️", reason: lang === "az" ? "Mədəni gün üçün" : "Perfect cultural day" },
      { name: lang === "az" ? "Kafe" : "Café", type: "cafe", icon: "☕", reason: lang === "az" ? "Rahat əyləncə üçün" : "Relaxing time indoors" },
    ],
    cloudy: [
      { name: lang === "az" ? "Kitabxana" : "Library", type: "library", icon: "📚", reason: lang === "az" ? "Oxumaq üçün mükəmməl gün" : "Perfect reading day" },
      { name: lang === "az" ? "Kafe" : "Café", type: "cafe", icon: "☕", reason: lang === "az" ? "Buludlu hava üçün rahat" : "Cozy for cloudy weather" },
      { name: lang === "az" ? "Müzey" : "Museum", type: "museum", icon: "🏛️", reason: lang === "az" ? "Qapalı mədəni məkan" : "Indoor cultural space" },
      { name: lang === "az" ? "Restoran" : "Restaurant", type: "restaurant", icon: "🍽️", reason: lang === "az" ? "Yemək üçün yaxşı vaxt" : "Good time to dine out" },
    ],
    stormy: [
      { name: lang === "az" ? "Ev" : "Home", type: "home", icon: "🏠", reason: lang === "az" ? "Evdə qalmaq ən yaxşısı" : "Best to stay home" },
      { name: lang === "az" ? "Ticarət Mərkəzi" : "Shopping Mall", type: "mall", icon: "🛍️", reason: lang === "az" ? "Fırtınadan qorunmaq üçün" : "Shelter from the storm" },
    ],
    snowy: [
      { name: lang === "az" ? "Ski Mərkəzi" : "Ski Resort", type: "ski", icon: "⛷️", reason: lang === "az" ? "Qar üçün əla fürsət" : "Great opportunity for skiing" },
      { name: lang === "az" ? "İsti Kafe" : "Warm Café", type: "cafe", icon: "☕", reason: lang === "az" ? "Soyuqda istilik" : "Warm up from the cold" },
    ],
    foggy: [
      { name: lang === "az" ? "Qapalı Müzey" : "Indoor Museum", type: "museum", icon: "🏛️", reason: lang === "az" ? "Duman varken qapalı yer daha yaxşı" : "Better to stay indoors in fog" },
      { name: lang === "az" ? "Kafe" : "Café", type: "cafe", icon: "☕", reason: lang === "az" ? "Dumanlı günlər üçün rahat" : "Cozy for foggy days" },
    ],
  };
  return recommendations[condition] || recommendations["partly_cloudy"];
}

export interface RoutePlace {
  name: string;
  description: string;
}

export interface WalkingRoute {
  suitable: boolean;
  reason: string;
  places: RoutePlace[];
}

export interface AIAdvice {
  clothing: string[];
  morningPlan: string;
  afternoonPlan: string;
  eveningPlan: string;
  warnings: string[];
  walkingRoute?: WalkingRoute;
}

export function getAIAdvice(weather: CurrentWeather, lang: "az" | "en"): AIAdvice {
  const { temp, condition, windSpeed, humidity } = weather;
  const isAz = lang === "az";

  const clothing: string[] = [];
  const warnings: string[] = [];

  if (temp < 5) {
    clothing.push(isAz ? "Qalın palto" : "Heavy coat");
    clothing.push(isAz ? "İsti şərfve əlcək" : "Warm scarf and gloves");
    warnings.push(isAz ? "⚠️ Həddən artıq soyuq! Üşütməmək üçün ehtiyatlı olun." : "⚠️ Extremely cold! Be careful not to get frostbite.");
  } else if (temp < 12) {
    clothing.push(isAz ? "Palto və ya şinel" : "Coat or jacket");
    clothing.push(isAz ? "İsti köynək" : "Warm sweater");
  } else if (temp < 20) {
    clothing.push(isAz ? "Yüngül gödəkçə" : "Light jacket");
    clothing.push(isAz ? "Uzun qol köynək" : "Long-sleeve shirt");
  } else if (temp < 28) {
    clothing.push(isAz ? "T-shirt" : "T-shirt");
    clothing.push(isAz ? "Şort/yüngül şalvar" : "Shorts or light trousers");
  } else {
    clothing.push(isAz ? "Yüngül paltarlar" : "Light clothing");
    clothing.push(isAz ? "Panama və ya kepka" : "Sun hat or cap");
    warnings.push(isAz ? "🌡️ Çox isti! Bol su için." : "🌡️ Very hot! Drink plenty of water.");
  }

  if (condition === "rainy") {
    clothing.push(isAz ? "Çətir" : "Umbrella");
    clothing.push(isAz ? "Su keçirməyən ayaqqabı" : "Waterproof shoes");
  }

  if (windSpeed > 25) {
    warnings.push(isAz ? "💨 Güclü külək var. Açıq alanda ehtiyatlı olun." : "💨 Strong winds. Be careful in open areas.");
  }

  if (humidity > 80) {
    warnings.push(isAz ? "💧 Rütubət çox yüksəkdir. Özünüzü rahat hiss etmirsiniz." : "💧 Very high humidity. You may feel uncomfortable.");
  }

  if (condition === "stormy") {
    warnings.push(isAz ? "⛈️ Fırtına xəbərdarlığı! Mümkün qədər evdə qalın." : "⛈️ Storm warning! Stay home if possible.");
  }

  const plans = {
    morning: {
      sunny: isAz ? "Günəşli səhər! Gəzintiyə çıxmaq üçün ideal vaxtdır." : "Sunny morning! Perfect time for a walk.",
      partly_cloudy: isAz ? "Səhər qismən buludludur. Açıq havada yüngül idman edə bilərsiniz." : "Partly cloudy morning. Light outdoor exercise is fine.",
      rainy: isAz ? "Səhər yağış yağır. Çətir götürməyi unutmayın." : "Rainy morning. Don't forget your umbrella.",
      cloudy: isAz ? "Buludlu səhər. Rahat geyinin." : "Cloudy morning. Dress comfortably.",
      stormy: isAz ? "Fırtınalı hava! Vacib işiniz yoxsa evdən çıxmayın." : "Stormy weather! Avoid going out unless necessary.",
      snowy: isAz ? "Qar yağır! Yollarda diqqətli olun." : "Snowing! Be careful on roads.",
      foggy: isAz ? "Dumanlı səhər. Avtomobil sürərkən ehtiyatlı olun." : "Foggy morning. Drive carefully.",
    },
    afternoon: {
      sunny: isAz ? "Gündüz isti olacaq. Park gəzintisi üçün əla imkan." : "Hot afternoon. Great opportunity for a park visit.",
      partly_cloudy: isAz ? "Günortadan sonra hava yaxşılaşır. Kənar fəaliyyətlər üçün uyğundur." : "Afternoon improves. Suitable for outdoor activities.",
      rainy: isAz ? "Günorta da yağış davam edəcək. Qapalı məkanlarda qalmağı tövsiyə edirik." : "Rain continues in the afternoon. We recommend staying indoors.",
      cloudy: isAz ? "Buludlu gündüz. Ticarət mərkəzinə gedə bilərsiniz." : "Cloudy afternoon. Consider visiting a shopping mall.",
      stormy: isAz ? "Günortada fırtına güclənə bilər. Evdə qalın." : "Storm may intensify in the afternoon. Stay home.",
      snowy: isAz ? "Qar gündüz də davam edəcək. Lazımsız yerə çölə çıxmayın." : "Snow continues during the day. Avoid going out unnecessarily.",
      foggy: isAz ? "Duman günorta azala bilər. Həm də yox." : "Fog may clear by afternoon. Or maybe not.",
    },
    evening: {
      sunny: isAz ? "Axşam hava sərinləyəcək. Açıq terraslarda oturmaq üçün əla vaxt." : "Evening cools down. Great time to sit at outdoor terraces.",
      partly_cloudy: isAz ? "Axşam yağış ehtimalı var. Çətiri yanınızda saxlayın." : "Chance of evening rain. Keep your umbrella handy.",
      rainy: isAz ? "Axşam güclü yağış gözlənilir. Evdə qalmaq məsləhətdir." : "Heavy rain expected in the evening. Staying home is advised.",
      cloudy: isAz ? "Buludlu axşam. Evdə istirahət etmək üçün ideal." : "Cloudy evening. Perfect for relaxing at home.",
      stormy: isAz ? "Axşam fırtına davam edəcək. Pəncərələri bağlayın." : "Storm continues in the evening. Close your windows.",
      snowy: isAz ? "Axşam qar artacaq. Vaxtında evə qayıdın." : "Snow increases in the evening. Get home in time.",
      foggy: isAz ? "Axşam duman sıxlaşacaq. Avtomobil işıqlarını yandırın." : "Fog thickens in the evening. Turn on your car lights.",
    },
  };

  return {
    clothing,
    morningPlan: plans.morning[condition] || plans.morning.partly_cloudy,
    afternoonPlan: plans.afternoon[condition] || plans.afternoon.partly_cloudy,
    eveningPlan: plans.evening[condition] || plans.evening.partly_cloudy,
    warnings,
  };
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export type AssistantRole = "friend" | "official" | "expert" | "humor";

export function getMockChatResponse(
  message: string,
  role: AssistantRole,
  weather: CurrentWeather,
  lang: "az" | "en"
): string {
  const isAz = lang === "az";
  const { temp, condition, city } = weather;

  const responses: Record<AssistantRole, string[]> = {
    friend: isAz
      ? [
          `Ay dostum, ${city}-da hava indi ${temp}°C-dir, ${condition === "rainy" ? "yağış yağır, çətiri götür ha!" : "hava yaxşıdır, kənar çıxmaq olar!"}`,
          `Yəni sən ${temp} dərəcədə nə geyinəcəyini bilmirsən? Yüngül bir gödəkçə götür, lap əla olar!`,
          `Dostum, yarın hava dəyişəcək. Hazırlıqlı ol sakın!`,
        ]
      : [
          `Hey buddy! ${city} is ${temp}°C right now, ${condition === "rainy" ? "it's raining - grab an umbrella!" : "weather's nice - get outside!"}`,
          `You don't know what to wear at ${temp} degrees? Just grab a light jacket, you'll be fine!`,
          `Heads up! Weather's changing tomorrow. Be prepared!`,
        ],
    official: isAz
      ? [
          `${city} üzrə meteoroloji məlumat: Hazırda havanın temperaturu ${temp}°C-dir. ${condition === "rainy" ? "Yağıntı müşahidə edilir." : "Hava şəraiti sabitdir."}`,
          `Geyim tövsiyəsi: Cari temperatur şəraitinə uyğun olaraq orta çəkili geyim tövsiyə olunur.`,
          `Proqnoza əsasən sabah hava vəziyyəti dəyişəcəkdir. Xahiş edirik hazırlıqlı olasınız.`,
        ]
      : [
          `Meteorological data for ${city}: Current temperature is ${temp}°C. ${condition === "rainy" ? "Precipitation is observed." : "Weather conditions are stable."}`,
          `Clothing recommendation: Medium-weight clothing is advised for current temperature conditions.`,
          `According to forecasts, weather conditions will change tomorrow. Please be prepared.`,
        ],
    expert: isAz
      ? [
          `${city}-da cari atmosfer şəraiti: Temperatura ${temp}°C, ${condition === "rainy" ? "yağıntı rütubəti artırır" : "açıq hava şəraitdir"}. Barometrik təzyiq 1013 hPa səviyyəsindədir.`,
          `Bu temperaturda insan orqanizmi üçün optimal geyim katmanlaşması: alt geyim + orta qat + xarici qat.`,
          `Atmosfer sisteminin hərəkəti nəzərə alınmaqla, növbəti 48 saat ərzində hava vəziyyətinin dəyişməsi ehtimalı yüksəkdir.`,
        ]
      : [
          `Current atmospheric conditions in ${city}: Temperature ${temp}°C, ${condition === "rainy" ? "precipitation increasing humidity" : "clear atmospheric conditions"}. Barometric pressure at 1013 hPa.`,
          `Optimal clothing layering for human comfort at this temperature: base layer + mid layer + outer shell.`,
          `Given the movement of atmospheric systems, there's a high probability of weather changes within the next 48 hours.`,
        ],
    humor: isAz
      ? [
          `${temp} dərəcə?! Bu hava nə hava... Sanki Allah da qərara gəlibki "bügün insanları çaşdırım" 😄`,
          `${condition === "rainy" ? "Yağış yağır! Amma bilirsən nə yaxşısı var? Qoymaqlar çox yuyulur!" : "Günəşli hava! Əziz Günəş dostum bu gün də işə çıxıb!"}`,
          `Sabah hava dəyişəcək deyirlər. Hər gün deyirlər. Hər gün dəyişmir. Amma bu dəfə ciddi deyirlər!`,
        ]
      : [
          `${temp} degrees?! This weather can't make up its mind 😄 Classic!`,
          `${condition === "rainy" ? "It's raining! But hey, at least your car gets a free wash!" : "Sunny day! Our dear friend Mr. Sun decided to show up today!"}`,
          `They say weather changes tomorrow. They say that every day. It rarely does. But this time they sound serious!`,
        ],
  };

  const roleResponses = responses[role];
  return roleResponses[Math.floor(Math.random() * roleResponses.length)];
}
