/**
 * Falak Real Astronomical Ephemeris & Arabic Utility Engine
 * Computes real lunar phases, approximate ecliptic planetary longitudes,
 * Hijri/Gregorian dates, birth charts (Sun, Rising, Chinese), and Arabic search normalization.
 */

export interface PlanetPosition {
  id: string;
  nameAr: string;
  symbol: string;
  longitude: number; // 0 - 360 ecliptic degrees
  signIndex: number; // 0 (Aries) .. 11 (Pisces)
  signSlug: string;
  signNameAr: string;
  degreeInSign: number;
  retrograde: boolean;
  orbitRadius: number;
}

export interface LunarTelemetry {
  phaseRatio: number; // 0..1
  illuminationPct: number; // 0..100
  ageDays: number; // 0..29.53
  phaseNameAr: string;
  moonSignSlug: string;
  moonSignNameAr: string;
  moonDegree: number;
  energyAdviceAr: string;
}

export interface GoldenWindow {
  label: string;
  range: string;
  focus: string;
  intensity: number;
}

const SIGN_SLUGS = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
] as const;

const SIGN_NAMES_AR = [
  "الحمل",
  "الثور",
  "الجوزاء",
  "السرطان",
  "الأسد",
  "العذراء",
  "الميزان",
  "العقرب",
  "القوس",
  "الجدي",
  "الدلو",
  "الحوت",
] as const;

export function normalizeLongitude(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

/** Days since J2000.0 epoch (2000-01-01T12:00:00Z) */
export function daysSinceJ2000(date: Date): number {
  const j2000 = Date.UTC(2000, 0, 1, 12, 0, 0);
  return (date.getTime() - j2000) / 86400000;
}

/**
 * Computes approximate geocentric ecliptic longitudes for major bodies
 * suitable for live astrological observatory wheels and transit readouts.
 */
export function getPlanetaryPositions(dateInput: Date | string = new Date()): PlanetPosition[] {
  const date = typeof dateInput === "string" ? new Date(`${dateInput}T12:00:00Z`) : dateInput;
  const d = daysSinceJ2000(date);

  // Mean longitudes + first-order equation of center approximations
  const sunMean = normalizeLongitude(280.460 + 0.9856474 * d);
  const sunAnom = ((357.528 + 0.9856003 * d) * Math.PI) / 180;
  const sunLon = normalizeLongitude(sunMean + 1.915 * Math.sin(sunAnom) + 0.02 * Math.sin(2 * sunAnom));

  const moonMean = normalizeLongitude(218.316 + 13.176396 * d);
  const moonAnom = ((134.963 + 13.064993 * d) * Math.PI) / 180;
  const moonLon = normalizeLongitude(moonMean + 6.289 * Math.sin(moonAnom));

  // Inner & outer planets approximate geocentric longitudes
  const mercAngle = ((174.7948 + 4.09233445 * d) * Math.PI) / 180;
  const mercLon = normalizeLongitude(sunLon + 22.8 * Math.sin(mercAngle - (sunMean * Math.PI) / 180));
  const mercRetro = Math.cos(mercAngle - (sunMean * Math.PI) / 180) < -0.68;

  const venusAngle = ((50.4161 + 1.60213034 * d) * Math.PI) / 180;
  const venusLon = normalizeLongitude(sunLon + 44.5 * Math.sin(venusAngle - (sunMean * Math.PI) / 180));
  const venusRetro = Math.cos(venusAngle - (sunMean * Math.PI) / 180) < -0.82;

  const marsMean = normalizeLongitude(19.373 + 0.52402068 * d);
  const marsLon = normalizeLongitude(marsMean + 10.6 * Math.sin(((marsMean - sunLon) * Math.PI) / 180));
  const marsRetro = Math.cos(((marsMean - sunLon) * Math.PI) / 180) < -0.85;

  const jupMean = normalizeLongitude(20.02 + 0.08308529 * d);
  const jupLon = normalizeLongitude(jupMean + 5.5 * Math.sin(((jupMean - sunLon) * Math.PI) / 180));
  const jupRetro = Math.cos(((jupMean - sunLon) * Math.PI) / 180) < -0.58;

  const satMean = normalizeLongitude(317.02 + 0.03344414 * d);
  const satLon = normalizeLongitude(satMean + 6.4 * Math.sin(((satMean - sunLon) * Math.PI) / 180));
  const satRetro = Math.cos(((satMean - sunLon) * Math.PI) / 180) < -0.55;

  const raw = [
    { id: "sun", nameAr: "الشمس", symbol: "☉", longitude: sunLon, retrograde: false, orbitRadius: 72 },
    { id: "moon", nameAr: "القمر", symbol: "☽", longitude: moonLon, retrograde: false, orbitRadius: 90 },
    { id: "mercury", nameAr: "عطارد", symbol: "☿", longitude: mercLon, retrograde: mercRetro, orbitRadius: 106 },
    { id: "venus", nameAr: "الزهرة", symbol: "♀", longitude: venusLon, retrograde: venusRetro, orbitRadius: 122 },
    { id: "mars", nameAr: "المريخ", symbol: "♂", longitude: marsLon, retrograde: marsRetro, orbitRadius: 138 },
    { id: "jupiter", nameAr: "المشتري", symbol: "♃", longitude: jupLon, retrograde: jupRetro, orbitRadius: 152 },
    { id: "saturn", nameAr: "زحل", symbol: "♄", longitude: satLon, retrograde: satRetro, orbitRadius: 165 },
  ];

  return raw.map((p) => {
    const signIndex = Math.floor(p.longitude / 30) % 12;
    const degreeInSign = Math.floor(p.longitude % 30);
    return {
      ...p,
      signIndex,
      signSlug: SIGN_SLUGS[signIndex],
      signNameAr: SIGN_NAMES_AR[signIndex],
      degreeInSign,
    };
  });
}

/** Real synodic lunar phase & telemetry */
export function getLunarTelemetry(dateInput: Date | string = new Date()): LunarTelemetry {
  const date = typeof dateInput === "string" ? new Date(`${dateInput}T12:00:00Z`) : dateInput;
  const synodicMonth = 29.53058867;
  // Reference known New Moon: 2000-01-06T18:14:00Z
  const refNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const diffDays = (date.getTime() - refNewMoon) / 86400000;
  const ageDays = ((diffDays % synodicMonth) + synodicMonth) % synodicMonth;
  const phaseRatio = ageDays / synodicMonth;
  const illuminationPct = Math.round(((1 - Math.cos(phaseRatio * 2 * Math.PI)) / 2) * 100);

  let phaseNameAr = "الهلال المتزايد";
  let energyAdviceAr = "وقت مثالي لإطلاق النوايا والخطوات العملية الجديدة بهدوء وثقة.";

  if (phaseRatio < 0.04 || phaseRatio >= 0.96) {
    phaseNameAr = "المحاق (قمر جديد)";
    energyAdviceAr = "بداية دورة فلكية جديدة؛ ركّز على التخطيط الصامت وإعادة ترتيب أولوياتك.";
  } else if (phaseRatio < 0.22) {
    phaseNameAr = "الهلال المتزايد";
    energyAdviceAr = "طاقة نمو متصاعدة تدعم المبادرات المهنية وبناء جسور التواصل الجديدة.";
  } else if (phaseRatio < 0.28) {
    phaseNameAr = "التربيع الأول";
    energyAdviceAr = "لحظة حسم واتخاذ قرارات شجاعة وتجاوز التردد أمام الفرص الواضحة.";
  } else if (phaseRatio < 0.47) {
    phaseNameAr = "الأحدب المتزايد";
    energyAdviceAr = "مرحلة صقل التفاصيل وتحسين المشاريع القائمة قبل قطف الثمار.";
  } else if (phaseRatio < 0.53) {
    phaseNameAr = "البدر المكتمل";
    energyAdviceAr = "ذروة الوضوح العاطفي والكشف؛ راقب مشاعرك واحتفل بالإنجازات المكتملة.";
  } else if (phaseRatio < 0.72) {
    phaseNameAr = "الأحدب المتناقص";
    energyAdviceAr = "وقت الامتنان ومشاركة الخبرة وإعادة تقييم التزاماتك المالية والشخصية.";
  } else if (phaseRatio < 0.78) {
    phaseNameAr = "التربيع الأخير";
    energyAdviceAr = "تخلّص مما يستنزف طاقتك وأغلق الملفات المؤجلة بحكمة ومرونة.";
  } else {
    phaseNameAr = "الهلال المتناقص";
    energyAdviceAr = "استعد للراحة الذهنية، والتأمل، واستعادة صفاء الحدس قبل الدورة القادمة.";
  }

  const planets = getPlanetaryPositions(date);
  const moon = planets.find((p) => p.id === "moon")!;

  return {
    phaseRatio,
    illuminationPct,
    ageDays: Number(ageDays.toFixed(1)),
    phaseNameAr,
    moonSignSlug: moon.signSlug,
    moonSignNameAr: moon.signNameAr,
    moonDegree: moon.degreeInSign,
    energyAdviceAr,
  };
}

export function getArabicDates(dateInput: Date | string = new Date()) {
  const isIsoString = typeof dateInput === "string";
  const date = isIsoString ? new Date(`${dateInput}T12:00:00Z`) : dateInput;
  const tz = isIsoString ? "UTC" : "Africa/Cairo";
  let iso = "";

  if (isIsoString) {
    iso = dateInput;
  } else {
    try {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Cairo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(date);
      const getPart = (t: string) => parts.find((p) => p.type === t)?.value || "01";
      iso = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
    } catch {
      iso = date.toISOString().slice(0, 10);
    }
  }

  let gregorian = iso;
  let hijri = "";
  let weekday = "";

  try {
    gregorian = new Intl.DateTimeFormat("ar-EG", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: tz,
    }).format(date);
    weekday = new Intl.DateTimeFormat("ar-EG", { weekday: "long", timeZone: tz }).format(date);
  } catch {
    gregorian = iso;
  }

  try {
    hijri = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: tz,
    }).format(date);
  } catch {
    try {
      hijri = new Intl.DateTimeFormat("ar-SA-u-ca-islamic", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: tz,
      }).format(date);
    } catch {
      hijri = "";
    }
  }

  return { iso, gregorian, hijri, weekday };
}

export function getGoldenWindows(signIndex: number, dateIso: string): GoldenWindow[] {
  let hash = signIndex * 31;
  for (let i = 0; i < dateIso.length; i++) {
    hash = (hash * 33 + dateIso.charCodeAt(i)) % 10000;
  }
  const morningStart = 9 + (hash % 2);
  const afternoonStart = 14 + ((hash >> 2) % 3);
  const eveningStart = 19 + ((hash >> 4) % 3);

  return [
    {
      label: "ذروة القرار المهني",
      range: `${String(morningStart).padStart(2, "0")}:15 – ${String(morningStart + 1).padStart(2, "0")}:45`,
      focus: "اجتماعات، تفاوض مالي، وتوقيع اتفاقيات",
      intensity: 84 + (hash % 14),
    },
    {
      label: "نافذة الإبداع والتواصل",
      range: `${String(afternoonStart).padStart(2, "0")}:00 – ${String(afternoonStart + 1).padStart(2, "0")}:30`,
      focus: "طرح أفكار جديدة وحل الخلافات العالقة",
      intensity: 76 + ((hash >> 1) % 18),
    },
    {
      label: "ساعات الصفاء العاطفي",
      range: `${String(eveningStart).padStart(2, "0")}:30 – ${String(eveningStart + 2).padStart(2, "0")}:00`,
      focus: "تقارب وجداني، مصارحة هادئة، وتجديد طاقة",
      intensity: 80 + ((hash >> 3) % 17),
    },
  ];
}

/** Sun sign from month (1-12) and day (1-31) */
export function getSunSignFromDate(month: number, day: number): {
  slug: string;
  nameAr: string;
  index: number;
} {
  const cutoffs = [
    { m: 1, d: 20, idx: 10 }, // Aquarius
    { m: 2, d: 19, idx: 11 }, // Pisces
    { m: 3, d: 21, idx: 0 },  // Aries
    { m: 4, d: 20, idx: 1 },  // Taurus
    { m: 5, d: 21, idx: 2 },  // Gemini
    { m: 6, d: 21, idx: 3 },  // Cancer
    { m: 7, d: 23, idx: 4 },  // Leo
    { m: 8, d: 23, idx: 5 },  // Virgo
    { m: 9, d: 23, idx: 6 },  // Libra
    { m: 10, d: 23, idx: 7 }, // Scorpio
    { m: 11, d: 22, idx: 8 }, // Sagittarius
    { m: 12, d: 22, idx: 9 }, // Capricorn
  ];

  const prevIndices = [9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8];
  const entry = cutoffs[month - 1] || cutoffs[0];
  const index = day >= entry.d ? entry.idx : prevIndices[month - 1];
  return {
    slug: SIGN_SLUGS[index],
    nameAr: SIGN_NAMES_AR[index],
    index,
  };
}

/** Approximate Rising Sign (البرج الطالع) from Sun Sign + Birth Hour (0-23) + Longitude offset */
export function getRisingSign(sunIndex: number, birthHour: number, cityLngOffsetHours = 2): {
  slug: string;
  nameAr: string;
  index: number;
} {
  // Sunrise (~6:00 AM local solar time) places Ascendant at Sun Sign; shifts ~1 sign every 2 hours
  const solarHour = (birthHour + (cityLngOffsetHours - 2) * 0.25 + 24) % 24;
  const shift = Math.floor(((solarHour - 6 + 24) % 24) / 2);
  const index = (sunIndex + shift) % 12;
  return {
    slug: SIGN_SLUGS[index],
    nameAr: SIGN_NAMES_AR[index],
    index,
  };
}

/** Chinese Zodiac & Element from birth year */
export function getChineseZodiac(year: number): {
  animalAr: string;
  elementAr: string;
  traitSummaryAr: string;
} {
  const animals = [
    { name: "الفأر", trait: "ذكاء فطري، سرعة بديهة، وقدرة عالية على اغتنام الفرص." },
    { name: "الثور", trait: "إصرار هادئ، موثوقية نادرة، وبناء مستقر طويل الأمد." },
    { name: "النمر", trait: "شجاعة قيادية، حضور طاغٍ، وروح مغامرة لا تعرف التراجع." },
    { name: "الأرنب", trait: "ذوق رفيع، دبلوماسية ساحرة، وحس فني مرهف." },
    { name: "التنين", trait: "كاريزما استثنائية، طموح كبير، وإلهام متواصل لمن حوله." },
    { name: "الأفعى", trait: "حكمة عميقة، حدس ثاقب، وجاذبية غامضة متزنة." },
    { name: "الحصان", trait: "حيوية متقدة، استقلالية، وشغف بالحرية والتجديد." },
    { name: "الماعز", trait: "رقة وجدانية، خيال خصب، وولاء صادق للعائلة والفن." },
    { name: "القرد", trait: "براعة ابتكارية، مرونة ذهنية، وروح مرحة تحل أعقد المشكلات." },
    { name: "الديك", trait: "دقة تنظيمية، صراحة جريئة، وأناقة لافتة في التفاصيل." },
    { name: "الكلب", trait: "وفاء مطلق، حس عالٍ بالعدالة، وحماية مخلصة للأحباء." },
    { name: "الخنزير", trait: "كرم فطري، قلب واسع، وقدرة على الاستمتاع بجمال الحياة." },
  ];
  const elements = ["المعدن", "المعدن", "الماء", "الماء", "الخشب", "الخشب", "النار", "النار", "الأرض", "الأرض"];
  const idx = ((year - 1900) % 12 + 12) % 12;
  const elIdx = ((year % 10) + 10) % 10;
  return {
    animalAr: animals[idx].name,
    elementAr: elements[elIdx],
    traitSummaryAr: animals[idx].trait,
  };
}

/** Numerology Life Path Number (رقم مسار الحياة) */
export function getLifePathNumber(year: number, month: number, day: number): {
  number: number;
  meaningAr: string;
} {
  const digits = `${year}${month}${day}`.split("").map(Number);
  let sum = digits.reduce((a, b) => a + b, 0);
  while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
    sum = String(sum)
      .split("")
      .map(Number)
      .reduce((a, b) => a + b, 0);
  }
  const meanings: Record<number, string> = {
    1: "القيادة والريادة — شخصية مستقلة تفتح مسارات جديدة وتصنع بصمتها الخاصة.",
    2: "التناغم والدبلوماسية — حس إنساني مرهف يبرع في الشراكات وبناء السلام.",
    3: "الإبداع والتعبير — حضور مشرق، موهبة في الكلام والفن، وتفاؤل معدٍ.",
    4: "البناء والانضباط — عقلية منهجية تحوّل الأحلام إلى إنجازات راسخة.",
    5: "الحرية والتجديد — روح شغوفة بالسفر والمعرفة والتطور السريع.",
    6: "الرعاية والجمال — قلب مسؤول يقدّس الاستقرار العائلي والذوق الرفيع.",
    7: "الحكمة والبحث العميق — عقل تحليلي وحدس فلسفي يرى ما وراء الظاهر.",
    8: "القوة والإنجاز المادي — طموح إداري ومالي وقدرة على قيادة المشاريع الكبرى.",
    9: "الإنسانية والإلهام — رؤية شمولية وعطاء نبيل يترك أثراً ممتداً.",
    11: "الرقم الماستر 11 (البصيرة والإلهام) — حدس استثنائي ورسالة إبداعية متفردة.",
    22: "الرقم الماستر 22 (المعماري الأعظم) — قدرة نادرة على بناء إمبراطوريات واقعية.",
    33: "الرقم الماستر 33 (المعلّم الملهم) — حكمة وقيادة وجدانية رفيعة.",
  };
  return { number: sum, meaningAr: meanings[sum] || meanings[7] };
}

/** Arabic text normalization for ultra-accurate search across 100K+ dreams & articles */
export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "") // Remove Tashkeel/diacritics
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\u0600-\u06FFa-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
