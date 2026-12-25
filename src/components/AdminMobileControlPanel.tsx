"use client";

import React, { useEffect, useState } from "react";
import {
  Bell,
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Smartphone,
  Trash2,
} from "lucide-react";
import {
  CURRENT_ANDROID_VERSION_CODE,
  DEFAULT_MOBILE_CONTROL_CONFIG,
  DEFAULT_NOTIFICATION_TEMPLATES,
  NOTIFICATION_ROUTE_OPTIONS,
  type MobileControlConfig,
  type PeriodicNotificationTemplate,
  fetchMobileControlConfig,
  saveMobileControlConfig,
} from "@/lib/mobile-control";

const INTERVAL_PRESETS = [
  { mins: 15, label: "كل 15 دقيقة" },
  { mins: 30, label: "كل نصف ساعة (30 د)" },
  { mins: 60, label: "كل ساعة" },
  { mins: 120, label: "كل ساعتين" },
  { mins: 180, label: "كل 3 ساعات" },
  { mins: 360, label: "كل 6 ساعات" },
];

export function AdminMobileControlPanel() {
  const [config, setConfig] = useState<MobileControlConfig>(DEFAULT_MOBILE_CONTROL_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [newRoute, setNewRoute] = useState("/daily-horoscopes");

  useEffect(() => {
    let mounted = true;
    void fetchMobileControlConfig().then((cfg) => {
      if (mounted) {
        setConfig(cfg);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setNotice(null);
    const res = await saveMobileControlConfig(config);
    setConfig(res.config);
    setSaving(false);
    if (res.ok) {
      setNotice({
        ok: true,
        text: "تم حفظ ونشر إعدادات الإشعارات الدورية والتحديث الإجباري مباشرةً لجميع مستخدمي التطبيق عبر Firebase Firestore!",
      });
    } else {
      setNotice({
        ok: false,
        text: `تعذر الحفظ: ${res.error || "تأكد من تسجيل الدخول بحساب الإدارة الموثّق."}`,
      });
    }
  };

  const handleAddTemplate = () => {
    const title = newTitle.trim();
    const body = newBody.trim();
    if (!title || !body) {
      setNotice({ ok: false, text: "يرجى كتابة عنوان ونص الإشعار قبل الإضافة." });
      return;
    }
    const item: PeriodicNotificationTemplate = {
      id: `n_${Date.now().toString(36).slice(-5)}`,
      title: title.slice(0, 90),
      body: body.slice(0, 220),
      route: newRoute,
      enabled: true,
    };
    setConfig((prev) => ({
      ...prev,
      templates: [item, ...prev.templates].slice(0, 50),
    }));
    setNewTitle("");
    setNewBody("");
    setNotice({ ok: true, text: "تمت إضافة الإشعار للقائمة — اضغط «حفظ ونشر الإعدادات» لتفعيله في التطبيق." });
  };

  const handleUpdateTemplate = (
    id: string,
    patch: Partial<PeriodicNotificationTemplate>
  ) => {
    setConfig((prev) => ({
      ...prev,
      templates: prev.templates.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const handleDeleteTemplate = (id: string) => {
    setConfig((prev) => {
      const filtered = prev.templates.filter((t) => t.id !== id);
      return {
        ...prev,
        templates: filtered.length > 0 ? filtered : prev.templates,
      };
    });
  };

  const handleRestoreDefaults = () => {
    setConfig((prev) => ({
      ...prev,
      intervalMinutes: 30,
      notificationsEnabled: true,
      templates: DEFAULT_NOTIFICATION_TEMPLATES,
    }));
    setNotice({
      ok: true,
      text: "تمت استعادة مكتبة الـ 16 إشعاراً الجذابة الافتراضية (كل نصف ساعة) — اضغط «حفظ ونشر الإعدادات».",
    });
  };

  const activeCount = config.templates.filter((t) => t.enabled).length;

  return (
    <section
      style={{
        border: "1px solid var(--gold)",
        borderRadius: "20px",
        background: "var(--bg-surface)",
        padding: "1.4rem",
        marginBottom: "2rem",
        display: "flex",
        flexDirection: "column",
        gap: "1.25rem",
      }}
      aria-label="لوحة التحكم بتطبيق أبراج: الإشعارات الدورية والتحديث الإجباري"
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        <div>
          <span className="eyebrow" style={{ marginBottom: "0.35rem" }}>
            <Smartphone size={14} />
            التحكم الحي بتطبيق أندرويد · FIREBASE REMOTE CONTROL
          </span>
          <h2 className="section-title" style={{ fontSize: "1.45rem", margin: 0 }}>
            نظام الإشعارات الدورية (كل نصف ساعة) + التحديث الإجباري
          </h2>
          <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)", marginTop: "0.3rem" }}>
            أي تعديل تحفظه هنا يُطبّق فوراً على جميع هواتف المستخدمين دون الحاجة لإعادة رفع التطبيق.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          disabled={saving || loading}
          onClick={() => void handleSave()}
        >
          {saving ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
          <span>{saving ? "جاري النشر للتطبيق..." : "حفظ ونشر الإعدادات فوراً"}</span>
        </button>
      </div>

      {notice && (
        <div
          role="status"
          style={{
            padding: "0.85rem 1rem",
            borderRadius: "14px",
            border: `1px solid ${notice.ok ? "var(--gold)" : "#ef4444"}`,
            background: notice.ok ? "var(--gold-soft)" : "rgba(239, 68, 68, 0.12)",
            color: notice.ok ? "var(--ink-primary)" : "#ef4444",
            fontSize: "0.86rem",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
          <span>{notice.text}</span>
        </div>
      )}

      {loading ? (
        <div style={{ padding: "1.5rem", textAlign: "center", color: "var(--ink-muted)" }}>
          جاري تحميل الإعدادات الحية من Firestore...
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.1rem" }}>
          {/* CARD 1: FORCE UPDATE CONTROL */}
          <div
            style={{
              border: "1px solid var(--hairline)",
              borderRadius: "16px",
              padding: "1.1rem",
              background: "var(--bg-canvas)",
              display: "flex",
              flexDirection: "column",
              gap: "0.85rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
              <strong style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "1rem" }}>
                <ShieldAlert size={18} style={{ color: "var(--gold)" }} />
                <span>التحديث الإجباري للتطبيق (Force Update)</span>
              </strong>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", cursor: "pointer", fontSize: "0.84rem", fontWeight: 700 }}>
                <input
                  type="checkbox"
                  checked={config.forceUpdateEnabled}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, forceUpdateEnabled: e.target.checked }))
                  }
                />
                <span>{config.forceUpdateEnabled ? "مفعّل" : "متوقف"}</span>
              </label>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem", fontSize: "0.8rem" }}>
                <span>أقل إصدار مسموح به (versionCode)</span>
                <input
                  type="number"
                  min={1}
                  className="arch-input"
                  value={config.minRequiredVersionCode}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      minRequiredVersionCode: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem", fontSize: "0.8rem" }}>
                <span>أحدث إصدار على المتجر (versionCode)</span>
                <input
                  type="number"
                  min={1}
                  className="arch-input"
                  value={config.latestVersionCode}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      latestVersionCode: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                />
              </label>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: "0.65rem" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem", fontSize: "0.8rem" }}>
                <span>اسم النسخة</span>
                <input
                  type="text"
                  className="arch-input"
                  value={config.latestVersionName}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, latestVersionName: e.target.value }))
                  }
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem", fontSize: "0.8rem" }}>
                <span>عنوان شاشة التحديث الإجباري</span>
                <input
                  type="text"
                  className="arch-input"
                  value={config.updateTitleAr}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, updateTitleAr: e.target.value }))
                  }
                />
              </label>
            </div>

            <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem", fontSize: "0.8rem" }}>
              <span>رسالة التحديث الإجباري الظاهرة للمستخدم</span>
              <textarea
                rows={3}
                className="arch-input"
                value={config.updateMessageAr}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, updateMessageAr: e.target.value }))
                }
              />
            </label>

            <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem", fontSize: "0.8rem" }}>
              <span>رابط التحديث على Google Play</span>
              <input
                type="url"
                dir="ltr"
                className="arch-input"
                value={config.updateUrl}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, updateUrl: e.target.value }))
                }
              />
            </label>

            <p style={{ fontSize: "0.76rem", color: "var(--ink-muted)", margin: 0 }}>
              الإصدار الحالي المبني هو <strong>#{CURRENT_ANDROID_VERSION_CODE}</strong> — أي جهاز يعمل بنسخة أقدم من{" "}
              <strong>#{config.minRequiredVersionCode}</strong> ستظهر له شاشة تحديث إجباري غير قابلة للإغلاق فوراً.
            </p>
          </div>

          {/* CARD 2: PERIODIC NOTIFICATIONS CADENCE & QUIET HOURS */}
          <div
            style={{
              border: "1px solid var(--hairline)",
              borderRadius: "16px",
              padding: "1.1rem",
              background: "var(--bg-canvas)",
              display: "flex",
              flexDirection: "column",
              gap: "0.85rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
              <strong style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "1rem" }}>
                <Bell size={18} style={{ color: "var(--gold)" }} />
                <span>جدولة الإشعارات الدورية ({activeCount} نشط)</span>
              </strong>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", cursor: "pointer", fontSize: "0.84rem", fontWeight: 700 }}>
                <input
                  type="checkbox"
                  checked={config.notificationsEnabled}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, notificationsEnabled: e.target.checked }))
                  }
                />
                <span>{config.notificationsEnabled ? "مفعّلة" : "متوقفة"}</span>
              </label>
            </div>

            <div>
              <span style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.82rem", marginBottom: "0.45rem", fontWeight: 700 }}>
                <Clock size={14} />
                <span>الفاصل الزمني بين كل إشعار وآخر:</span>
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                {INTERVAL_PRESETS.map((p) => (
                  <button
                    key={p.mins}
                    type="button"
                    className={config.intervalMinutes === p.mins ? "btn-primary btn-sm" : "btn-outline btn-sm"}
                    onClick={() => setConfig((prev) => ({ ...prev, intervalMinutes: p.mins }))}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <label style={{ display: "flex", flexDirection: "column", gap: "0.3rem", fontSize: "0.8rem" }}>
              <span>أو أدخل مدة مخصصة بالدقائق (5 إلى 1440 دقيقة)</span>
              <input
                type="number"
                min={5}
                max={1440}
                className="arch-input"
                value={config.intervalMinutes}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    intervalMinutes: Math.max(5, Math.min(1440, Number(e.target.value) || 30)),
                  }))
                }
              />
            </label>

            <div style={{ borderTop: "1px solid var(--hairline)", paddingTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", cursor: "pointer", fontSize: "0.84rem", fontWeight: 700 }}>
                <input
                  type="checkbox"
                  checked={config.quietHoursEnabled}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, quietHoursEnabled: e.target.checked }))
                  }
                />
                <span>تفعيل ساعات الهدوء الليلي (إيقاف الإشعارات مؤقتاً أثناء النوم)</span>
              </label>

              {config.quietHoursEnabled && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
                  <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem", fontSize: "0.78rem" }}>
                    <span>تبدأ الساعة (0–23)</span>
                    <input
                      type="number"
                      min={0}
                      max={23}
                      className="arch-input"
                      value={config.quietStartHour}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          quietStartHour: Math.max(0, Math.min(23, Number(e.target.value) || 0)),
                        }))
                      }
                    />
                  </label>
                  <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem", fontSize: "0.78rem" }}>
                    <span>تنتهي الساعة (0–23)</span>
                    <input
                      type="number"
                      min={0}
                      max={23}
                      className="arch-input"
                      value={config.quietEndHour}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          quietEndHour: Math.max(0, Math.min(23, Number(e.target.value) || 0)),
                        }))
                      }
                    />
                  </label>
                </div>
              )}
            </div>

            <div style={{ borderTop: "1px solid var(--hairline)", paddingTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <strong style={{ fontSize: "0.86rem" }}>إضافة إشعار جديد لقائمة الدوران:</strong>
              <input
                type="text"
                className="arch-input"
                placeholder="عنوان الإشعار الجذاب (مثلاً: اقرأ طالعك اليوم في ثوانٍ)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
              <input
                type="text"
                className="arch-input"
                placeholder="نص الإشعار الذي يثير الفضول لفتح التطبيق..."
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
              />
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                <select
                  className="arch-select"
                  style={{ flex: 1, minWidth: "170px" }}
                  value={newRoute}
                  onChange={(e) => setNewRoute(e.target.value)}
                >
                  {NOTIFICATION_ROUTE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      يفتح صفحة: {opt.label}
                    </option>
                  ))}
                </select>
                <button type="button" className="btn-outline btn-sm" onClick={handleAddTemplate}>
                  <Plus size={14} />
                  <span>إضافة للقائمة</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TEMPLATES LIST */}
      {!loading && (
        <div
          style={{
            border: "1px solid var(--hairline)",
            borderRadius: "16px",
            padding: "1rem",
            background: "var(--bg-canvas)",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
            <strong style={{ fontSize: "0.95rem" }}>
              رسائل الإشعارات الدورية ({config.templates.length} رسالة · يدور التطبيق بينها تلقائياً كل {config.intervalMinutes} دقيقة)
            </strong>
            <button type="button" className="btn-outline btn-sm" onClick={handleRestoreDefaults}>
              <RotateCcw size={14} />
              <span>استعادة الـ 16 رسالة الافتراضية</span>
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: "0.65rem", maxHeight: "420px", overflowY: "auto", paddingInlineEnd: "0.25rem" }}>
            {config.templates.map((tpl) => (
              <div
                key={tpl.id}
                style={{
                  border: "1px solid var(--hairline)",
                  borderRadius: "12px",
                  padding: "0.75rem",
                  background: "var(--bg-surface)",
                  opacity: tpl.enabled ? 1 : 0.55,
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.45rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.4rem" }}>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontSize: "0.76rem", fontWeight: 700, cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={tpl.enabled}
                      onChange={(e) => handleUpdateTemplate(tpl.id, { enabled: e.target.checked })}
                    />
                    <span>{tpl.enabled ? "نشط" : "معطّل"}</span>
                  </label>
                  <button
                    type="button"
                    className="btn-outline btn-sm"
                    style={{ padding: "0.2rem 0.45rem" }}
                    onClick={() => handleDeleteTemplate(tpl.id)}
                    aria-label="حذف الإشعار"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                <input
                  type="text"
                  className="arch-input"
                  style={{ fontSize: "0.84rem", fontWeight: 700 }}
                  value={tpl.title}
                  onChange={(e) => handleUpdateTemplate(tpl.id, { title: e.target.value })}
                />
                <textarea
                  rows={2}
                  className="arch-input"
                  style={{ fontSize: "0.78rem" }}
                  value={tpl.body}
                  onChange={(e) => handleUpdateTemplate(tpl.id, { body: e.target.value })}
                />
                <select
                  className="arch-select"
                  style={{ fontSize: "0.76rem" }}
                  value={tpl.route}
                  onChange={(e) => handleUpdateTemplate(tpl.id, { route: e.target.value })}
                >
                  {NOTIFICATION_ROUTE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
