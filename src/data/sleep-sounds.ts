export type SleepSoundCategoryId = "all" | "nature" | "home" | "travel" | "noise";

export interface SleepSoundTrack {
  id: string;
  titleAr: string;
  subtitleAr: string;
  fileName: string;
  category: Exclude<SleepSoundCategoryId, "all">;
  emoji: string;
}

export interface SleepSoundPreset {
  id: string;
  nameAr: string;
  volumes: Record<string, number>;
}

export const SLEEP_SOUND_CATEGORIES: Array<{ id: SleepSoundCategoryId; labelAr: string }> = [
  { id: "all", labelAr: "الكل (20)" },
  { id: "nature", labelAr: "الطبيعة والليل" },
  { id: "home", labelAr: "المنزل والدفء" },
  { id: "travel", labelAr: "السفر والمحركات" },
  { id: "noise", labelAr: "ضوضاء النوم" },
];

export const SLEEP_SOUND_LIBRARY: SleepSoundTrack[] = [
  // الطبيعة والليل (6)
  { id: "rain", titleAr: "مطر هادئ", subtitleAr: "تسجيل مطر طبيعي متواصل", fileName: "rain.m4a", category: "nature", emoji: "🌧️" },
  { id: "ocean", titleAr: "أمواج البحر", subtitleAr: "مدّ وجزر دافئ للشاطئ", fileName: "ocean.m4a", category: "nature", emoji: "🌊" },
  { id: "night_crickets", titleAr: "صوت الليل", subtitleAr: "سكون ليل صيفي مع صراصير هادئة", fileName: "night_crickets.m4a", category: "nature", emoji: "🌙" },
  { id: "forest_night", titleAr: "صوت الغابة", subtitleAr: "نسيم هادئ بين أوراق الشجر", fileName: "forest_night.m4a", category: "nature", emoji: "🌲" },
  { id: "thunderstorm", titleAr: "رعد ومطر غزير", subtitleAr: "مطر متواصل مع رعد بعيد مريح", fileName: "thunderstorm.m4a", category: "nature", emoji: "⛈️" },
  { id: "stream_water", titleAr: "جدول ماء جارٍ", subtitleAr: "خرير ماء عذب متدفق بهدوء", fileName: "stream_water.m4a", category: "nature", emoji: "💧" },

  // المنزل والدفء (7)
  { id: "fan", titleAr: "صوت المروحة", subtitleAr: "همهمة ناعمة وثابتة للنوم", fileName: "fan.m4a", category: "home", emoji: "🌀" },
  { id: "manual_washer", titleAr: "الغسالة اليدوية", subtitleAr: "دوران متناوب إيقاعي مع همهمة دافئة", fileName: "manual_washer.m4a", category: "home", emoji: "🫧" },
  { id: "auto_washer", titleAr: "الغسالة الأوتوماتيك", subtitleAr: "تدحرج هادئ ومستمر للغسيل العميق", fileName: "auto_washer.m4a", category: "home", emoji: "🔄" },
  { id: "kerosene_stove", titleAr: "بابور الجاز", subtitleAr: "دفء الشعلة المضغوطة المستمر", fileName: "kerosene_stove.m4a", category: "home", emoji: "🔥" },
  { id: "fireplace", titleAr: "نار المدفأة", subtitleAr: "دفء الحطب وفرقعة طبيعية هادئة", fileName: "fireplace.m4a", category: "home", emoji: "🪵" },
  { id: "ac_hum", titleAr: "صوت التكييف", subtitleAr: "نسيم بارد ثابت مع رنين الضاغط", fileName: "ac_hum.m4a", category: "home", emoji: "❄️" },
  { id: "hair_dryer", titleAr: "مجفف الشعر الدافئ", subtitleAr: "تدفق هواء متوازن لعزل الضجيج", fileName: "hair_dryer.m4a", category: "home", emoji: "💨" },

  // السفر والمحركات (4)
  { id: "train", titleAr: "صوت القطار", subtitleAr: "إيقاع رحلة السكة الليلية", fileName: "train.m4a", category: "travel", emoji: "🚆" },
  { id: "ship_engine", titleAr: "محرك السفينة", subtitleAr: "رنين عميق وسط البحر الهادئ", fileName: "ship_engine.m4a", category: "travel", emoji: "🚢" },
  { id: "airplane_cabin", titleAr: "مقصورة الطائرة", subtitleAr: "هدير رحلة ليلية مستقرة فوق السحاب", fileName: "airplane_cabin.m4a", category: "travel", emoji: "✈️" },
  { id: "car_rain", titleAr: "سيارة تحت المطر", subtitleAr: "صوت الطريق الدافئ مع مطر على الزجاج", fileName: "car_rain.m4a", category: "travel", emoji: "🚗" },

  // ضوضاء النوم (3)
  { id: "white_noise", titleAr: "الضوضاء البيضاء", subtitleAr: "عزل ناعم للضجيج الخارجي", fileName: "white_noise.m4a", category: "noise", emoji: "〰️" },
  { id: "pink_noise", titleAr: "الضوضاء الوردية", subtitleAr: "ترددات متوازنة للنوم العميق", fileName: "pink_noise.m4a", category: "noise", emoji: "🎵" },
  { id: "brown_noise", titleAr: "الضوضاء البنية", subtitleAr: "عمق صوتي فائق لهدوء الأعصاب", fileName: "brown_noise.m4a", category: "noise", emoji: "🔊" },
];

export const SLEEP_SOUND_PRESETS: SleepSoundPreset[] = [
  { id: "rain-ocean", nameAr: "ليلة مطر وبحر", volumes: { rain: 0.55, ocean: 0.45 } },
  { id: "night-fan", nameAr: "سكون الليل والمروحة", volumes: { night_crickets: 0.55, fan: 0.45 } },
  { id: "stove-rain", nameAr: "دفء بابور الجاز والمطر", volumes: { kerosene_stove: 0.6, rain: 0.4 } },
  { id: "washer-rain", nameAr: "هدوء الغسالة والمطر", volumes: { auto_washer: 0.6, rain: 0.35 } },
  { id: "forest-night", nameAr: "نوم الغابة والليل", volumes: { forest_night: 0.55, night_crickets: 0.45 } },
  { id: "storm-fire", nameAr: "عاصفة رعدية دافئة", volumes: { thunderstorm: 0.65, fireplace: 0.35 } },
  { id: "plane-brown", nameAr: "رحلة الطائرة الليلية", volumes: { airplane_cabin: 0.65, brown_noise: 0.35 } },
  { id: "manual-ac", nameAr: "غسالة يدوية وتكييف", volumes: { manual_washer: 0.55, ac_hum: 0.45 } },
];
