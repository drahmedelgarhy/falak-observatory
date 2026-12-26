import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { getDeepSignGuide } from "@/data/zodiac-deep-guides";
import { JsonLd } from "@/components/JsonLd";
import { ProArticleReaderBar } from "@/components/ProArticleReaderBar";
import { NatalChartWheel } from "@/components/NatalChartWheel";
import { buildBreadcrumbNode, buildFaqNode, buildWebPageNode } from "@/lib/seo-geo-aeo";

export const metadata: Metadata = {
  title: {
    absolute: `الخريطة الفلكية الكاملة (خريطة الميلاد 360° والبيوت الـ 12) | ${BRAND_NAME_AR}`,
  },
  description:
    "ارسم خريطتك الفلكية الكاملة 360° مجاناً: احسب برجك الطالع (AC)، البرج القمري، البيوت الـ 12، مواقع الكواكب السبعة، والزوايا الهندسية.",
  keywords: [
    "الخريطة الفلكية",
    "خريطة الميلاد الفلكية",
    "حساب البرج الطالع",
    "كيف اعرف برجي الطالع",
    "البرج القمري",
    "البيوت الفلكية ال 12",
    "تفسير الخريطة الفلكية",
    "مواقع الكواكب وقت الميلاد",
    "طالع الأبراج",
  ],
  alternates: {
    canonical: `${SITE_URL}/birth-chart/`,
  },
};

const HOUSES_GUIDE = [
  { num: "البيت الأول (I) — الطالع AC", focus: "الهوية والانطباع الأول والمظهر", desc: "يمثل بوابة الخريطة الفلكية؛ يوضح كيف يراك الناس في اللقاء الأول، وطريقتك التلقائية في المبادرة والتعامل مع البدايات الجديدة." },
  { num: "البيت الثاني (II)", focus: "القيم والموارد والاستقرار المالي", desc: "يعبّر عن علاقتك بالموارد المادية، تقديرك لذاتك، وأسلوبك في الادخار وبناء الأمان العملي على المدى الطويل." },
  { num: "البيت الثالث (III)", focus: "التفكير والتواصل والتعلّم اليومي", desc: "يشير إلى طريقة حديثك وكتابتك، سرعة استيعابك للمعلومات، وعلاقتك بالمحيط القريب والإخوة والجيران." },
  { num: "البيت الرابع (IV) — وتد الأرض IC", focus: "الجذور والأسرة والسكينة الداخلية", desc: "يرمز إلى البيئة المنزلية التي تشعر فيها بالطمأنينة، والروابط العائلية العميقة، وذكريات الطفولة والانتماء." },
  { num: "البيت الخامس (V)", focus: "الإبداع والبهجة والتعبير الشخصي", desc: "يرتبط بالهوايات والفنون، وروح المرح والرومانسية، والقدرة على ابتكار أفكار تحمل بصمتك الشخصية الخاصة." },
  { num: "البيت السادس (VI)", focus: "العمل اليومي والعادات والتنظيم", desc: "يعكس روتينك اليومي، انضباطك المهني، اهتمامك بتفاصيل الجودة، والعادات الصحية التي تحافظ على توازنك." },
  { num: "البيت السابع (VII) — الغارب DC", focus: "الشراكات والزواج والتفاهم المتبادل", desc: "يوضح الصفات التي تبحث عنها في شريك الحياة أو شريك العمل، وكيف تبني علاقات متوازنة قائمة على الوضوح والتكافؤ." },
  { num: "البيت الثامن (VIII)", focus: "العمق النفسي والثقة والتحوّل الشخصي", desc: "يعبّر عن قدرتك على التجدد بعد التجارب الكبرى، وإدارة الموارد المشتركة، وبناء الثقة العميقة في العلاقات المقربة." },
  { num: "البيت التاسع (IX)", focus: "الثقافة الواسعة والسفر والتعلّم العالي", desc: "يشير إلى شغفك باكتشاف الثقافات الجديدة، والفلسفة والمعنى، وتوسيع آفاقك الفكرية والمعرفية." },
  { num: "البيت العاشر (X) — وسط السماء MC", focus: "الطموح المهني والسمعة والأثر العام", desc: "يمثل قمة الخريطة الفلكية؛ يوضح صورتك المهنية أمام المجتمع، وطموحك طويل المدى، والرسالة التي تطمح لتركها." },
  { num: "البيت الحادي عشر (XI)", focus: "الصداقات والمجتمع والأهداف الجماعية", desc: "يرمز إلى دائرة الأصدقاء التي تنتمي إليها، وروح العمل التعاوني، وتطلعاتك المستقبلية مع المجموعات الملهمة." },
  { num: "البيت الثاني عشر (XII)", focus: "التأمل والهدوء والعالم الداخلي", desc: "يمثل مساحة الصفاء الذهني والخيال والحدس، ويوضح كيف تعيد شحن طاقتك النفسية بعيداً عن ضوضاء اليوم." },
];

const ASPECTS_GUIDE = [
  { name: "الاقتران (0°)", nature: "تركيز وتكثيف الطاقة", desc: "يحدث حين يجتمع كوكبان في نفس البرج تقريباً، فتتداخل دلالاتهما الرمزية لتشكّل سمة بارزة وواضحة جداً في الشخصية." },
  { name: "التثليث (120°)", nature: "انسجام وتدفق طبيعي", desc: "زاوية تناغم بين برجين من نفس العنصر (ناري مع ناري أو مائي مع مائي...)، ترمز لمواهب فطرية تتدفق بسلاسة دون عناء." },
  { name: "التسديس (60°)", nature: "فرصة وتكامل عملي", desc: "زاوية ودية بين عنصرين متكاملين (ناري مع هوائي أو ترابي مع مائي)، تشير لقدرات جميلة تزدهر كلما طورتها بالممارسة." },
  { name: "التربيع (90°)", nature: "تحدٍ محفّز للنمو", desc: "زاوية توتر بنّاء بين طاقتين مختلفتين، تدفع صاحب الخريطة للعمل والاجتهاد وتطوير مهارات جديدة لتجاوز التحديات." },
  { name: "المقابلة (180°)", nature: "توازن بين قطبين متكاملين", desc: "تقع بين برجين متقابلين في دائرة الـ 360°، وتعلّم الإنسان فن الموازنة بين احتياجاته الفردية وعلاقاته بالآخرين." },
];

const BIRTH_CHART_FAQS = [
  {
    q: "ما الفرق بين البرج الشمسي والبرج القمري والبرج الطالع؟",
    a: "البرج الشمسي يعتمد على يوم وشهر الميلاد ويعبّر عن جوهر الشخصية وطموحها، والبرج القمري يعكس عالم المشاعر الداخلي وما يمنحك الطمأنينة، بينما البرج الطالع (Ascendant) يعتمد على ساعة ومكان الميلاد ويشكّل حضورك الأول وانطباع الناس عنك.",
  },
  {
    q: "كيف أعرف برجي الطالع بدقة في الخريطة الفلكية؟",
    a: "أدخل تاريخ ميلادك وساعة الميلاد والمدينة في أداة الخريطة الفلكية الكاملة 360° أعلى هذه الصفحة، وسيتم حساب الطالع (AC) ووسط السماء (MC) وتوزيع البيوت الـ 12 والكواكب السبعة فوراً على جهازك.",
  },
  {
    q: "هل تتغير الخريطة الفلكية إذا لم أكن أعرف ساعة ميلادي الدقيقة؟",
    a: "تظل مواقع الشمس والقمر والكواكب الخمسة في أبراجها دقيقة إلى حد كبير اعتماداً على يوم وشهر وسنة الميلاد، بينما تتأثر حدود البيوت الـ 12 والبرج الطالع (AC) بساعة الميلاد؛ وإذا لم تعرف الساعة تماماً يمكنك اختيار وقت تقريبي (صباحاً أو ظهراً أو مساءً) لاستكشاف طالعك التقريبي.",
  },
  {
    q: "ما معنى وسط السماء (MC) في خريطة الميلاد؟",
    a: "وسط السماء (Midheaven أو MC) هو بداية البيت العاشر في أعلى الخريطة الفلكية، ويرمز ثقافياً إلى طموحك المهني، والأسلوب الذي يبرز به نجاحك وسمعتك في المجتمع.",
  },
  {
    q: "ما أهمية توازن العناصر الأربعة في الخريطة الفلكية؟",
    a: "يوضح توزيع الكواكب والطالع على العناصر الأربعة (الناري، الترابي، الهوائي، المائي) أسلوبك الغالب في التفكير والمبادرة والمشاعر؛ فقد يكون برجك الشمسي نارياً بينما يغلب العنصر الترابي أو المائي على باقي كواكب خريطتك.",
  },
  {
    q: "هل الخريطة الفلكية في أبراج نت تتضمن تنبؤات مستقبلية؟",
    a: "لا أبداً؛ تلتزم منصة أبراج نت بسياسة 0% تنبؤات مستقبلية أو ادعاءات غيبية، وتقدّم الخريطة الفلكية كأداة ثقافية ورمزية لتحليل سمات الشخصية وفهم أسلوب التواصل والتطوير الذاتي فقط.",
  },
];

export default function BirthChartPage() {
  const pageUrl = `${SITE_URL}/birth-chart/`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageNode({
        url: pageUrl,
        name: `الخريطة الفلكية الكاملة (خريطة الميلاد 360°) | ${BRAND_NAME_AR}`,
        description:
          "أداة تفاعلية ودليل عربي شامل لرسم خريطة الميلاد الفلكية 360° وحساب البرج الطالع (AC) والبرج القمري والبيوت الـ 12 ومواقع الكواكب والزوايا الهندسية.",
        speakableSelectors: ["h1", ".section-subtitle", ".faq-q", ".faq-a"],
      }),
      buildBreadcrumbNode([
        { name: "الرئيسية", url: `${SITE_URL}/` },
        { name: "المزيد", url: `${SITE_URL}/more/` },
        { name: "الخريطة الفلكية الكاملة", url: pageUrl },
      ]),
      buildFaqNode(BIRTH_CHART_FAQS),
    ],
  };

  return (
    <div className="container pro-reader-page" style={{ paddingBottom: "4.5rem" }}>
      <JsonLd data={schema} />
      <ProArticleReaderBar
        title="الخريطة الفلكية الكاملة"
        categoryLabel="الخريطة الفلكية 360°"
        href="/birth-chart"
        fallbackBackHref="/more"
        shareUrl={pageUrl}
      />

      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/more">المزيد</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>الخريطة الفلكية الكاملة</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.45rem" }}>
        <div>
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            مرصد خريطة الميلاد · دائرة 360° والبيوت الـ 12
          </span>
          <h1 className="section-title">الخريطة الفلكية الكاملة (خريطة ميلادك)</h1>
          <p className="section-subtitle">
            أدخل تاريخ وساعة ومكان ميلادك لرسم خريطة فلكية كاملة تعرض الأبراج والبيوت الاثني عشر ومواقع الكواكب والزوايا الهندسية بدقة تفاعلية.
          </p>
        </div>
      </div>

      <NatalChartWheel />

      {/* DEEP CRAWLABLE ENCYCLOPEDIA GUIDE FOR GOOGLE SEARCH & AEO */}
      <section className="encyclopedia-section" style={{ marginTop: "2.25rem" }}>
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">دليل قراءة خريطة الميلاد الفلكية</span>
            <h2 className="section-title">معاني البيوت الفلكية الاثني عشر (البيت الأول حتى الثاني عشر)</h2>
          </div>
        </div>
        <div className="hairline-grid-3">
          {HOUSES_GUIDE.map((h) => (
            <div key={h.num} className="hairline-cell">
              <strong className="font-serif" style={{ fontSize: "1.06rem", color: "var(--gold)" }}>
                {h.num}
              </strong>
              <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)", fontWeight: 700 }}>
                {h.focus}
              </span>
              <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)", lineHeight: 1.75, margin: 0 }}>
                {h.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">دليل البرج الطالع (Ascendant)</span>
            <h2 className="section-title">صفات طالع الأبراج الاثني عشر وتأثيره على ملامحك وحضورك</h2>
          </div>
        </div>
        <div className="hairline-grid-3">
          {ZODIAC_SIGNS.map((sign) => {
            const deep = getDeepSignGuide(sign.slug);
            return (
              <Link
                key={`asc-${sign.slug}`}
                href={`/horoscope/${sign.slug}#rising-planets`}
                className="hairline-cell"
              >
                <strong className="font-serif" style={{ fontSize: "1.08rem", color: "var(--gold)" }}>
                  {sign.symbol} طالع {sign.fullNameAr}
                </strong>
                <p style={{ fontSize: "0.85rem", color: "var(--ink-secondary)", lineHeight: 1.75, margin: 0 }}>
                  {deep.risingSignAr.firstImpression}
                </p>
                <span style={{ fontSize: "0.78rem", color: "var(--gold)", fontWeight: 700, marginTop: "auto", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                  اقرأ دليل طالع وكواكب {sign.nameAr} <ArrowLeft size={13} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">الزوايا الهندسية بين الكواكب</span>
            <h2 className="section-title">معاني الزوايا الفلكية الخمس الكبرى في الخريطة</h2>
          </div>
        </div>
        <div className="editorial-split-2">
          {ASPECTS_GUIDE.map((asp) => (
            <div key={asp.name} className="editorial-pane">
              <span className="eyebrow">{asp.nature}</span>
              <h3 className="font-serif" style={{ fontSize: "1.14rem" }}>{asp.name}</h3>
              <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", lineHeight: 1.8, margin: 0 }}>
                {asp.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="encyclopedia-section" style={{ maxWidth: "920px" }}>
        <span className="eyebrow">الأسئلة الشائعة حول الخريطة الفلكية والطالع</span>
        <h2 className="section-title" style={{ marginBottom: "1.2rem" }}>
          إجابات شاملة حول حساب خريطة الميلاد والبرج الطالع
        </h2>
        {BIRTH_CHART_FAQS.map((f) => (
          <div key={f.q} className="faq-item">
            <h3 className="faq-q">{f.q}</h3>
            <p className="faq-a">{f.a}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
