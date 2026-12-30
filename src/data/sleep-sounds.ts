export type SleepSoundCategoryId = "all" | "nature" | "home" | "travel" | "baby" | "meditation";

export interface SleepSoundTrack {
  id: string;
  titleAr: string;
  subtitleAr: string;
  fileName: string;
  category: string;
  emoji: string;
  remoteURL?: string;
}

export interface SleepSoundCategoryItem {
  id: string;
  labelAr: string;
}

export interface SleepSoundPreset {
  id: string;
  nameAr: string;
  volumes: Record<string, number>;
}

export const SLEEP_SOUND_CATEGORIES: SleepSoundCategoryItem[] = [
  { id: "all", labelAr: "الكل (58)" },
  { id: "nature", labelAr: "الطبيعة والأمطار" },
  { id: "home", labelAr: "المنزل والنوستالجيا" },
  { id: "travel", labelAr: "السفر والمحركات" },
  { id: "baby", labelAr: "تهدئة الأطفال" },
  { id: "meditation", labelAr: "التأمل والضوضاء" },
];

export const SLEEP_SOUND_LIBRARY: SleepSoundTrack[] = [
  // الطبيعة والأمطار (19)
  { id: "rain", titleAr: "مطر هادئ", subtitleAr: "تسجيل مطر طبيعي متواصل", fileName: "rain.m4a", category: "nature", emoji: "🌧️" },
  { id: "rain_on_window", titleAr: "مطر على النافذة", subtitleAr: "قطرات ناعمة على زجاج الغرفة ليلاً", fileName: "rain_on_window.m4a", category: "nature", emoji: "🪟" },
  { id: "rain_on_tent", titleAr: "مطر على خيمة", subtitleAr: "إيقاع مطر دافئ فوق سقف الخيمة", fileName: "rain_on_tent.m4a", category: "nature", emoji: "⛺" },
  { id: "rain_on_tin_roof", titleAr: "مطر على سقف صفيح", subtitleAr: "نوستالجيا المطر الهادئ على السقف المعدني", fileName: "rain_on_tin_roof.m4a", category: "nature", emoji: "🌧️" },
  { id: "rain_on_leaves", titleAr: "مطر على ورق الشجر", subtitleAr: "قطرات ناعمة بين أوراق الغابة الخضراء", fileName: "rain_on_leaves.m4a", category: "nature", emoji: "🍃" },
  { id: "night_rain_street", titleAr: "مطر في شارع هادئ", subtitleAr: "همس مطر منتصف الليل من نافذة الغرفة", fileName: "night_rain_street.m4a", category: "nature", emoji: "🌃" },
  { id: "distant_rolling_thunder", titleAr: "رعد بعيد وعميق", subtitleAr: "هدير رعد بعيد دافئ بدون صواعق مفاجئة", fileName: "distant_rolling_thunder.m4a", category: "nature", emoji: "🌩️" },
  { id: "thunderstorm", titleAr: "رعد ومطر غزير", subtitleAr: "مطر متواصل مع رعد بعيد مريح", fileName: "thunderstorm.m4a", category: "nature", emoji: "⛈️" },
  { id: "ocean", titleAr: "أمواج البحر", subtitleAr: "مدّ وجزر حقيقي دافئ للشاطئ ليلاً", fileName: "ocean.m4a", category: "nature", emoji: "🌊" },
  { id: "ocean_from_cabin", titleAr: "البحر من داخل شاليه", subtitleAr: "أمواج مكتومة دافئة خلف جدار خشبي", fileName: "ocean_from_cabin.m4a", category: "nature", emoji: "🏡" },
  { id: "stream_water", titleAr: "جدول ماء جارٍ", subtitleAr: "خرير ماء عذب فوق حصى الغابة", fileName: "stream_water.m4a", category: "nature", emoji: "💧" },
  { id: "waterfall_soft", titleAr: "شلال ماء هادئ", subtitleAr: "تدفق شلال بعيد لعزل الضجيج بنعومة", fileName: "waterfall_soft.m4a", category: "nature", emoji: "🏞️" },
  { id: "courtyard_fountain", titleAr: "نافورة الفناء العربي", subtitleAr: "خرير نافورة حجرية هادئة في حديقة ليلية", fileName: "courtyard_fountain.m4a", category: "nature", emoji: "⛲" },
  { id: "night_crickets", titleAr: "صوت الليل والصراصير", subtitleAr: "سكون ليل ريفي مع صراصير هادئة", fileName: "night_crickets.m4a", category: "nature", emoji: "🌙" },
  { id: "forest_night", titleAr: "صوت الغابة ليلاً", subtitleAr: "نسيم هادئ بين أشجار الصنوبر ليلاً", fileName: "forest_night.m4a", category: "nature", emoji: "🌲" },
  { id: "lake_night_frogs", titleAr: "بحيرة الريف والضفادع", subtitleAr: "ليلة ريفية دافئة بجانب بحيرة هادئة", fileName: "lake_night_frogs.m4a", category: "nature", emoji: "🐸" },
  { id: "dawn_birds_breeze", titleAr: "نسيم الفجر والعصافير", subtitleAr: "هواء الصباح مع زقزقة عصافير بعيدة", fileName: "dawn_birds_breeze.m4a", category: "nature", emoji: "🐦" },
  { id: "desert_night_wind", titleAr: "نسيم الصحراء الليلي", subtitleAr: "هواء ليل ناعم فوق الرمال الهادئة", fileName: "desert_night_wind.m4a", category: "nature", emoji: "🏜️" },
  { id: "snow_wind", titleAr: "نسيم الشتاء الدافئ", subtitleAr: "رياح شتوية هادئة خلف نافذة الغرفة", fileName: "snow_wind.m4a", category: "nature", emoji: "🌨️" },

  // المنزل والنوستالجيا (19)
  { id: "egyptian_gas_burner", titleAr: "شعلة النار (طاسة الطعمية)", subtitleAr: "هدير شعلة الغاز المصرية الدافئ والعميق", fileName: "egyptian_gas_burner.m4a", category: "home", emoji: "🔥" },
  { id: "kerosene_stove", titleAr: "بابور الجاز", subtitleAr: "دفء الشعلة المضغوطة المستمر الحقيقي", fileName: "kerosene_stove.m4a", category: "home", emoji: "🪔" },
  { id: "auto_washer", titleAr: "الغسالة الأوتوماتيك", subtitleAr: "تدحرج حقيقي هادئ ومستمر للغسيل العميق", fileName: "auto_washer.m4a", category: "home", emoji: "🔄" },
  { id: "manual_washer", titleAr: "الغسالة العادية القديمة", subtitleAr: "تقليب مروحة سفلية وهدير موتور دافئ", fileName: "manual_washer.m4a", category: "home", emoji: "🧺" },
  { id: "twin_tub_wash", titleAr: "الغسالة الحوضين (غسيل)", subtitleAr: "دوران متناوب مع رش ماء هادئ ومريح", fileName: "twin_tub_wash.m4a", category: "home", emoji: "🫧" },
  { id: "twin_tub_spin", titleAr: "الغسالة الحوضين (عصّارة)", subtitleAr: "هدير ثابت ومنخفض لعزل الضجيج ليلاً", fileName: "twin_tub_spin.m4a", category: "home", emoji: "⚙️" },
  { id: "dishwasher_night", titleAr: "غسالة الأطباق الليلية", subtitleAr: "دورة غسيل هادئة ومكتومة خلف الباب", fileName: "dishwasher_night.m4a", category: "home", emoji: "🍽️" },
  { id: "fan", titleAr: "صوت المروحة", subtitleAr: "همهمة ناعمة وثابتة لمروحة الغرفة", fileName: "fan.m4a", category: "home", emoji: "🌀" },
  { id: "ceiling_fan", titleAr: "مروحة السقف", subtitleAr: "إيقاع هواء هادئ ودافئ في غرفة النوم", fileName: "ceiling_fan.m4a", category: "home", emoji: "🌬️" },
  { id: "ac_hum", titleAr: "صوت التكييف", subtitleAr: "نسيم بارد ثابت مع رنين الضاغط الهادئ", fileName: "ac_hum.m4a", category: "home", emoji: "❄️" },
  { id: "space_heater", titleAr: "الدفاية الكهربائية", subtitleAr: "هواء شتوي دافئ وهمهمة ناعمة للنوم", fileName: "space_heater.m4a", category: "home", emoji: "🌡️" },
  { id: "exhaust_hood", titleAr: "شفّاط المطبخ الهادئ", subtitleAr: "همهمة مستمرة لعزل الضجيج وتهدئة الأعصاب", fileName: "exhaust_hood.m4a", category: "home", emoji: "💨" },
  { id: "fireplace", titleAr: "نار المدفأة الدافئة", subtitleAr: "دفء الحطب وفرقعة طبيعية ناعمة", fileName: "fireplace.m4a", category: "home", emoji: "🪵" },
  { id: "kettle_simmer", titleAr: "براد الشاي الهادئ", subtitleAr: "غليان خافت دافئ على نار هادئة شتاءً", fileName: "kettle_simmer.m4a", category: "home", emoji: "🫖" },
  { id: "fridge_hum", titleAr: "همهمة الثلاجة ليلاً", subtitleAr: "سكون المنزل الليلي مع طنين دافئ خافت", fileName: "fridge_hum.m4a", category: "home", emoji: "🧊" },
  { id: "pc_fan_hum", titleAr: "مروحة المكتب للتركيز", subtitleAr: "همهمة كمبيوتر ناعمة للمذاكرة والعمل", fileName: "pc_fan_hum.m4a", category: "home", emoji: "💻" },
  { id: "page_turning_study", titleAr: "مذاكرة وتقليب الصفحات", subtitleAr: "تقليب أوراق وكتابة قلم رصاص هادئة", fileName: "page_turning_study.m4a", category: "home", emoji: "📖" },
  { id: "cat_purring", titleAr: "خرخرة قطة هادئة", subtitleAr: "صوت دافئ حنون يخفض التوتر قبل النوم", fileName: "cat_purring.m4a", category: "home", emoji: "🐱" },
  { id: "clock_ticking", titleAr: "دقات ساعة خشبية", subtitleAr: "إيقاع بطيء مريح للتركيز والنوم الهادئ", fileName: "clock_ticking.m4a", category: "home", emoji: "🕰️" },

  // السفر والمحركات (7)
  { id: "train", titleAr: "قطار القضبان القديمة", subtitleAr: "إيقاع سكة الحديد الحقيقي الدافئ بدون صافرة", fileName: "train.m4a", category: "travel", emoji: "🚆" },
  { id: "night_bus_highway", titleAr: "أتوبيس سفر ليلي", subtitleAr: "هدير طريق سريع هادئ للنوم العميق", fileName: "night_bus_highway.m4a", category: "travel", emoji: "🚌" },
  { id: "airplane_cabin", titleAr: "مقصورة الطائرة", subtitleAr: "هدير رحلة ليلية مستقرة فوق السحاب", fileName: "airplane_cabin.m4a", category: "travel", emoji: "✈️" },
  { id: "ship_engine", titleAr: "محرك السفينة", subtitleAr: "رنين عميق وسط البحر الهادئ ليلاً", fileName: "ship_engine.m4a", category: "travel", emoji: "🚢" },
  { id: "wooden_sailboat_creak", titleAr: "قارب خشبي في البحر", subtitleAr: "تمايل هادئ فوق الماء مع همس الخشب", fileName: "wooden_sailboat_creak.m4a", category: "travel", emoji: "⛵" },
  { id: "car_rain", titleAr: "سيارة تحت المطر", subtitleAr: "صوت الطريق الدافئ مع مطر على الزجاج", fileName: "car_rain.m4a", category: "travel", emoji: "🚗" },
  { id: "car_idle", titleAr: "محرك سيارة متوقفة", subtitleAr: "هدير هادئ ومستقر لتنويم الأطفال", fileName: "car_idle.m4a", category: "travel", emoji: "🚙" },

  // تهدئة الرضّع والأطفال (6)
  { id: "baby_shushing", titleAr: "صوت «شـشـشـش» للرضّع", subtitleAr: "إيقاع تهدئة ناعم ومجرّب لنوم الأطفال", fileName: "baby_shushing.m4a", category: "baby", emoji: "🤱" },
  { id: "womb_heartbeat", titleAr: "نبض هادئ للأطفال", subtitleAr: "نبض دافئ ناعم لتهدئة الرضّع والاسترخاء", fileName: "womb_heartbeat.m4a", category: "baby", emoji: "💓" },
  { id: "lullaby_music_box", titleAr: "صندوق موسيقى ناعم", subtitleAr: "نغمة خشبية هادئة بطيئة لنوم عميق", fileName: "lullaby_music_box.m4a", category: "baby", emoji: "🎼" },
  { id: "hair_dryer", titleAr: "مجفف الشعر الدافئ", subtitleAr: "تدفق هواء ناعم لعزل الضجيج وتهدئة الأطفال", fileName: "hair_dryer.m4a", category: "baby", emoji: "💨" },
  { id: "vacuum_cleaner", titleAr: "المكنسة الكهربائية", subtitleAr: "همهمة ناعمة من غرفة مجاورة لتنويم عميق", fileName: "vacuum_cleaner.m4a", category: "baby", emoji: "🧹" },
  { id: "warm_shower", titleAr: "الدُش الدافئ الهادئ", subtitleAr: "تدفق ماء الاستحمام المريح خلف الباب", fileName: "warm_shower.m4a", category: "baby", emoji: "🚿" },

  // التأمل والفضاء والضوضاء (7)
  { id: "chinese_flute", titleAr: "الناي الصيني الهادئ", subtitleAr: "ألحان ناي البامبو البطئية للتأمل والنوم", fileName: "chinese_flute.m4a", category: "meditation", emoji: "🪈" },
  { id: "deep_space_drone", titleAr: "همهمة الفضاء العميق", subtitleAr: "أجواء كونية دافئة للرصد الليلي والنوم", fileName: "deep_space_drone.m4a", category: "meditation", emoji: "🌌" },
  { id: "tibetan_singing_bowls", titleAr: "أوعية التبت الصوتية", subtitleAr: "رنين تأملي عميق لتمارين التنفس 4-7-8", fileName: "tibetan_singing_bowls.m4a", category: "meditation", emoji: "🔔" },
  { id: "bamboo_wind_chimes", titleAr: "أجراس الرياح الخشبية", subtitleAr: "طرقات بامبو ناعمة مع نسيم المساء", fileName: "bamboo_wind_chimes.m4a", category: "meditation", emoji: "🎋" },
  { id: "white_noise", titleAr: "الضوضاء البيضاء", subtitleAr: "عزل ناعم للضجيج الخارجي", fileName: "white_noise.m4a", category: "meditation", emoji: "〰️" },
  { id: "pink_noise", titleAr: "الضوضاء الوردية", subtitleAr: "ترددات متوازنة للنوم العميق", fileName: "pink_noise.m4a", category: "meditation", emoji: "🎵" },
  { id: "brown_noise", titleAr: "الضوضاء البنية", subtitleAr: "عمق صوتي فائق لهدوء الأعصاب", fileName: "brown_noise.m4a", category: "meditation", emoji: "🔊" },
];

export const SLEEP_SOUND_PRESETS: SleepSoundPreset[] = [
  { id: "burner-tin", nameAr: "شعلة النار ومطر الصفيح", volumes: { egyptian_gas_burner: 0.58, rain_on_tin_roof: 0.42 } },
  { id: "flute-window", nameAr: "الناي الصيني والمطر", volumes: { chinese_flute: 0.52, rain_on_window: 0.45 } },
  { id: "washer-rain", nameAr: "الغسالة الأوتوماتيك والمطر", volumes: { auto_washer: 0.6, rain: 0.4 } },
  { id: "window-ocean", nameAr: "مطر النافذة والبحر", volumes: { rain_on_window: 0.55, ocean: 0.45 } },
  { id: "twintub-ceiling", nameAr: "غسالة حوضين ومروحة سقف", volumes: { twin_tub_wash: 0.55, ceiling_fan: 0.45 } },
  { id: "stove-snow", nameAr: "دفء بابور الجاز والشتاء", volumes: { kerosene_stove: 0.58, snow_wind: 0.42 } },
  { id: "manual-ac", nameAr: "غسالة قديمة وتكييف", volumes: { manual_washer: 0.55, ac_hum: 0.45 } },
  { id: "baby-shush", nameAr: "تهدئة الرضّع (شـشـش + نبض)", volumes: { baby_shushing: 0.55, womb_heartbeat: 0.45 } },
  { id: "space-bowls", nameAr: "الفضاء العميق وأوعية التبت", volumes: { deep_space_drone: 0.55, tibetan_singing_bowls: 0.45 } },
  { id: "bus-rain", nameAr: "أتوبيس ليلي ومطر خفيف", volumes: { night_bus_highway: 0.6, rain_on_window: 0.35 } },
  { id: "cat-fire", nameAr: "خرخرة القطة والمدفأة", volumes: { cat_purring: 0.58, fireplace: 0.42 } },
  { id: "tent-forest", nameAr: "خيمة تحت المطر والغابة", volumes: { rain_on_tent: 0.6, forest_night: 0.4 } },
];
