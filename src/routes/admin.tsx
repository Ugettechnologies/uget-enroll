import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, Fragment, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { sendEmailFn } from "@/lib/email";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { COURSE_FEES, fmt, fmtUsd, getFeeDetails } from "./payment";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import logo from "@/assets/uget-logo.png";
import {
  formatBioForAcademy,
  downloadJsonFile,
  downloadCsvFile,
  type StudentBioRecord,
} from "@/lib/bio-export";
import { StudentBioExtractor } from "@/components/StudentBioExtractor";
import {
  getPaystackMode,
  setPaystackMode,
  getActivePaystackPublicKey,
} from "@/lib/paystack";
import {
  Settings,
  ChevronDown,
  ChevronUp,
  Mail,
  MessageSquare,
  Send,
  Copy,
  Check,
  ExternalLink,
  Search,
  X,
  ArrowUpDown,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  FileJson,
  FileSpreadsheet,
  Download,
  GraduationCap,
  ArrowRight,
  UserCheck,
} from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: AdminWrapper,
});

// ─── Cohort 2 Welcoming Email (Paid & Enrolled Learners) ──────────────────────
const COHORT_2_WA_LINK = "https://chat.whatsapp.com/HRy8MCg1l42EMH6hvOtzOf";

export function buildWelcomeCohort2EmailHtml(name: string | null, track?: string | null) {
  const displayName = name ?? "Cohort 2 Learner";
  const displayTrack = track ? `for <strong style="color:#06b6d4;">${track}</strong>` : "";
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Welcome to Uget Academy Cohort 2 🎉</title>
</head>
<body style="margin:0;padding:0;background:#0d0a1a;font-family:'Inter',Arial,sans-serif;color:#f0eeff;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:40px auto;background:#130f26;border-radius:24px;overflow:hidden;border:1px solid rgba(124,58,237,0.3);box-shadow:0 20px 40px rgba(0,0,0,0.5);">
    <!-- Header Logo -->
    <tr>
      <td style="padding:48px 36px 32px;background:linear-gradient(135deg,rgba(124,58,237,0.18) 0%,rgba(6,182,212,0.08) 100%);border-bottom:1px solid rgba(124,58,237,0.25);text-align:center;">
        <img src="https://uget-enrollment.online/uget-logo.png" alt="Uget Technologies Logo" style="width:160px;max-width:100%;height:auto;display:inline-block;margin-bottom:12px;" />
        <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:0.35em;text-transform:uppercase;color:#06b6d4;">Academy · Cohort 2</p>
      </td>
    </tr>
    <!-- Content Body -->
    <tr>
      <td style="padding:40px 36px 32px;">
        <h2 style="margin:0 0 20px;font-size:22px;font-weight:800;color:#ffffff;letter-spacing:-0.02em;">Welcome to Uget Academy Cohort 2 🎉</h2>
        
        <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#d0c8f0;">
          Hello <strong style="color:#ffffff;">${displayName}</strong>,
        </p>

        <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#d0c8f0;">
          Congratulations! Your registration and enrollment payment ${displayTrack} have been verified and confirmed.
        </p>

        <p style="margin:0 0 20px;font-size:15px;line-height:1.7;color:#d0c8f0;">
          Your seat in <strong style="color:#ffffff;">Cohort 2</strong> is officially secured. We are excited to support you on your 12-week learning journey to master practical, industry-demanded tech skills.
        </p>

        <!-- Community WhatsApp CTA Box -->
        <table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;border-radius:16px;overflow:hidden;border:1px solid rgba(37,211,102,0.35);background:rgba(37,211,102,0.06);">
          <tr>
            <td style="padding:22px 24px;text-align:center;">
              <p style="margin:0 0 8px;font-size:16px;font-weight:800;color:#25d366;">💬 Join Official Cohort 2 WhatsApp Group</p>
              <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#d0c8f0;">
                All class schedules, live sessions, project links, and mentor announcements will be shared inside the WhatsApp group. Join now to get ready for orientation!
              </p>
              <table border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin:0 auto;">
                <tr>
                  <td align="center">
                    <a href="${COHORT_2_WA_LINK}" target="_blank" style="display:inline-block;background:linear-gradient(135deg,#25d366 0%,#128c7e 100%);padding:14px 36px;font-family:Arial,sans-serif;font-size:14px;font-weight:800;color:#ffffff;text-decoration:none;letter-spacing:0.06em;text-transform:uppercase;border-radius:9999px;box-shadow:0 8px 24px rgba(37,211,102,0.35);">
                      👉 Join WhatsApp Community
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:12px 0 0;font-size:12px;color:#8b80a8;">Or direct link: <a href="${COHORT_2_WA_LINK}" style="color:#06b6d4;">${COHORT_2_WA_LINK}</a></p>
            </td>
          </tr>
        </table>

        <!-- Support Box -->
        <table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;border-radius:16px;overflow:hidden;border:1px solid rgba(124,58,237,0.3);background:rgba(124,58,237,0.05);font-size:14px;color:#d0c8f0;">
          <tr>
            <td style="padding:18px 24px;line-height:1.6;">
              <strong style="color:#ffffff;">Need Assistance?</strong><br/>
              WhatsApp Support: <a href="https://wa.me/2348106175131" style="color:#06b6d4;font-weight:600;text-decoration:none;">+234 810 617 5131</a><br/>
              Email: <a href="mailto:ugettechnologies@gmail.com" style="color:#06b6d4;text-decoration:underline;">ugettechnologies@gmail.com</a>
            </td>
          </tr>
        </table>

        <p style="margin:20px 0 32px;font-size:15px;line-height:1.7;color:#d0c8f0;">
          We look forward to meeting you at orientation and seeing what you build!
        </p>

        <!-- Sign-off -->
        <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid rgba(124,58,237,0.2);padding-top:24px;">
          <tr>
            <td>
              <p style="margin:0;font-size:15px;line-height:1.7;color:#d0c8f0;">
                Warm regards,<br/>
                <strong style="color:#ffffff;">The Uget Academy Team</strong><br/>
                <span style="color:#8b83b0;font-size:13px;">Uget Technologies</span>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <!-- Footer -->
    <tr>
      <td style="padding:24px 36px;background:#090714;border-top:1px solid rgba(124,58,237,0.15);text-align:center;">
        <p style="margin:0;font-size:12px;color:#635d7a;">© ${new Date().getFullYear()} Uget Academy / Uget Technologies. All rights reserved.</p>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export function buildWelcomeCohort2EmailText(name: string | null, track?: string | null) {
  const displayName = name ?? "Cohort 2 Learner";
  const trackLine = track ? ` for ${track}` : "";
  return `Subject: Welcome to Uget Academy Cohort 2 🎉 — Enrollment Confirmed

Hello ${displayName},

Congratulations! Your registration and enrollment payment of ₦3,148${trackLine} have been verified and confirmed.

Your seat in Cohort 2 is officially secured. We are excited to support you on your 12-week learning journey!

All class schedules, live sessions, project links, and mentor announcements will be shared inside our official WhatsApp community. Join now using the link below:

👉 ${COHORT_2_WA_LINK}

Once you join, our coordinators will direct you into your specialized learning channel.

Need Assistance?
WhatsApp Support: +234 810 617 5131
Email: ugettechnologies@gmail.com

Warm regards,
The Uget Academy Team
Uget Technologies`.trim();
}

export function getWelcomeCohort2WhatsAppMessage(app: any) {
  return `Hello ${app.full_name},\n\n🎉 Congratulations and welcome to Uget Academy Cohort 2!\n\nYour registration and ₦3,148 enrollment fee for ${app.track} has been verified and confirmed.\n\nPlease join our official Cohort 2 WhatsApp community group using the link below. All class schedules, learning resources, and orientation details are shared there:\n\n👉 ${COHORT_2_WA_LINK}\n\nOnce you join, you will be directed into your track. See you inside!\n\nWarm regards,\nThe Uget Academy Team`;
}

// Aliases for compatibility
function buildWelcomeCohortEmailHtml(name: string | null) {
  return buildWelcomeCohort2EmailHtml(name);
}
function buildWelcomeCohortEmailText(name: string | null) {
  return buildWelcomeCohort2EmailText(name);
}
function getWelcomeCohortWhatsAppMessage(app: any) {
  return getWelcomeCohort2WhatsAppMessage(app);
}
function buildEmailHtml(name: string, track: string, _fee: number, _paymentUrl: string) {
  return buildWelcomeCohort2EmailHtml(name, track);
}
function buildEmailText(name: string, track: string, _fee: number, _paymentUrl: string) {
  return buildWelcomeCohort2EmailText(name, track);
}
function getWhatsAppMessage(app: any, _paymentUrl?: string) {
  return getWelcomeCohort2WhatsAppMessage(app);
}
function buildDeadlineEmailHtml(name: string, track: string, _paymentUrl: string) {
  return buildWelcomeCohort2EmailHtml(name, track);
}
function buildDeadlineEmailText(name: string, track: string, _paymentUrl: string) {
  return buildWelcomeCohort2EmailText(name, track);
}
function getDeadlineWhatsAppMessage(app: any, _paymentUrl?: string) {
  return getWelcomeCohort2WhatsAppMessage(app);
}
function buildClassStartsEmailHtml(name: string, track: string) {
  return buildWelcomeCohort2EmailHtml(name, track);
}
function buildClassStartsEmailText(name: string, track: string) {
  return buildWelcomeCohort2EmailText(name, track);
}
function getClassStartsWhatsAppMessage(app: any) {
  return getWelcomeCohort2WhatsAppMessage(app);
}
function buildWebinarEmailHtml(name: string) {
  return buildWelcomeCohort2EmailHtml(name);
}
function buildWebinarEmailText(name: string) {
  return buildWelcomeCohort2EmailText(name);
}
function getWebinarWhatsAppMessage(app: any) {
  return getWelcomeCohort2WhatsAppMessage(app);
}

// ─── Redesigned Admin & Admissions Auth Portal ────────────────────────────────
function AdminWrapper() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return (
      typeof window !== "undefined" &&
      (sessionStorage.getItem("adminAuth") === "true" ||
        localStorage.getItem("adminAuth") === "true")
    );
  });
  const [loginTab, setLoginTab] = useState<"admin" | "student">("admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Student portal lookup state
  const [studentQuery, setStudentQuery] = useState("");
  const [studentError, setStudentError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    setTimeout(() => {
      const trimmedEmail = email.trim().toLowerCase();
      const trimmedPass = password.trim();

      if (
        (trimmedEmail === "uget@admin" || trimmedEmail === "admin@ugetacademy.com") &&
        (trimmedPass === "admin@10717" || trimmedPass === "uget2026")
      ) {
        setIsAuthenticated(true);
        sessionStorage.setItem("adminAuth", "true");
        if (rememberMe) {
          localStorage.setItem("adminAuth", "true");
        }
        setError("");
      } else {
        setError("Invalid email or password. Please verify your admin credentials.");
      }
      setIsSubmitting(false);
    }, 300);
  };

  const handleStudentLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const query = studentQuery.trim();
    if (!query) {
      setStudentError("Please enter your email address or application ID.");
      return;
    }
    // Redirect straight to payment & bio extraction page
    if (query.includes("@")) {
      window.location.href = `/payment?email=${encodeURIComponent(query)}`;
    } else {
      window.location.href = `/payment?id=${encodeURIComponent(query)}`;
    }
  };

  if (!isAuthenticated) {
    return (
      <div
        className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 overflow-hidden"
        style={{ background: "var(--gradient-hero)" }}
      >
        {/* Ambient Glowing Orbs */}
        <div
          className="pointer-events-none fixed -top-32 -left-32 h-96 w-96 rounded-full opacity-30 blur-3xl animate-float-slow"
          style={{ background: "var(--gradient-brand)" }}
        />
        <div
          className="pointer-events-none fixed -bottom-40 -right-20 h-[28rem] w-[28rem] rounded-full opacity-25 blur-3xl animate-float-slower"
          style={{ background: "radial-gradient(circle, oklch(0.62 0.22 295), transparent 70%)" }}
        />
        <div
          className="pointer-events-none fixed inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(oklch(1 0 0) 1px, transparent 1px), linear-gradient(90deg, oklch(1 0 0) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />

        {/* Login Container */}
        <div className="relative w-full max-w-md z-10 animate-fade-in">
          {/* Logo & Brand Header */}
          <div className="text-center mb-6 space-y-2">
            <div className="inline-flex p-2.5 rounded-2xl bg-card/60 border border-border/80 shadow-xl backdrop-blur-md mb-2">
              <img src={logo} alt="Uget Technologies" className="h-12 w-12 rounded-xl object-contain" />
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-primary">
                UGET ACADEMY
              </span>
              <span className="text-[10px] rounded-full bg-primary/15 border border-primary/30 px-2 py-0.5 text-primary font-mono">
                v2.0
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Admissions Portal
            </h1>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
              Secure administrative access & student enrollment management
            </p>
          </div>

          {/* Glassmorphic Auth Card */}
          <div
            className="rounded-2xl border border-border/80 p-6 sm:p-8 shadow-2xl space-y-6"
            style={{
              background: "oklch(0.20 0.06 280 / 0.8)",
              backdropFilter: "blur(16px)",
            }}
          >
            {/* Tab Switcher: Admin Login vs Student Status */}
            <div className="flex rounded-xl bg-background/60 p-1 border border-border/60">
              <button
                type="button"
                onClick={() => {
                  setLoginTab("admin");
                  setError("");
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all ${loginTab === "admin"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
                  }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin Login</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginTab("student");
                  setError("");
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all ${loginTab === "student"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
                  }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span>Student Portal</span>
              </button>
            </div>

            {/* Admin Form */}
            {loginTab === "admin" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                {error && (
                  <div className="rounded-xl border border-destructive/50 bg-destructive/15 p-3 text-xs text-destructive font-medium flex items-start gap-2 animate-shake">
                    <span className="shrink-0 text-base">⚠️</span>
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="admin-email" className="text-xs font-semibold text-foreground/90">
                    Admin Username or Email
                  </Label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground">
                      <Mail className="h-4 w-4" />
                    </div>
                    <Input
                      id="admin-email"
                      type="text"
                      placeholder="uget@admin"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="username"
                      className="pl-10 h-11 bg-input/80 border-border/80 focus:border-ring text-sm rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="admin-pass" className="text-xs font-semibold text-foreground/90">
                      Password
                    </Label>
                    <span className="text-[11px] text-muted-foreground">Admissions Staff Only</span>
                  </div>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground">
                      <Lock className="h-4 w-4" />
                    </div>
                    <Input
                      id="admin-pass"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                      className="pl-10 pr-10 h-11 bg-input/80 border-border/80 focus:border-ring text-sm rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-muted-foreground hover:text-foreground transition-colors"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 text-muted-foreground cursor-pointer hover:text-foreground">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5 bg-input"
                    />
                    <span>Keep me signed in</span>
                  </label>
                  <span className="text-[11px] text-muted-foreground font-mono">auth@uget</span>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 rounded-xl text-sm font-bold text-primary-foreground shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 mt-2"
                  style={{
                    background: "var(--gradient-brand)",
                    boxShadow: "var(--shadow-glow)",
                  }}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                      Authenticating…
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <ShieldCheck className="h-4 w-4" />
                      Sign In to Dashboard
                    </span>
                  )}
                </Button>

                <div className="pt-2 text-center">
                  <p className="text-[11px] text-muted-foreground">
                    Default credentials: <code className="text-primary font-mono font-semibold">uget@admin</code> /{" "}
                    <code className="text-primary font-mono font-semibold">admin@10717</code>
                  </p>
                </div>
              </form>
            ) : (
              /* Student Status & Bio Extraction Portal */
              <form onSubmit={handleStudentLookup} className="space-y-4">
                <div className="text-xs text-muted-foreground leading-relaxed">
                  Enter your registered email address or Application ID to check your payment status, confirm verification, and export your student bio data.
                </div>

                {studentError && (
                  <div className="rounded-xl border border-destructive/50 bg-destructive/15 p-3 text-xs text-destructive font-medium flex items-start gap-2">
                    <span>⚠️</span>
                    <span>{studentError}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="student-query" className="text-xs font-semibold text-foreground/90">
                    Email Address or Application ID
                  </Label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground">
                      <GraduationCap className="h-4 w-4" />
                    </div>
                    <Input
                      id="student-query"
                      type="text"
                      placeholder="student@example.com or UUID"
                      value={studentQuery}
                      onChange={(e) => {
                        setStudentQuery(e.target.value);
                        setStudentError("");
                      }}
                      required
                      className="pl-10 h-11 bg-input/80 border-border/80 focus:border-ring text-sm rounded-xl"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-11 rounded-xl text-sm font-bold text-primary-foreground shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99] mt-2"
                  style={{
                    background: "var(--gradient-brand)",
                    boxShadow: "var(--shadow-glow)",
                  }}
                >
                  <span className="flex items-center justify-center gap-2">
                    <UserCheck className="h-4 w-4" />
                    Find My Application & Extract Bio
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Button>
              </form>
            )}
          </div>

          {/* Return to Registration */}
          <div className="mt-6 text-center space-y-2">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>← Return to Scholarship Application Form</span>
            </a>
            <p className="text-[11px] text-muted-foreground">
              © {new Date().getFullYear()} Uget Academy · All rights reserved.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminDashboard
      onLogout={() => {
        setIsAuthenticated(false);
        sessionStorage.removeItem("adminAuth");
      }}
    />
  );
}

// ─── Notify modal ─────────────────────────────────────────────────────────────
function NotifyModal({
  app,
  onClose,
  resendKey,
  brevoKey,
  emailProvider,
  senderEmail,
  paymentUrl,
  onNotified,
}: {
  app: any;
  onClose: () => void;
  resendKey: string;
  brevoKey: string;
  emailProvider: "resend" | "brevo";
  senderEmail: string;
  paymentUrl: string;
  onNotified: () => void;
}) {
  const [templateType, setTemplateType] = useState<"welcome_cohort2">("welcome_cohort2");

  const fee = COURSE_FEES[app.track] ?? 3148;
  const personalizedPaymentUrl = paymentUrl.includes("?")
    ? `${paymentUrl}&id=${app.id}`
    : `${paymentUrl}?id=${app.id}`;

  const subject = `Welcome to Uget Academy Cohort 2 🎉 — Enrollment Confirmed`;
  const html = buildWelcomeCohort2EmailHtml(app.full_name, app.track);
  const text = buildWelcomeCohort2EmailText(app.full_name, app.track);
  const waTextRaw = getWelcomeCohort2WhatsAppMessage(app);

  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState<"idle" | "ok" | "err">("idle");
  const [sendMsg, setSendMsg] = useState("");
  const [copiedText, setCopiedText] = useState(false);

  const handleCopyEmailText = () => {
    const fullText = `Subject: ${subject}\n\n${text}`;
    navigator.clipboard.writeText(fullText).then(() => {
      setCopiedText(true);
      onNotified();
      setTimeout(() => setCopiedText(false), 2000);
    });
  };

  async function sendViaProvider() {
    setSending(true);
    setSendResult("idle");
    try {
      const result = await sendEmailFn({
        data: {
          provider: emailProvider,
          resendKey,
          brevoKey,
          from: senderEmail || (emailProvider === "brevo" ? "academy@ugettech.com" : "onboarding@resend.dev"),
          to: [app.email],
          subject,
          html,
          text,
        },
      });
      if (result.success) {
        setSendResult("ok");
        setSendMsg("Email sent successfully!");
        onNotified();
      } else {
        setSendResult("err");
        setSendMsg(result.error || `Failed to send. Check your ${emailProvider === "brevo" ? "Brevo" : "Resend"} API key and sender domain.`);
      }
    } catch (e: any) {
      setSendResult("err");
      setSendMsg(e.message ?? "Network error.");
    } finally {
      setSending(false);
    }
  }

  const mailtoLink = `mailto:${app.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  const waText = encodeURIComponent(waTextRaw);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(10,8,20,0.85)", backdropFilter: "blur(8px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-border p-6 space-y-5 shadow-2xl animate-scale-in"
        style={{ background: "oklch(0.21 0.06 280)" }}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold">Notify Student</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {app.full_name} · {app.email}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors text-xl font-bold"
          >
            ×
          </button>
        </div>

        {/* Template Selector */}
        <div className="space-y-1.5">
          <Label htmlFor="template_type" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Email Template
          </Label>
          <select
            id="template_type"
            value={templateType}
            onChange={(e) => setTemplateType(e.target.value as any)}
            className="w-full h-10 bg-background border border-border rounded-lg px-3 py-1 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-primary text-foreground transition-colors cursor-pointer hover:bg-background/80"
          >
            <option value="welcome_cohort2">🎉 Welcome to Cohort 2 (Paid & Enrolled — WhatsApp Community Link)</option>
          </select>
        </div>

        {/* Preview */}
        <div className="rounded-xl border border-border/60 bg-card/40 p-4 space-y-1.5 text-sm">
          <p className="text-muted-foreground text-xs uppercase tracking-wider mb-2">
            Email Preview
          </p>
          <p>
            <span className="text-muted-foreground">Subject:</span> <strong className="text-foreground">{subject}</strong>
          </p>
          <p>
            <span className="text-muted-foreground">To:</span> {app.email}
          </p>
          <p>
            <span className="text-muted-foreground">Course Track:</span> {app.track}
          </p>
          <p>
            <span className="text-muted-foreground">Enrolled Status:</span>{" "}
            <strong className="text-emerald-400">Verified Paid (₦3,148)</strong>
          </p>
          <p>
            <span className="text-muted-foreground">WhatsApp Group:</span>{" "}
            <span className="text-primary font-mono text-xs break-all">{COHORT_2_WA_LINK}</span>
          </p>
        </div>

        {/* Send result */}
        {sendResult === "ok" && (
          <div className="rounded-lg border border-primary/40 bg-primary/10 px-4 py-2 text-sm text-primary">
            ✅ {sendMsg}
          </div>
        )}
        {sendResult === "err" && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm text-destructive">
            ❌ {sendMsg}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <button
            onClick={sendViaProvider}
            disabled={sending || (emailProvider === "brevo" ? !brevoKey : !resendKey)}
            className="w-full rounded-full py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:scale-[1.01] disabled:opacity-50"
            style={{ background: "var(--gradient-brand)" }}
            title={
              emailProvider === "brevo"
                ? !brevoKey ? "Add Brevo API key in Settings tab first" : ""
                : !resendKey ? "Add Resend API key in Settings tab first" : ""
            }
          >
            {sending ? "Sending…" : `📧 Send Email (via ${emailProvider === "brevo" ? "Brevo" : "Resend"})`}
          </button>
          <button
            onClick={handleCopyEmailText}
            className="w-full flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold border border-border bg-card/60 transition-all hover:border-primary/50"
          >
            {copiedText ? "📋 Copied!" : "📋 Copy Email Text (Webmail)"}
          </button>
          <a
            href={mailtoLink}
            onClick={onNotified}
            className="w-full block text-center rounded-full py-2.5 text-sm font-semibold border border-border bg-card/60 transition-all hover:border-primary/50"
          >
            📤 Open in Mail App (mailto)
          </a>
          <a
            href={`https://wa.me/?text=${waText}`}
            target="_blank"
            rel="noreferrer noopener"
            onClick={onNotified}
            className="w-full flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold border border-border bg-card/60 transition-all hover:border-green-500/50"
          >
            <svg className="h-4 w-4 text-green-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Send via WhatsApp
          </a>
        </div>

        {emailProvider === "resend" && !resendKey && (
          <p className="text-xs text-muted-foreground text-center">
            ⚙️ Add your Resend API key in the <strong>Settings</strong> tab to enable one-click emails.
          </p>
        )}
        {emailProvider === "brevo" && !brevoKey && (
          <p className="text-xs text-muted-foreground text-center">
            ⚙️ Add your Brevo API key in the <strong>Settings</strong> tab to enable one-click emails.
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Bulk email modal ─────────────────────────────────────────────────────────
// ─── Bulk email modal ─────────────────────────────────────────────────────────
function BulkEmailModal({
  applications,
  onClose,
  resendKey,
  brevoKey,
  emailProvider,
  senderEmail,
  paymentUrl,
  onNotifiedBatch,
  notifiedApps = {},
}: {
  applications: any[];
  onClose: () => void;
  resendKey: string;
  brevoKey: string;
  emailProvider: "resend" | "brevo";
  senderEmail: string;
  paymentUrl: string;
  onNotifiedBatch?: (ids: string[]) => void;
  notifiedApps?: Record<string, boolean>;
}) {
  const unpaid = applications.filter(
    (a) => !a.payment_status || a.payment_status === "Unpaid",
  );
  const paid = applications.filter(
    (a) => a.payment_status === "Paid",
  );
  const [target, setTarget] = useState<"all" | "unpaid" | "paid">("paid");
  const targets = target === "all" ? applications : target === "paid" ? paid : unpaid;

  const [templateType, setTemplateType] = useState<"welcome_cohort2">("welcome_cohort2");

  const handleTargetChange = (newTarget: "all" | "unpaid" | "paid") => {
    setTarget(newTarget);
  };

  const [progress, setProgress] = useState<Record<string, "idle" | "ok" | "err">>({});
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [method, setMethod] = useState<"resend" | "mailto" | "whatsapp">("resend");
  const [copiedAppId, setCopiedAppId] = useState<string | null>(null);
  const [sendLimit, setSendLimit] = useState<string>("");
  const [messagedIds, setMessagedIds] = useState<Record<string, boolean>>(() => ({ ...notifiedApps }));

  async function sendAll() {
    const activeKey = emailProvider === "brevo" ? brevoKey : resendKey;
    if (!activeKey) return;
    setRunning(true);
    setDone(false);

    const limitNum = sendLimit ? parseInt(sendLimit, 10) : 0;
    const activeTargets = limitNum > 0 ? targets.slice(0, limitNum) : targets;

    const next: Record<string, "idle" | "ok" | "err"> = {};
    activeTargets.forEach((a) => (next[a.id] = "idle"));
    setProgress({ ...next });
    const notifiedIds: string[] = [];

    for (const app of activeTargets) {
      try {
        const subject = `Welcome to Uget Academy Cohort 2 🎉 — Enrollment Confirmed`;
        const html = buildWelcomeCohort2EmailHtml(app.full_name, app.track);
        const text = buildWelcomeCohort2EmailText(app.full_name, app.track);

        const result = await sendEmailFn({
          data: {
            provider: emailProvider,
            resendKey,
            brevoKey,
            from: senderEmail || (emailProvider === "brevo" ? "academy@ugettech.com" : "onboarding@resend.dev"),
            to: [app.email],
            subject,
            html,
            text,
          },
        });
        if (result.success) {
          next[app.id] = "ok";
          notifiedIds.push(app.id);
        } else {
          next[app.id] = "err";
        }
      } catch {
        next[app.id] = "err";
      }
      setProgress({ ...next });
      // Small delay to avoid rate limiting
      await new Promise((r) => setTimeout(r, 300));
    }
    if (notifiedIds.length > 0 && onNotifiedBatch) {
      onNotifiedBatch(notifiedIds);
    }
    setRunning(false);
    setDone(true);
  }

  const sent = Object.values(progress).filter((v) => v === "ok").length;
  const failed = Object.values(progress).filter((v) => v === "err").length;

  const cleanPhone = (phone: string) => {
    if (!phone) return "";
    let cleaned = phone.replace(/[^0-9]/g, "");
    if (cleaned.startsWith("0")) {
      cleaned = "234" + cleaned.slice(1);
    }
    return cleaned;
  };

  const getWhatsAppMsg = (app: any) => {
    return getWelcomeCohort2WhatsAppMessage(app);
  };

  const handleCopyMsg = (app: any) => {
    navigator.clipboard.writeText(getWhatsAppMsg(app)).then(() => {
      setCopiedAppId(app.id);
      setMessagedIds((prev) => ({ ...prev, [app.id]: true }));
      if (onNotifiedBatch) onNotifiedBatch([app.id]);
      setTimeout(() => setCopiedAppId(null), 2000);
    });
  };

  const handleCopyAllWhatsApp = () => {
    const allMsgs = targets
      .map(
        (app) =>
          `--- MESSAGE FOR ${app.full_name} (${app.phone || "No Phone"}) ---\n${getWhatsAppMsg(app)}`,
      )
      .join("\n\n");
    navigator.clipboard.writeText(allMsgs).then(() => {
      setCopiedAppId("all_wa");
      const ids = targets.map((a) => a.id);
      setMessagedIds((prev) => {
        const next = { ...prev };
        ids.forEach((id) => {
          next[id] = true;
        });
        return next;
      });
      if (onNotifiedBatch) onNotifiedBatch(ids);
      setTimeout(() => setCopiedAppId(null), 2000);
    });
  };

  // Preview data based on first applicant in target list or placeholder
  const previewApp = targets[0] ?? { id: "placeholder-id", full_name: "John Doe", track: "Full-Stack Development", email: "johndoe@example.com" };
  const previewFee = COURSE_FEES[previewApp.track] ?? 0;
  const previewPaymentUrl = paymentUrl.includes("?")
    ? `${paymentUrl}&id=${previewApp.id || ""}`
    : `${paymentUrl}?id=${previewApp.id || ""}`;

  const previewSubject = `Welcome to Uget Academy Cohort 2 🎉 — Enrollment Confirmed`;
  const previewText = buildWelcomeCohort2EmailText(previewApp.full_name, previewApp.track);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(10,8,20,0.85)", backdropFilter: "blur(8px)" }}
      onClick={(e) => !running && e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-border p-6 space-y-5 shadow-2xl animate-scale-in max-h-[90vh] overflow-y-auto"
        style={{ background: "oklch(0.21 0.06 280)" }}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Mail className="h-5 w-5 text-primary" /> Send Payment Emails
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Notify registrants of their course fee and payment link
            </p>
          </div>
          {!running && (
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors text-xl font-bold"
            >
              ×
            </button>
          )}
        </div>

        {/* 1. Target Selector */}
        {!running && !done && (
          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
              1. Select Recipients
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleTargetChange("unpaid")}
                className={`rounded-xl border p-2.5 text-left text-sm transition-all ${target === "unpaid"
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border bg-card/45 text-muted-foreground hover:border-border/80"
                  }`}
              >
                <div className="font-semibold text-xs">Unpaid only</div>
                <div className="text-[10px] mt-0.5 text-muted-foreground">{unpaid.length} students</div>
              </button>
              <button
                type="button"
                onClick={() => handleTargetChange("paid")}
                className={`rounded-xl border p-2.5 text-left text-sm transition-all ${target === "paid"
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border bg-card/45 text-muted-foreground hover:border-border/80"
                  }`}
              >
                <div className="font-semibold text-xs">Paid only</div>
                <div className="text-[10px] mt-0.5 text-muted-foreground">{paid.length} students</div>
              </button>
              <button
                type="button"
                onClick={() => handleTargetChange("all")}
                className={`rounded-xl border p-2.5 text-left text-sm transition-all ${target === "all"
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border bg-card/45 text-muted-foreground hover:border-border/80"
                  }`}
              >
                <div className="font-semibold text-xs">All</div>
                <div className="text-[10px] mt-0.5 text-muted-foreground">{applications.length} students</div>
              </button>
            </div>
          </div>
        )}

        {/* 1b. Template Selector */}
        {!running && !done && (
          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
              2. Select Email Template
            </label>
            <select
              id="bulk_template_type"
              value={templateType}
              onChange={(e) => setTemplateType(e.target.value as any)}
              className="w-full h-10 bg-background border border-border rounded-xl px-3 py-1 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-primary text-foreground transition-colors cursor-pointer hover:bg-background/80"
            >
              <option value="welcome_cohort2">🎉 Welcome to Cohort 2 (Paid & Enrolled — WhatsApp Community Link)</option>
            </select>
          </div>
        )}

        {/* 2. Choose Method */}
        {!running && !done && (
          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
              3. Choose Notification Method
            </label>
            <div className="flex border-b border-border/60">
              <button
                type="button"
                onClick={() => setMethod("resend")}
                className={`flex-1 pb-2.5 text-sm font-semibold border-b-2 transition-colors ${method === "resend"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
              >
                {emailProvider === "brevo" ? "Brevo API (Auto)" : "Resend API (Auto)"}
              </button>
              <button
                type="button"
                onClick={() => setMethod("mailto")}
                className={`flex-1 pb-2.5 text-sm font-semibold border-b-2 transition-colors ${method === "mailto"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
              >
                Mail Client (mailto)
              </button>
              <button
                type="button"
                onClick={() => setMethod("whatsapp")}
                className={`flex-1 pb-2.5 text-sm font-semibold border-b-2 transition-colors ${method === "whatsapp"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
              >
                WhatsApp Blast
              </button>
            </div>
          </div>
        )}

        {/* Method Panels */}
        {!running && !done && (
          <div className="space-y-4">
            {method === "resend" && (
              <div className="space-y-3">
                <div className="rounded-xl border border-border bg-card/40 p-4 text-xs space-y-1.5">
                  <h4 className="font-bold text-foreground text-sm">
                    {emailProvider === "brevo" ? "Brevo Configuration" : "Resend Configuration"}
                  </h4>
                  {emailProvider === "brevo" ? (
                    brevoKey ? (
                      <p className="text-primary font-medium flex items-center gap-1">
                        <span>✓ Brevo Key Configured</span>
                      </p>
                    ) : (
                      <p className="text-destructive font-semibold">
                        ✕ No Brevo API key found. Add it in the Settings panel (⚙️) first.
                      </p>
                    )
                  ) : (
                    resendKey ? (
                      <p className="text-primary font-medium flex items-center gap-1">
                        <span>✓ Resend Key Configured</span>
                      </p>
                    ) : (
                      <p className="text-destructive font-semibold">
                        ✕ No Resend API key found. Add it in the Settings panel (⚙️) first.
                      </p>
                    )
                  )}
                  <p className="text-muted-foreground text-[11px]">
                    Sender email: <strong className="text-foreground">{senderEmail || (emailProvider === "brevo" ? "academy@ugettech.com" : "onboarding@resend.dev")}</strong>
                  </p>
                </div>

                {/* Send Limit setting */}
                <div className="space-y-1.5 bg-card/10 border border-border/40 rounded-xl p-3">
                  <label htmlFor="send_limit" className="block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Limit Sending (first N recipients):
                  </label>
                  <Input
                    id="send_limit"
                    type="number"
                    min="1"
                    max={targets.length.toString()}
                    value={sendLimit}
                    onChange={(e) => setSendLimit(e.target.value)}
                    placeholder={`e.g. 1, 5, 10... Leave empty to send to all ${targets.length}`}
                    className="h-9 text-xs bg-background/50 border-border/80 focus-visible:ring-primary"
                  />
                  <p className="text-[9px] text-muted-foreground">
                    Tip: Enter 1 to send a single email to the first unpaid student.
                  </p>
                </div>

                {/* Template Preview */}
                <div className="rounded-xl border border-border bg-card/20 overflow-hidden">
                  <div className="bg-card/65 px-4 py-2 border-b border-border/60 flex justify-between items-center text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
                    <span>Email Template Preview ({previewApp.full_name})</span>
                  </div>
                  <div className="p-4 text-xs max-h-48 overflow-y-auto space-y-2 bg-background/40">
                    <p className="font-semibold text-foreground">
                      Subject: <span className="font-normal text-muted-foreground">{previewSubject}</span>
                    </p>
                    <div className="border-t border-border/30 pt-2 text-muted-foreground whitespace-pre-wrap font-mono leading-relaxed text-[11px]">
                      {previewText}
                    </div>
                  </div>
                </div>

                {(() => {
                  const limitNum = sendLimit ? parseInt(sendLimit, 10) : 0;
                  const activeTargets = limitNum > 0 ? targets.slice(0, limitNum) : targets;
                  return (
                    <Button
                      onClick={sendAll}
                      disabled={!(emailProvider === "brevo" ? brevoKey : resendKey) || activeTargets.length === 0}
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                    >
                      Send to {activeTargets.length} Student{activeTargets.length !== 1 ? "s" : ""} via {emailProvider === "brevo" ? "Brevo" : "Resend"}
                    </Button>
                  );
                })()}
              </div>
            )}

            {method === "mailto" && (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground leading-relaxed bg-primary/5 p-3 rounded-lg border border-primary/10">
                  💡 Click <strong>Open Mail Client</strong> next to each registrant to generate a personalized email in your device's default mail application. Useful for small batches.
                </p>

                <div className="max-h-60 overflow-y-auto border border-border bg-card/30 rounded-xl divide-y divide-border/40">
                  {targets.map((app) => {
                    const subject = `Welcome to Uget Academy Cohort 2 🎉 — Enrollment Confirmed`;
                    const text = buildWelcomeCohort2EmailText(app.full_name, app.track);
                    const mailto = `mailto:${app.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
                    return (
                      <div key={app.id} className="flex items-center justify-between p-3 text-xs">
                        <div className="truncate max-w-[65%] pr-2">
                          <p className="font-semibold text-foreground truncate">{app.full_name}</p>
                          <p className="text-muted-foreground text-[10px] truncate">{app.email}</p>
                        </div>
                        <a
                          href={mailto}
                          onClick={() => onNotifiedBatch && onNotifiedBatch([app.id])}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-card/90 hover:border-primary/50 text-[11px] font-semibold text-foreground transition-all shrink-0"
                        >
                          <Send className="h-3 w-3 text-primary" /> Open Mail Client
                        </a>
                      </div>
                    );
                  })}
                  {targets.length === 0 && (
                    <p className="p-4 text-center text-muted-foreground text-xs">No recipients matching your selection.</p>
                  )}
                </div>
              </div>
            )}

            {method === "whatsapp" && (
              <div className="space-y-3">
                <div className="flex justify-between items-center bg-primary/5 p-3 rounded-lg border border-primary/10">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    💡 Click <strong>Chat</strong> to open WhatsApp Web/App pre-filled with the message, or copy text templates below.
                  </p>
                  {targets.length > 0 && (
                    <button
                      type="button"
                      onClick={handleCopyAllWhatsApp}
                      className="text-xs text-primary hover:underline font-semibold flex items-center gap-1 shrink-0 ml-2"
                    >
                      {copiedAppId === "all_wa" ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Copied All!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy All Templates
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="max-h-60 overflow-y-auto border border-border bg-card/30 rounded-xl divide-y divide-border/40">
                  {targets.map((app) => {
                    const waLink = `https://wa.me/${cleanPhone(app.phone)}?text=${encodeURIComponent(getWhatsAppMsg(app))}`;
                    return (
                      <div key={app.id} className="flex items-center justify-between p-3 text-xs">
                        <div className="truncate max-w-[50%] pr-2">
                          <div className="flex items-center gap-1.5">
                            <p className="font-semibold text-foreground truncate">{app.full_name}</p>
                            {messagedIds[app.id] && (
                              <span className="inline-flex items-center gap-0.5 rounded bg-green-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-green-400 border border-green-500/30 shrink-0">
                                ✓ Sent
                              </span>
                            )}
                          </div>
                          <p className="text-muted-foreground text-[10px] truncate">
                            {app.phone || "No phone number"}
                          </p>
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopyMsg(app)}
                            className="inline-flex items-center justify-center h-8 px-2.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/50 text-[11px] transition-all"
                            title="Copy message text"
                          >
                            {copiedAppId === app.id ? (
                              <Check className="h-3.5 w-3.5 text-primary" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                          {app.phone && (
                            <a
                              href={waLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => {
                                setMessagedIds((prev) => ({ ...prev, [app.id]: true }));
                                if (onNotifiedBatch) onNotifiedBatch([app.id]);
                              }}
                              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-border bg-card text-green-400 hover:text-green-300 hover:border-green-500/50 text-[11px] transition-all"
                            >
                              <MessageSquare className="h-3.5 w-3.5" /> Chat
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {targets.length === 0 && (
                    <p className="p-4 text-center text-muted-foreground text-xs">No recipients matching your selection.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Progress View */}
        {(running || done) && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Sending Progress</span>
              <span className="font-semibold font-mono">
                {sent + failed} / {targets.length}
              </span>
            </div>
            <div className="h-2 rounded-full bg-border overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${targets.length ? ((sent + failed) / targets.length) * 100 : 0}%`,
                  background: "var(--gradient-brand)",
                }}
              />
            </div>
            <div className="max-h-48 overflow-y-auto space-y-1 rounded-xl border border-border/60 bg-card/30 p-3">
              {targets.map((app) => (
                <div key={app.id} className="flex items-center justify-between text-xs py-0.5">
                  <span className="text-muted-foreground truncate max-w-[70%]">
                    {app.full_name}
                  </span>
                  <span>
                    {progress[app.id] === "ok" ? (
                      <span className="text-primary font-medium">✓ Sent</span>
                    ) : progress[app.id] === "err" ? (
                      <span className="text-destructive font-medium">✕ Failed</span>
                    ) : (
                      <span className="text-muted-foreground">
                        {running ? "Pending…" : "–"}
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>
            {done && (
              <div className="rounded-lg border border-primary/45 bg-primary/10 px-4 py-2.5 text-sm text-primary font-medium animate-fade-in">
                🎉 Complete! {sent} emails sent successfully, {failed} failed.
              </div>
            )}
          </div>
        )}

        {/* Footer actions */}
        {done && (
          <Button
            onClick={() => {
              setDone(false);
              setProgress({});
            }}
            className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold"
          >
            Start Over / Reset Modal
          </Button>
        )}
      </div>
    </div>
  );
}

// ─── Referrer details modal (view all applicants under a referrer) ────────────
function ReferrerDetailsModal({
  referrer,
  applications,
  onClose,
}: {
  referrer: any;
  applications: any[];
  onClose: () => void;
}) {
  const referredApps = applications.filter(
    (a) => a.referral_code?.trim().toUpperCase() === referrer.code?.trim().toUpperCase()
  );
  const paidApps = referredApps.filter((a) => a.payment_status === "Paid");

  function exportCsv() {
    const headers = ["Full Name", "Email", "Phone", "Track", "Payment Status", "Payment Ref", "Created At"];
    const rows = referredApps.map((a) => [
      a.full_name || "",
      a.email || "",
      a.phone || "",
      a.track || "",
      a.payment_status || "Unpaid",
      a.payment_ref || "",
      a.created_at ? new Date(a.created_at).toLocaleDateString() : "",
    ]);
    const csvContent = [headers, ...rows]
      .map((e) => e.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `referrals_${referrer.code}_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <span>👥</span>
              <span>Students Referred by {referrer.referrer_name} ({referrer.code})</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {referredApps.length} total registered · {paidApps.length} confirmed paid
            </p>
          </div>
          <div className="flex items-center gap-2">
            {referredApps.length > 0 && (
              <Button size="sm" variant="outline" onClick={exportCsv} className="text-xs">
                📥 Export CSV
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={onClose}>
              ✕
            </Button>
          </div>
        </div>

        {referredApps.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground text-sm space-y-2">
            <p className="text-3xl">📭</p>
            <p>No applicants have registered with the referral code <strong>{referrer.code}</strong> yet.</p>
            <p className="text-xs">
              Direct Referral Link: <code className="bg-muted px-2 py-0.5 rounded font-mono">https://www.uget-enrollment.online/?ref={referrer.code}</code>
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Full Name</TableHead>
                  <TableHead>Track</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {referredApps.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="text-xs whitespace-nowrap">
                      {a.created_at ? new Date(a.created_at).toLocaleDateString() : "—"}
                    </TableCell>
                    <TableCell className="font-semibold text-foreground whitespace-nowrap">
                      {a.full_name}
                    </TableCell>
                    <TableCell className="text-xs whitespace-nowrap">{a.track}</TableCell>
                    <TableCell className="text-xs whitespace-nowrap font-mono">{a.email}</TableCell>
                    <TableCell className="text-xs whitespace-nowrap">{a.phone}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {a.payment_status === "Paid" ? (
                        <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-400 border border-emerald-500/30">
                          ✅ Paid
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-yellow-500/20 px-2 py-0.5 text-[11px] font-bold text-yellow-400 border border-yellow-500/30">
                          ⏳ Unpaid
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main dashboard ───────────────────────────────────────────────────────────
function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [applications, setApplications] = useState<any[]>([]);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refName, setRefName] = useState("");
  const [refCode, setRefCode] = useState("");
  const [customRefCode, setCustomRefCode] = useState("");
  const [selectedReferrerDetail, setSelectedReferrerDetail] = useState<any | null>(null);
  const [copiedRefCode, setCopiedRefCode] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("paid_students");
  const [notifyApp, setNotifyApp] = useState<any | null>(null);
  const [selectedBioApp, setSelectedBioApp] = useState<any | null>(null);
  const [showBulk, setShowBulk] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<string>("created_at");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const [notifiedFilter, setNotifiedFilter] = useState<"all" | "yes" | "no">("all");
  const [selectedCohort, setSelectedCohort] = useState<"all" | "Cohort 1" | "Cohort 2">("all");
  const [notifiedApps, setNotifiedApps] = useState<Record<string, boolean>>(() => {
    try {
      const stored = localStorage.getItem("uget_notified_apps");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.reduce((acc: Record<string, boolean>, id: string) => {
            acc[id] = true;
            return acc;
          }, {});
        }
      }
    } catch (e) {
      console.error("Error parsing uget_notified_apps", e);
    }
    return {};
  });

  const toggleNotified = (id: string) => {
    setNotifiedApps((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      const ids = Object.keys(next).filter((key) => next[key]);
      localStorage.setItem("uget_notified_apps", JSON.stringify(ids));
      return next;
    });
  };

  const markBatchNotified = (ids: string[]) => {
    setNotifiedApps((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        next[id] = true;
      });
      const allIds = Object.keys(next).filter((key) => next[key]);
      localStorage.setItem("uget_notified_apps", JSON.stringify(allIds));
      return next;
    });
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const renderSortableHeader = (field: string, label: string) => {
    const isActive = sortField === field;
    return (
      <TableHead
        className="cursor-pointer hover:bg-muted/40 transition-colors select-none py-3"
        onClick={() => handleSort(field)}
      >
        <div className="flex items-center gap-1.5">
          <span>{label}</span>
          {isActive ? (
            sortDirection === "asc" ? (
              <ChevronUp className="h-3.5 w-3.5 text-primary shrink-0" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-primary shrink-0" />
            )
          ) : (
            <ArrowUpDown className="h-3 w-3 text-muted-foreground/30 shrink-0" />
          )}
        </div>
      </TableHead>
    );
  };

  const filteredAndSortedApplications = useMemo(() => {
    let result = [...applications];

    // 1. Search Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((app) => {
        return (
          app.full_name?.toLowerCase().includes(q) ||
          app.email?.toLowerCase().includes(q) ||
          app.phone?.toLowerCase().includes(q) ||
          app.track?.toLowerCase().includes(q) ||
          app.payment_status?.toLowerCase().includes(q) ||
          app.payment_sender?.toLowerCase().includes(q) ||
          app.payment_ref?.toLowerCase().includes(q) ||
          app.referral_code?.toLowerCase().includes(q)
        );
      });
    }

    // 1.5. Notified Filter
    if (notifiedFilter !== "all") {
      result = result.filter((app) => {
        const isNotified = Boolean(notifiedApps[app.id]);
        return notifiedFilter === "yes" ? isNotified : !isNotified;
      });
    }

    // 1.8. Cohort Filter
    if (selectedCohort !== "all") {
      result = result.filter((app) => {
        const c = app.cohort || "Cohort 1";
        return c === selectedCohort;
      });
    }

    // 2. Sort Logic
    result.sort((a, b) => {
      if (sortField === "notified") {
        const aVal = notifiedApps[a.id] ? 1 : 0;
        const bVal = notifiedApps[b.id] ? 1 : 0;
        return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
      }

      let aVal = a[sortField];
      let bVal = b[sortField];

      // Handle null/undefined values
      if (aVal === null || aVal === undefined) aVal = "";
      if (bVal === null || bVal === undefined) bVal = "";

      // Special handling for created_at (dates)
      if (sortField === "created_at") {
        const aDate = new Date(aVal).getTime();
        const bDate = new Date(bVal).getTime();
        return sortDirection === "asc" ? aDate - bDate : bDate - aDate;
      }

      // Special handling for fee (derived from track) or amount paid
      if (sortField === "fee") {
        aVal = COURSE_FEES[a.track] ?? 0;
        bVal = COURSE_FEES[b.track] ?? 0;
      }

      // Convert to string for comparisons if they are strings
      if (typeof aVal === "string") {
        return sortDirection === "asc"
          ? aVal.localeCompare(bVal as string)
          : (bVal as string).localeCompare(aVal);
      }

      // For numbers
      return sortDirection === "asc"
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });

    return result;
  }, [applications, searchQuery, sortField, sortDirection]);

  const toggleRow = (id: string) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Settings (persisted in localStorage or environment variables)
  const [emailProvider, setEmailProvider] = useState<"resend" | "brevo">(
    () => {
      if (typeof window !== "undefined") {
        return (localStorage.getItem("uget_email_provider") as "resend" | "brevo" | null) || "resend";
      }
      return "resend";
    }
  );
  const [resendKey, setResendKey] = useState(
    () => {
      if (typeof window !== "undefined") {
        return localStorage.getItem("uget_resend_key") || (import.meta.env.VITE_RESEND_API_KEY as string | undefined) || "";
      }
      return "";
    }
  );
  const [brevoKey, setBrevoKey] = useState(
    () => {
      if (typeof window !== "undefined") {
        return localStorage.getItem("uget_brevo_key") || (import.meta.env.VITE_BREVO_API_KEY as string | undefined) || "";
      }
      return "";
    }
  );
  const [senderEmail, setSenderEmail] = useState(
    () => {
      if (typeof window !== "undefined") {
        return localStorage.getItem("uget_sender_email") || (import.meta.env.VITE_SENDER_EMAIL as string | undefined) || "";
      }
      return "";
    }
  );
  const [paymentUrl, setPaymentUrl] = useState(
    () => {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("uget_payment_url");
        if (
          !stored ||
          stored.includes("uget-enrollment.online") ||
          stored.includes("uget-blog-seven.vercel.app") ||
          stored.includes("enroll.vercel.app")
        ) {
          localStorage.setItem("uget_payment_url", "https://www.uget-enrollment.online/payment");
          return "https://www.uget-enrollment.online/payment";
        }
        return stored;
      }
      return "https://www.uget-enrollment.online/payment";
    }
  );

  function saveSettings(provider: "resend" | "brevo", resKey: string, brevKey: string, email: string, url: string) {
    if (typeof window !== "undefined") {
      localStorage.setItem("uget_email_provider", provider);
      localStorage.setItem("uget_resend_key", resKey);
      localStorage.setItem("uget_brevo_key", brevKey);
      localStorage.setItem("uget_sender_email", email);
      localStorage.setItem("uget_payment_url", url);
    }
    setEmailProvider(provider);
    setResendKey(resKey);
    setBrevoKey(brevKey);
    setSenderEmail(email);
    setPaymentUrl(url);
  }

  const [sendingCorrection, setSendingCorrection] = useState(false);

  const sendCorrectionEmails = async () => {
    const notifiedIds = Object.keys(notifiedApps).filter((id) => notifiedApps[id]);
    const targets = applications.filter((app) => notifiedIds.includes(app.id));

    if (targets.length === 0) {
      alert("No notified candidates found in this browser to send reminders to.");
      return;
    }

    const activeKey = emailProvider === "brevo" ? brevoKey : resendKey;
    if (!activeKey) {
      alert(`Please configure your ${emailProvider === "brevo" ? "Brevo" : "Resend"} API Key in Settings first.`);
      return;
    }

    const confirmSend = window.confirm(
      `This will send a professional check-in/reminder email to ${targets.length} candidates who were notified. Are you sure you want to proceed?`
    );
    if (!confirmSend) return;

    setSendingCorrection(true);
    let successCount = 0;
    let failCount = 0;

    for (const app of targets) {
      const fee = COURSE_FEES[app.track] ?? 0;
      const personalizedPaymentUrl = paymentUrl.includes("?")
        ? `${paymentUrl}&id=${app.id}`
        : `${paymentUrl}?id=${app.id}`;

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <body style="margin:0;padding:24px;background:#13111c;font-family:Inter,Arial,sans-serif;color:#f0eeff;">
          <div style="max-width:600px;margin:0 auto;background:rgba(120,80,220,0.05);border:1px solid rgba(120,100,220,0.25);border-radius:12px;padding:32px;">
            <p style="font-size:11px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:#06b6d4;margin:0 0 8px;">Uget Academy</p>
            <h2 style="color:#ffffff;margin-top:0;">Scholarship Offer & Enrollment Check-in</h2>
            
            <p style="font-size:14px;line-height:1.6;color:#d0c8f0;">
              Hello <strong>${app.full_name}</strong>,
            </p>
            <p style="font-size:14px;line-height:1.6;color:#d0c8f0;">
              We are reaching out to check in on your scholarship enrollment progress. As we prepare learning dashboard setups and onboarding schedules for Cohort 1, we want to ensure your spot is secured.
            </p>
            <p style="font-size:14px;line-height:1.6;color:#d0c8f0;">
              If you have already made your commitment fee transfer (or are about to do so), please visit your enrollment portal to confirm your payment details and <strong>upload your receipt (Image or PDF)</strong> for verification:
            </p>
            
            <div style="margin:24px 0;text-align:center;">
              <a href="${personalizedPaymentUrl}" style="display:inline-block;padding:12px 24px;background:#7c3aed;color:#ffffff;text-decoration:none;font-weight:bold;border-radius:30px;font-size:14px;box-shadow:0 4px 12px rgba(124,58,237,0.35);">
                💳 Open Portal & Confirm Payment
              </a>
            </div>
            
            <p style="font-size:14px;line-height:1.6;color:#d0c8f0;">
              If you require a localized country payment option (for candidates outside Nigeria) or have any questions about the enrollment timeline, please chat with our coordinator on our official WhatsApp line:
            </p>
            
            <div style="margin:24px 0;text-align:center;">
              <a href="https://wa.me/2348106175131" style="display:inline-block;padding:12px 24px;background:#25d366;color:#ffffff;text-decoration:none;font-weight:bold;border-radius:30px;font-size:14px;box-shadow:0 4px 12px rgba(37,211,102,0.3);">
                💬 Contact Coordinator on WhatsApp
              </a>
            </div>
            
            <p style="font-size:13px;color:#8b83b0;margin-top:32px;border-top:1px solid rgba(120,100,220,0.15);padding-top:16px;line-height:1.6;">
              Please make sure to message us only at our official line <strong>+234 810 617 5131</strong> for any WhatsApp updates. We look forward to welcoming you as a scholar!
            </p>
          </div>
        </body>
        </html>
      `;

      const textContent = `Hello ${app.full_name},\n\nWe are reaching out to check in on your scholarship enrollment progress for Uget Academy.\n\nTo secure your spot, please confirm your commitment fee transfer and upload your receipt (Image or PDF) directly on your personalized enrollment portal:\n${personalizedPaymentUrl}\n\nIf you require international/localized payment options or have any questions, please contact our admissions coordinator on our official WhatsApp line (+234 810 617 5131):\nhttps://wa.me/2348106175131\n\nWarm regards,\nUget Academy Team`;

      try {
        const result = await sendEmailFn({
          data: {
            provider: emailProvider,
            resendKey,
            brevoKey,
            from: senderEmail || (emailProvider === "brevo" ? "academy@ugettech.com" : "onboarding@resend.dev"),
            to: [app.email],
            subject: "Correction: Uget Academy WhatsApp Support Line",
            html: htmlContent,
            text: textContent,
          },
        });
        if (result.success) {
          successCount++;
        } else {
          failCount++;
        }
      } catch {
        failCount++;
      }

      // Delay to avoid rate limiting
      await new Promise((r) => setTimeout(r, 200));
    }

    setSendingCorrection(false);
    alert(`Finished sending correction emails!\nSent successfully: ${successCount}\nFailed: ${failCount}`);
  };

  useEffect(() => {
    async function fetchData() {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const [appsRes, refsRes, paymentsRes] = await Promise.all([
        supabase
          .from("scholarship_applications")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("referral_codes")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("payments")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

      const paymentsMap = new Map();
      if (paymentsRes.data) {
        for (const p of paymentsRes.data) {
          paymentsMap.set(p.application_id, p);
        }
      }

      const COHORT_2_START_MS = Date.UTC(2026, 10, 1); // Nov 1, 2026 (0-indexed month: 10 = Nov)
      const isCohort2Date = (dateStr?: string | null) => {
        if (!dateStr) return false;
        const ms = new Date(dateStr).getTime();
        return !Number.isNaN(ms) && ms >= COHORT_2_START_MS;
      };

      if (appsRes.data) {
        const mapped = appsRes.data.map((app: any) => {
          const p = paymentsMap.get(app.id) || (Array.isArray(app.payments) ? app.payments[0] : app.payments);
          const paymentStatus = p?.payment_status || app.payment_status || "Unpaid";
          const paymentDate = p?.payment_date || app.payment_date || null;
          const resolvedCohort =
            app.cohort ||
            (paymentStatus === "Paid" && (isCohort2Date(paymentDate) || isCohort2Date(app.created_at))
              ? "Cohort 2"
              : "Cohort 1");

          return {
            ...app,
            payment_id: p?.id || null,
            cohort: resolvedCohort,
            payment_status: paymentStatus,
            payment_sender: p?.payment_sender || app.payment_sender || null,
            payment_amount: p?.payment_amount ?? app.payment_amount ?? null,
            payment_date: paymentDate,
            payment_ref: p?.payment_ref || app.payment_ref || null,
          };
        });
        setApplications(mapped);
      }
      if (refsRes.data) setReferrals(refsRes.data);
      setLoading(false);
    }
    fetchData();
  }, []);

  const downloadCSV = () => {
    if (!applications.length) return;
    const headers = Object.keys(applications[0]);
    const csvContent = [
      headers.join(","),
      ...applications.map((row) =>
        headers
          .map((header) => {
            const val = row[header];
            return `"${String(val !== null && val !== undefined ? val : "").replace(/"/g, '""')}"`;
          })
          .join(","),
      ),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute(
      "download",
      `uget-applications-${new Date().toISOString().split("T")[0]}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export functions specifically formatted for importing into the Uget Academy platform
  const exportAcademyBioJson = (onlyPaid = true) => {
    const list = onlyPaid
      ? applications.filter(
        (a) => a.payment_status === "Paid" || a.payment_status === "Pending Verification",
      )
      : applications;

    if (!list.length) {
      alert(onlyPaid ? "No paid/verified candidates found to export." : "No applications found.");
      return;
    }

    const payload = {
      source_platform: "Uget Academy Admissions Portal",
      export_version: "2.0",
      cohort: "Cohort 1",
      exported_at: new Date().toISOString(),
      export_filter: onlyPaid ? "verified_and_pending_paid" : "all_candidates",
      total_students: list.length,
      students: list.map(formatBioForAcademy),
    };

    downloadJsonFile(
      payload,
      `uget_academy_${onlyPaid ? "paid_students" : "all_candidates"}_bio_${new Date().toISOString().split("T")[0]}.json`,
    );
  };

  const exportAcademyBioCsv = (onlyPaid = true) => {
    const list = onlyPaid
      ? applications.filter(
        (a) => a.payment_status === "Paid" || a.payment_status === "Pending Verification",
      )
      : applications;

    if (!list.length) {
      alert(onlyPaid ? "No paid/verified candidates found to export." : "No applications found.");
      return;
    }

    downloadCsvFile(
      list,
      `uget_academy_${onlyPaid ? "paid_students" : "all_candidates"}_bio_${new Date().toISOString().split("T")[0]}.csv`,
    );
  };

  function copyReferralLink(code: string) {
    const base = typeof window !== "undefined" && window.location.origin
      ? (window.location.origin.includes("localhost") ? "https://www.uget-enrollment.online" : window.location.origin)
      : "https://www.uget-enrollment.online";
    const link = `${base}/?ref=${encodeURIComponent(code)}`;
    navigator.clipboard.writeText(link);
    setCopiedRefCode(code);
    setTimeout(() => setCopiedRefCode(null), 2500);
  }

  const generateReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refName || !supabase) return;
    const cleanName = refName
      .split(" ")[0]
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase();
    const randomHex = Math.floor(Math.random() * 65535)
      .toString(16)
      .toUpperCase()
      .padStart(4, "0");
    const code = customRefCode.trim()
      ? customRefCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "")
      : `${cleanName}-${randomHex}`;
    const { data, error } = await supabase
      .from("referral_codes")
      .insert({ referrer_name: refName, code })
      .select();
    if (!error && data) {
      setReferrals([data[0], ...referrals]);
      setRefName("");
      setCustomRefCode("");
      setRefCode(code);
    } else {
      alert("Error generating referral code: " + (error?.message ?? "Unknown error"));
    }
  };

  const deleteReferral = async (id: string) => {
    if (!supabase) return;
    if (!confirm("Are you sure you want to delete this referral code?")) return;
    const { error } = await supabase.from("referral_codes").delete().eq("id", id);
    if (!error) {
      setReferrals(referrals.filter((ref) => ref.id !== id));
    }
  };

  const deleteApplication = async (id: string) => {
    if (!supabase) return;
    if (!confirm("Are you sure you want to delete this applicant and all their associated records?")) return;

    try {
      await supabase.from("payments").delete().eq("application_id", id);
    } catch (_) { }

    const { error } = await supabase.from("scholarship_applications").delete().eq("id", id);
    if (!error) {
      setApplications((prev) => prev.filter((a) => a.id !== id));
    } else {
      alert("Error deleting application: " + error.message);
    }
  };

  const purgeUnpaidApplications = async () => {
    if (!supabase) return;
    const unpaidList = applications.filter((a) => {
      const s = a.payment_status;
      return !s || s === "Unpaid";
    });
    if (unpaidList.length === 0) {
      alert("No unpaid applications found. All candidates in the database have paid or are verified!");
      return;
    }
    const paidCount = applications.length - unpaidList.length;
    const confirmed = confirm(
      `⚠️ PERMANENT DELETE CONFIRMATION:\n\n` +
      `You are about to delete ${unpaidList.length} UNPAID applicants from the database.\n\n` +
      `🛡️ SAFETY GUARANTEE: All ${paidCount} students who PAID will be strictly PRESERVED.\n\n` +
      `Are you sure you want to proceed?`
    );
    if (!confirmed) return;

    try {
      const ids = unpaidList.map((a) => a.id);
      const batchSize = 40;
      for (let i = 0; i < ids.length; i += batchSize) {
        const batch = ids.slice(i, i + batchSize);
        try {
          await supabase.from("payments").delete().in("application_id", batch);
        } catch (_) { }
        const { error } = await supabase
          .from("scholarship_applications")
          .delete()
          .in("id", batch);
        if (error) throw error;
      }

      setApplications((prev) => prev.filter((a) => a.payment_status === "Paid" || a.payment_status === "Pending Verification"));
      alert(`✅ Successfully purged ${unpaidList.length} unpaid applications!\n\nAll ${paidCount} paid students remain safe and intact in the database.`);
    } catch (err: any) {
      alert("Error purging unpaid applications: " + (err.message || err));
    }
  };

  async function updatePaymentStatus(id: string, status: string) {
    if (!supabase) return;
    try {
      const { data: existing } = await supabase
        .from("payments")
        .select("id")
        .eq("application_id", id)
        .maybeSingle();

      let err = null;
      if (existing) {
        const res = await supabase
          .from("payments")
          .update({ payment_status: status })
          .eq("application_id", id);
        err = res.error;
      } else {
        const res = await supabase
          .from("payments")
          .insert({ application_id: id, payment_status: status });
        err = res.error;
      }

      if (!err) {
        setApplications((prev) =>
          prev.map((a) => (a.id === id ? { ...a, payment_status: status } : a)),
        );
      } else {
        alert("Error updating payment status: " + err.message);
      }
    } catch (e: any) {
      alert("Error: " + (e.message || e));
    }
  }

  const paid = applications.filter((a) => a.payment_status === "Paid");
  const pending = applications.filter((a) => a.payment_status === "Pending Verification");
  const unpaid = applications.filter(
    (a) => !a.payment_status || a.payment_status === "Unpaid",
  );

  const cohort1Apps = applications.filter((a) => !a.cohort || a.cohort === "Cohort 1");
  const cohort2Apps = applications.filter((a) => a.cohort === "Cohort 2");

  const cohort1Paid = cohort1Apps.filter((a) => a.payment_status === "Paid");
  const cohort1Pending = cohort1Apps.filter((a) => a.payment_status === "Pending Verification");
  const cohort1Unpaid = cohort1Apps.filter((a) => !a.payment_status || a.payment_status === "Unpaid");

  const cohort2Paid = cohort2Apps.filter((a) => a.payment_status === "Paid");
  const cohort2TotalRevenue = cohort2Paid.reduce(
    (sum, a) => sum + (Number(a.payment_amount) || 3148),
    0,
  );

  function PaymentBadge({ status }: { status: string | null }) {
    if (status === "Paid")
      return (
        <span className="inline-flex items-center rounded-full bg-primary/20 px-2 py-0.5 text-xs font-semibold text-primary">
          ✅ Paid
        </span>
      );
    if (status === "Pending Verification")
      return (
        <span className="inline-flex items-center rounded-full bg-yellow-500/20 px-2 py-0.5 text-xs font-semibold text-yellow-400">
          ⏳ Pending
        </span>
      );
    return (
      <span className="inline-flex items-center rounded-full bg-destructive/20 px-2 py-0.5 text-xs font-semibold text-destructive">
        ❌ Unpaid
      </span>
    );
  }


  const renderApplicationsTable = (appsList: any[]) => {
    return (
      <div className="overflow-x-auto whitespace-nowrap">
        <Table>
          <TableHeader>
            <TableRow>
              {renderSortableHeader("created_at", "Date")}
              {renderSortableHeader("track", "Track")}
              {renderSortableHeader("full_name", "Full Name")}
              {renderSortableHeader("email", "Email")}
              {renderSortableHeader("phone", "Phone")}
              {renderSortableHeader("gender", "Gender")}
              {renderSortableHeader("date_of_birth", "DOB")}
              {renderSortableHeader("state_region", "State/Region")}
              {renderSortableHeader("country", "Country")}
              {renderSortableHeader("highest_qualification", "Highest Qual.")}
              {renderSortableHeader("institution", "Institution")}
              {renderSortableHeader("course_of_study", "Course of Study")}
              {renderSortableHeader("current_status", "Current Status")}
              {renderSortableHeader("studied_before", "Studied Before")}
              {renderSortableHeader("experience_level", "Exp. Level")}
              {renderSortableHeader("has_computer", "Has Computer")}
              {renderSortableHeader("has_internet", "Has Internet")}
              {renderSortableHeader("can_commit", "Can Commit")}
              {renderSortableHeader("heard_from", "Heard From")}
              {renderSortableHeader("referral_code", "Referral Code")}
              {renderSortableHeader("signature", "Signature")}
              {renderSortableHeader("agreed_to_terms", "Agreed to Terms")}
              {renderSortableHeader("notified", "Notified")}
              {renderSortableHeader("payment_status", "Payment Status")}
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={24} className="text-center py-4">
                  Loading...
                </TableCell>
              </TableRow>
            ) : appsList.length === 0 ? (
              <TableRow>
                <TableCell colSpan={24} className="text-center py-4">
                  No applications found.
                </TableCell>
              </TableRow>
            ) : (
              appsList.map((app, i) => (
                <Fragment key={app.id || i}>
                  <TableRow
                    onClick={() => toggleRow(app.id)}
                    className="cursor-pointer hover:bg-muted/40 transition-colors"
                  >
                    <TableCell>
                      {new Date(app.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>{app.track}</TableCell>
                    <TableCell className="font-medium flex items-center gap-1">
                      {expandedRows[app.id] ? (
                        <ChevronUp className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      )}
                      {app.full_name}
                    </TableCell>
                    <TableCell>{app.email}</TableCell>
                    <TableCell>{app.phone}</TableCell>
                    <TableCell>{app.gender}</TableCell>
                    <TableCell>{app.date_of_birth || "—"}</TableCell>
                    <TableCell>{app.state_region}</TableCell>
                    <TableCell>{app.country}</TableCell>
                    <TableCell>{app.highest_qualification}</TableCell>
                    <TableCell>{app.institution || "—"}</TableCell>
                    <TableCell>{app.course_of_study || "—"}</TableCell>
                    <TableCell>{app.current_status}</TableCell>
                    <TableCell>{app.studied_before ? "Yes" : "No"}</TableCell>
                    <TableCell>{app.experience_level}</TableCell>
                    <TableCell>{app.has_computer ? "Yes" : "No"}</TableCell>
                    <TableCell>{app.has_internet ? "Yes" : "No"}</TableCell>
                    <TableCell>{app.can_commit ? "Yes" : "No"}</TableCell>
                    <TableCell>{app.heard_from}</TableCell>
                    <TableCell>{app.referral_code || "—"}</TableCell>
                    <TableCell>{app.signature}</TableCell>
                    <TableCell>{app.agreed_to_terms ? "Yes" : "No"}</TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => toggleNotified(app.id)}
                        className="focus:outline-none select-none text-left"
                        title="Click to toggle notification status"
                      >
                        {notifiedApps[app.id] ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-green-500/15 text-green-400 border border-green-500/20">
                            ✅ Notified
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-zinc-500/10 text-muted-foreground border border-zinc-500/15">
                            ⏳ Not Sent
                          </span>
                        )}
                      </button>
                    </TableCell>
                    <TableCell>
                      <PaymentBadge status={app.payment_status} />
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-1.5 items-center flex-wrap">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs border-primary/40 text-primary hover:bg-primary/10 whitespace-nowrap"
                          title="Extract and view complete student bio for Uget Academy"
                          onClick={() => setSelectedBioApp(app)}
                        >
                          🎓 Bio
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs whitespace-nowrap"
                          onClick={() => setNotifyApp(app)}
                        >
                          Notify
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => toggleRow(app.id)}
                          className="text-xs text-muted-foreground p-1 h-8 w-8"
                        >
                          {expandedRows[app.id] ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="text-xs font-semibold bg-red-600/90 hover:bg-red-700 text-white"
                          onClick={() => deleteApplication(app.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>

                  {expandedRows[app.id] && (
                    <TableRow className="bg-muted/10 border-b border-border/80" onClick={(e) => e.stopPropagation()}>
                      <TableCell colSpan={24} className="p-4">
                        <div className="max-w-3xl rounded-xl border border-border bg-card/65 p-4 space-y-4 shadow-inner">
                          <h4 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                            Payment Verification Details
                          </h4>
                          <div className="grid gap-4 sm:grid-cols-4">
                            <div>
                              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">Sender Name</div>
                              <div className="text-sm font-semibold">{app.payment_sender ?? "—"}</div>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">Reference / Receipt</div>
                              {(() => {
                                if (!app.payment_ref) return <div className="text-sm font-semibold">—</div>;
                                const hasReceipt = app.payment_ref.includes("data:");
                                const parts = app.payment_ref.split(" | ");
                                const refText = parts.length > 1 ? parts[0] : (hasReceipt ? "" : app.payment_ref);
                                const receiptData = hasReceipt ? (parts.length > 1 ? parts[1] : app.payment_ref) : null;
                                const isPdf = hasReceipt && receiptData && receiptData.startsWith("data:application/pdf");
                                return (
                                  <div className="space-y-2">
                                    {refText && <div className="text-sm font-semibold font-mono text-primary/95">{refText}</div>}
                                    {receiptData && (
                                      <div className="mt-1">
                                        <a
                                          href={receiptData}
                                          target="_blank"
                                          rel="noreferrer noopener"
                                          className="inline-flex items-center gap-1 text-primary hover:underline text-xs font-semibold"
                                        >
                                          {isPdf ? "👁️ View PDF Receipt" : "👁️ View Full Receipt"}
                                        </a>
                                        <div className="mt-1.5 rounded-lg overflow-hidden border border-border/40 max-w-[200px] bg-card/50 p-1 flex items-center justify-center">
                                          {isPdf ? (
                                            <div className="p-4 flex flex-col items-center gap-1.5 text-muted-foreground select-none">
                                              <span className="text-2xl">📄</span>
                                              <span className="text-[10px] font-medium">PDF Document</span>
                                            </div>
                                          ) : (
                                            <img
                                              src={receiptData}
                                              alt="Receipt Proof"
                                              className="max-h-36 object-contain rounded"
                                            />
                                          )}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })()}
                            </div>
                            <div>
                              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">Date Paid</div>
                              <div className="text-sm font-semibold">{app.payment_date ?? "—"}</div>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">Amount Paid</div>
                              <div className="text-sm font-bold text-primary">
                                {app.payment_amount ? fmt(app.payment_amount) : "—"}
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2 pt-2">
                            {app.payment_status !== "Paid" && (
                              <Button
                                size="sm"
                                className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs px-4"
                                onClick={() => updatePaymentStatus(app.id, "Paid")}
                              >
                                ✓ Mark as Paid
                              </Button>
                            )}
                            {app.payment_status !== "Unpaid" && app.payment_status !== null && (
                              <Button
                                size="sm"
                                variant="destructive"
                                className="font-semibold text-xs px-4"
                                onClick={() => updatePaymentStatus(app.id, "Unpaid")}
                              >
                                ✕ Mark as Unpaid
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-xs px-4"
                              onClick={() => setNotifyApp(app)}
                            >
                              Notify Student
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              className="text-xs font-semibold px-4 bg-red-600/90 hover:bg-red-700 text-white"
                              onClick={() => deleteApplication(app.id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    );
  };

  return (
    <>
      {notifyApp && (
        <NotifyModal
          app={notifyApp}
          onClose={() => setNotifyApp(null)}
          resendKey={resendKey}
          brevoKey={brevoKey}
          emailProvider={emailProvider}
          senderEmail={senderEmail}
          paymentUrl={paymentUrl}
          onNotified={() => toggleNotified(notifyApp.id)}
        />
      )}
      {showBulk && (
        <BulkEmailModal
          applications={filteredAndSortedApplications}
          onClose={() => setShowBulk(false)}
          resendKey={resendKey}
          brevoKey={brevoKey}
          emailProvider={emailProvider}
          senderEmail={senderEmail}
          paymentUrl={paymentUrl}
          onNotifiedBatch={markBatchNotified}
          notifiedApps={notifiedApps}
        />
      )}

      {selectedBioApp && (
        <Sheet open={Boolean(selectedBioApp)} onOpenChange={(open) => !open && setSelectedBioApp(null)}>
          <SheetContent className="w-full sm:max-w-xl bg-card border-border overflow-y-auto p-6">
            <SheetHeader className="mb-4">
              <SheetTitle className="text-xl font-bold flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" /> Student Bio Details
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                Detailed profile extracted from admissions database for Uget Academy
              </SheetDescription>
            </SheetHeader>
            <StudentBioExtractor student={selectedBioApp} title="Candidate Bio Profile" />
          </SheetContent>
        </Sheet>
      )}

      {selectedReferrerDetail && (
        <ReferrerDetailsModal
          referrer={selectedReferrerDetail}
          applications={applications}
          onClose={() => setSelectedReferrerDetail(null)}
        />
      )}

      <Sheet open={showSettings} onOpenChange={setShowSettings}>
        <SheetContent className="w-full sm:max-w-md bg-card border-border overflow-y-auto">
          <SheetHeader className="mb-6">
            <SheetTitle className="text-xl font-bold flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" /> Admin Settings
            </SheetTitle>
            <SheetDescription className="text-muted-foreground text-xs">
              Configure parameters for email blasting and student payment confirmations. Settings are saved in your local browser.
            </SheetDescription>
          </SheetHeader>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              saveSettings(
                (fd.get("email_provider") as "resend" | "brevo") || "resend",
                fd.get("resend_key") as string,
                fd.get("brevo_key") as string,
                fd.get("sender_email") as string,
                fd.get("payment_url") as string,
              );
              setShowSettings(false);
            }}
            className="space-y-5"
          >
            <div className="space-y-1.5">
              <Label htmlFor="email_provider">Email Provider</Label>
              <select
                id="email_provider"
                name="email_provider"
                defaultValue={emailProvider}
                className="w-full h-10 bg-background border border-border rounded-lg px-3 py-1 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-primary text-foreground transition-colors cursor-pointer hover:bg-background/80"
              >
                <option value="resend">Resend</option>
                <option value="brevo">Brevo (Sendinblue)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="resend_key">Resend API Key</Label>
              <Input
                id="resend_key"
                name="resend_key"
                type="password"
                defaultValue={resendKey}
                placeholder="re_xxxxxxxxxxxxxxxxxxxx"
              />
              <p className="text-[10px] text-muted-foreground">
                Retrieve your key from{" "}
                <a
                  href="https://resend.com/api-keys"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-primary underline"
                >
                  resend.com/api-keys
                </a>
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="brevo_key">Brevo API Key</Label>
              <Input
                id="brevo_key"
                name="brevo_key"
                type="password"
                defaultValue={brevoKey}
                placeholder="xkeysib-xxxxxxxxxxxxxxxxxxxx"
              />
              <p className="text-[10px] text-muted-foreground">
                Retrieve your key from SMTP & API page in your Brevo dashboard.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sender_email">Sender Email ("From" Address)</Label>
              <Input
                id="sender_email"
                name="sender_email"
                type="email"
                defaultValue={senderEmail}
                placeholder="academy@ugettech.com"
              />
              <p className="text-[10px] text-muted-foreground">
                E.g., <code>Uget Academy &lt;academy@ugettech.com&gt;</code> or <code>no-reply@uget.com.ng</code>. Must be a verified sender in your chosen provider.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="payment_url">Payment Page URL</Label>
              <Input
                id="payment_url"
                name="payment_url"
                type="url"
                defaultValue={paymentUrl}
                placeholder="https://www.uget-enrollment.online/payment"
              />
              <p className="text-[10px] text-muted-foreground">
                This is the payment confirmation link embedded in email alerts.
              </p>
            </div>

            <div className="pt-2">
              <Button type="submit" className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-semibold">
                Save Settings
              </Button>
            </div>
          </form>

          {/* WhatsApp Correction Tool */}
          <div className="mt-6 pt-6 border-t border-border/60 space-y-4">
            <h4 className="font-semibold uppercase tracking-wider text-[10px] text-destructive">
              Emergency: WhatsApp Correction
            </h4>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              If you recently sent offers with the incorrect WhatsApp support number ending in <code>0799</code>, use this tool to send a polite follow-up correction email to all candidates who were marked as "Notified" in this browser.
            </p>
            <Button
              type="button"
              variant="destructive"
              onClick={sendCorrectionEmails}
              disabled={sendingCorrection || !resendKey}
              className="w-full font-semibold text-xs py-2 bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-1.5"
            >
              {sendingCorrection ? "Sending Correction..." : "📧 Send Correction to Notified Candidates"}
            </Button>
          </div>

          {/* Reference Fees */}
          <div className="mt-8 pt-6 border-t border-border/60 text-xs space-y-3">
            <h4 className="font-semibold text-foreground uppercase tracking-wider text-[10px]">Course Fee Schedule</h4>
            <div className="space-y-1.5 rounded-lg border border-border/60 bg-card/45 p-3 leading-relaxed">
              {Object.entries(COURSE_FEES).slice(0, 12).map(([course, fee]) => (
                <div key={course} className="flex justify-between text-muted-foreground">
                  <span>{course}</span>
                  <span className="font-mono font-semibold text-foreground">{fmt(fee)}</span>
                </div>
              ))}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <div className="container mx-auto py-4 sm:py-10 px-3 sm:px-4 max-w-[100vw] sm:max-w-[95vw]">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold">Uget Academy — Admin</h1>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <Button
              onClick={() => exportAcademyBioJson(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white flex-1 sm:flex-none flex items-center gap-1.5 shadow-sm"
              title="Export verified & paid student bio records for Uget Academy"
            >
              <FileJson className="h-4 w-4" />
              <span>Export for Academy (JSON)</span>
            </Button>
            <Button
              onClick={() => exportAcademyBioCsv(true)}
              variant="outline"
              className="border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10 flex-1 sm:flex-none flex items-center gap-1.5"
              title="Export student bio records in CSV format"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>Export Bio (CSV)</span>
            </Button>
            <Button
              onClick={() => setShowBulk(true)}
              className="bg-primary text-primary-foreground flex-1 sm:flex-none"
            >
              📧 Send Payment Emails
            </Button>
            <Button
              onClick={downloadCSV}
              variant="outline"
              className="flex-1 sm:flex-none"
            >
              Raw CSV
            </Button>
            <Button
              onClick={() => setShowSettings(true)}
              variant="outline"
              size="icon"
              title="Settings"
              className="flex-1 sm:flex-none h-10 w-10"
            >
              <Settings className="h-4 w-4" />
            </Button>
            <Button
              onClick={onLogout}
              variant="outline"
              className="flex-1 sm:flex-none"
            >
              Sign Out
            </Button>
          </div>
        </div>

        {/* Search & Sort Panel */}
        <div className="flex flex-col gap-3 mb-6 bg-card/45 border border-border/60 rounded-xl p-3 sm:p-4 backdrop-blur-sm shadow-sm">
          {/* Search row */}
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name, email, phone, course, reference..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10 h-10 bg-background/40 border-border/80 focus-visible:ring-primary text-sm rounded-lg"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filters row */}
          <div className="flex flex-wrap items-center gap-2 justify-between">
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              Showing <strong className="text-foreground">{filteredAndSortedApplications.length}</strong> of <strong className="text-foreground">{applications.length}</strong>
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <select
                id="filter-cohort"
                value={selectedCohort}
                onChange={(e) => setSelectedCohort(e.target.value as any)}
                className="h-9 bg-background/50 border border-primary/40 text-primary font-bold rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer hover:bg-background/80"
              >
                <option value="all">🎓 All Cohorts ({applications.length})</option>
                <option value="Cohort 1">📂 Cohort 1 ({cohort1Apps.length})</option>
                <option value="Cohort 2">⚡ Cohort 2 ({cohort2Apps.length})</option>
              </select>

              <select
                id="filter-notified"
                value={notifiedFilter}
                onChange={(e) => setNotifiedFilter(e.target.value as "all" | "yes" | "no")}
                className="h-9 bg-background/50 border border-border/80 rounded-lg px-2 py-1 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-primary text-foreground transition-colors cursor-pointer hover:bg-background/80"
              >
                <option value="all">All Notifications</option>
                <option value="no">⏳ Not Sent</option>
                <option value="yes">✅ Notified</option>
              </select>

              <select
                id="sort-by"
                value={`${sortField}-${sortDirection}`}
                onChange={(e) => {
                  const [field, direction] = e.target.value.split("-");
                  setSortField(field);
                  setSortDirection(direction as "asc" | "desc");
                }}
                className="h-9 bg-background/50 border border-border/80 rounded-lg px-2 py-1 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-primary text-foreground transition-colors cursor-pointer hover:bg-background/80"
              >
                <option value="created_at-desc">Date (Newest)</option>
                <option value="created_at-asc">Date (Oldest)</option>
                <option value="full_name-asc">Name (A-Z)</option>
                <option value="full_name-desc">Name (Z-A)</option>
                <option value="track-asc">Track (A-Z)</option>
                <option value="payment_status-asc">Status (Unpaid First)</option>
                <option value="payment_status-desc">Status (Paid First)</option>
              </select>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-4 flex flex-wrap h-auto gap-1 w-full">
            <TabsTrigger value="paid_students" className="text-xs sm:text-sm flex-1 min-w-[135px] font-bold text-emerald-400">
              🌟 Paid Students ({paid.length + pending.length})
            </TabsTrigger>
            <TabsTrigger value="cohort1" className="text-xs sm:text-sm flex-1 min-w-[125px] font-bold">
              📂 Cohort 1 ({cohort1Apps.length})
            </TabsTrigger>
            <TabsTrigger value="cohort2" className="text-xs sm:text-sm flex-1 min-w-[125px] font-bold">
              ⚡ Cohort 2 ({cohort2Apps.length})
            </TabsTrigger>
            <TabsTrigger value="applications" className="text-xs sm:text-sm flex-1 min-w-[110px]">
              👥 All Records ({applications.length})
            </TabsTrigger>
            <TabsTrigger value="referrers" className="text-xs sm:text-sm flex-1 min-w-[90px]">
              🔗 Referrers ({referrals.length})
            </TabsTrigger>
          </TabsList>

          {/* ── PAID STUDENTS SHEET (REGISTRATION + PAYMENT DATA) ─────────── */}
          <TabsContent value="paid_students" className="space-y-6">
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-500/20 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-foreground">Verified Paid Students</span>
                    <span className="rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2.5 py-0.5 text-xs font-bold">
                      {paid.length + pending.length} Total Enrolled
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Complete student registration profiles linked with their verified payment records. Safe from any deletion.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    onClick={() => exportAcademyBioCsv(true)}
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    <span>Export Paid Students Sheet (CSV)</span>
                  </Button>
                  <Button
                    onClick={() => exportAcademyBioJson(true)}
                    size="sm"
                    variant="outline"
                    className="border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10 text-xs flex items-center gap-1.5"
                  >
                    <FileJson className="h-3.5 w-3.5" />
                    <span>Export Paid JSON</span>
                  </Button>
                </div>
              </div>

              {/* Paid Stats */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/15 p-3.5">
                  <div className="text-xl font-extrabold text-emerald-400">{paid.length}</div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-medium">Fully Confirmed Paid</div>
                </div>
                <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/15 p-3.5">
                  <div className="text-xl font-extrabold text-yellow-400">{pending.length}</div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-medium">Pending Verification</div>
                </div>
                <div className="rounded-xl border border-primary/30 bg-primary/15 p-3.5">
                  <div className="text-xl font-extrabold text-primary">
                    {fmt(paid.reduce((sum, a) => sum + (Number(a.payment_amount) || 0), 0))}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-medium">Total Revenue Collected</div>
                </div>
              </div>
            </div>

            {renderApplicationsTable(
              filteredAndSortedApplications.filter(
                (a) => a.payment_status === "Paid" || a.payment_status === "Pending Verification",
              ),
            )}
          </TabsContent>


          {/* ── COHORT 1 TAB (ARCHIVE & 180 STUDENTS) ────────────────────── */}
          <TabsContent value="cohort1" className="space-y-6">
            <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-primary/20 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-foreground">Cohort 1 Students & Archive</span>
                    <span className="rounded-full bg-primary/20 text-primary border border-primary/40 px-2.5 py-0.5 text-xs font-bold">
                      {cohort1Apps.length} Applicants
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Previous scholarship cohort database. All 180 original applicants are preserved here.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    onClick={() => {
                      setSelectedCohort("Cohort 1");
                      exportAcademyBioCsv(false);
                    }}
                    size="sm"
                    variant="outline"
                    className="border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10 text-xs"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 mr-1" /> Export Cohort 1 Bio
                  </Button>
                  <Button
                    onClick={() => {
                      setSelectedCohort("Cohort 1");
                      downloadCSV();
                    }}
                    size="sm"
                    variant="outline"
                    className="text-xs"
                  >
                    Raw Cohort 1 CSV
                  </Button>
                </div>
              </div>

              {/* Cohort 1 Stat Cards */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-primary/30 bg-primary/10 p-3.5">
                  <div className="text-xl font-extrabold text-primary">{cohort1Paid.length}</div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-medium">Paid Students</div>
                </div>
                <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-3.5">
                  <div className="text-xl font-extrabold text-yellow-400">{cohort1Pending.length}</div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-medium">Pending Verification</div>
                </div>
              </div>
            </div>

            {renderApplicationsTable(filteredAndSortedApplications.filter((a) => !a.cohort || a.cohort === "Cohort 1"))}
          </TabsContent>

          {/* ── COHORT 2 TAB (ACTIVE ADMISSIONS) ─────────────────────────── */}
          <TabsContent value="cohort2" className="space-y-6">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 sm:p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-500/20 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-foreground">Cohort 2 Enrollments (Active)</span>
                    <span className="rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2.5 py-0.5 text-xs font-bold">
                      Starting This Month
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    New scholarship students. Requires upfront Paystack payment. Unpaid submissions are blocked.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    onClick={() => {
                      setSelectedCohort("Cohort 2");
                      exportAcademyBioCsv(true);
                    }}
                    size="sm"
                    variant="outline"
                    className="border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10 text-xs"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 mr-1" /> Export Cohort 2 Bio
                  </Button>
                  <Button
                    onClick={() => {
                      setSelectedCohort("Cohort 2");
                      downloadCSV();
                    }}
                    size="sm"
                    variant="outline"
                    className="text-xs"
                  >
                    Raw Cohort 2 CSV
                  </Button>
                </div>
              </div>

              {/* Cohort 2 Stat Cards */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                  <div className="text-xl font-extrabold text-emerald-400">{cohort2Apps.length}</div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-medium">Total Cohort 2 Enrolled</div>
                </div>
                <div className="rounded-xl border border-primary/30 bg-primary/10 p-3.5">
                  <div className="text-xl font-extrabold text-primary">{fmt(cohort2TotalRevenue)}</div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-medium">Total Fees Collected</div>
                </div>
                <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-3.5">
                  <div className="text-xl font-extrabold text-blue-400">{fmt(COURSE_FEES["Cybersecurity"] || 5)}</div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-medium">Standard Flat Fee</div>
                </div>
              </div>
            </div>

            {renderApplicationsTable(filteredAndSortedApplications.filter((a) => a.cohort === "Cohort 2"))}
          </TabsContent>

          {/* ── PAYMENTS TAB ─────────────────────────────────────────────── */}
          <TabsContent value="payments" className="space-y-6">
            {/* Summary cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { label: "Paid", count: paid.length, color: "text-primary", bg: "bg-primary/10 border-primary/30" },
                { label: "Pending Verification", count: pending.length, color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/30" },
              ].map((s) => (
                <div key={s.label} className={`rounded-xl border p-4 ${s.bg}`}>
                  <div className={`text-2xl font-bold ${s.color}`}>{s.count}</div>
                  <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Paid / Pending Verification list */}
            {[
              {
                id: "paid-pending",
                title: "✅ Paid / Pending Verification",
                rows: filteredAndSortedApplications.filter(
                  (a) => a.payment_status === "Paid" || a.payment_status === "Pending Verification"
                ),
                showDetails: true,
              },
            ].map((group) => {
              if (group.rows.length === 0) return null;
              return (
                <div key={group.id} className="space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    {group.title} ({group.rows.length})
                  </h3>
                  <div className="border rounded-lg overflow-x-auto shadow-sm">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {renderSortableHeader("full_name", "Name")}
                          {renderSortableHeader("email", "Email")}
                          {renderSortableHeader("track", "Course")}
                          {renderSortableHeader("fee", "Fee")}
                          {renderSortableHeader("payment_status", "Status")}
                          {renderSortableHeader("notified", "Notified")}
                          {group.showDetails && (
                            <>
                              {renderSortableHeader("payment_sender", "Sender Name")}
                              {renderSortableHeader("payment_ref", "Reference")}
                              {renderSortableHeader("payment_date", "Date")}
                              {renderSortableHeader("payment_amount", "Amount Paid")}
                            </>
                          )}
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {group.rows.map((app, i) => {
                          const fee = COURSE_FEES[app.track] ?? 0;
                          return (
                            <TableRow key={i}>
                              <TableCell className="font-medium whitespace-nowrap">
                                {app.full_name}
                              </TableCell>
                              <TableCell className="whitespace-nowrap">{app.email}</TableCell>
                              <TableCell className="whitespace-nowrap">{app.track}</TableCell>
                              <TableCell className="font-semibold text-primary whitespace-nowrap">
                                {fee > 0 ? fmt(fee) : "—"}
                              </TableCell>
                              <TableCell>
                                <PaymentBadge status={app.payment_status} />
                              </TableCell>
                              <TableCell onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => toggleNotified(app.id)}
                                  className="focus:outline-none select-none text-left"
                                  title="Click to toggle notification status"
                                >
                                  {notifiedApps[app.id] ? (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-green-500/15 text-green-400 border border-green-500/20">
                                      ✅ Notified
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-zinc-500/10 text-muted-foreground border border-zinc-500/15">
                                      ⏳ Not Sent
                                    </span>
                                  )}
                                </button>
                              </TableCell>
                              {group.showDetails && (
                                <>
                                  <TableCell className="whitespace-nowrap">{app.payment_sender ?? "—"}</TableCell>
                                  <TableCell className="whitespace-nowrap">
                                    {(() => {
                                      if (!app.payment_ref) return "—";
                                      const hasReceipt = app.payment_ref.includes("data:");
                                      const parts = app.payment_ref.split(" | ");
                                      const refText = parts.length > 1 ? parts[0] : (hasReceipt ? "" : app.payment_ref);
                                      const isPdf = hasReceipt && app.payment_ref.includes("data:application/pdf");
                                      return (
                                        <div className="flex flex-col gap-0.5">
                                          {refText && <span className="font-mono text-xs">{refText}</span>}
                                          {hasReceipt && (
                                            <span className="text-primary font-bold text-[11px] flex items-center gap-1 select-none">
                                              {isPdf ? "📄 PDF Receipt" : "🖼️ Receipt Uploaded"}
                                            </span>
                                          )}
                                        </div>
                                      );
                                    })()}
                                  </TableCell>
                                  <TableCell className="whitespace-nowrap">{app.payment_date ?? "—"}</TableCell>
                                  <TableCell className="whitespace-nowrap">
                                    {app.payment_amount ? fmt(app.payment_amount) : "—"}
                                  </TableCell>
                                </>
                              )}
                              <TableCell>
                                <div className="flex gap-1 flex-wrap">
                                  {app.payment_status !== "Paid" && (
                                    <Button
                                      size="sm"
                                      className="bg-primary/20 text-primary hover:bg-primary/30 border-0 text-xs"
                                      onClick={() => updatePaymentStatus(app.id, "Paid")}
                                    >
                                      Mark Paid
                                    </Button>
                                  )}
                                  {app.payment_status === "Paid" && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="text-xs"
                                      onClick={() => updatePaymentStatus(app.id, "Unpaid")}
                                    >
                                      Mark Unpaid
                                    </Button>
                                  )}
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-xs border-primary/40 text-primary hover:bg-primary/10"
                                    title="Extract and view complete student bio for Uget Academy"
                                    onClick={() => setSelectedBioApp(app)}
                                  >
                                    🎓 Bio
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-xs"
                                    onClick={() => setNotifyApp(app)}
                                  >
                                    Notify
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    className="text-xs font-semibold py-1 bg-red-600/90 hover:bg-red-700 text-white"
                                    onClick={() => deleteApplication(app.id)}
                                  >
                                    Delete
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="text-center py-8 text-muted-foreground">Loading…</div>
            )}
          </TabsContent>

          {/* ── ALL APPLICATIONS TAB ──────────────────────────────────────── */}
          <TabsContent value="applications" className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <span className="text-xs font-semibold text-muted-foreground">
                Showing all scholarship candidates across Cohort 1 and Cohort 2 ({filteredAndSortedApplications.length} total)
              </span>
            </div>
            {renderApplicationsTable(filteredAndSortedApplications)}
          </TabsContent>

          {/* ── REFERRERS TAB ────────────────────────────────────────────── */}
          <TabsContent
            value="referrers"
            className="border rounded-2xl shadow-sm p-5 sm:p-6 space-y-6"
          >
            {/* Blessed Featured Admin Referral Card */}
            {(() => {
              const blessedRef = referrals.find((r) => r.code?.toUpperCase() === "BLESSED");
              const blessedApps = applications.filter((a) => a.referral_code?.trim().toUpperCase() === "BLESSED");
              const blessedPaidApps = blessedApps.filter((a) => a.payment_status === "Paid");
              const blessedLink = "https://www.uget-enrollment.online/?ref=BLESSED";

              return (
                <div className="rounded-2xl border-2 border-primary/50 bg-gradient-to-r from-primary/15 via-primary/5 to-transparent p-5 sm:p-6 shadow-lg space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">🌟</span>
                        <h3 className="text-lg font-extrabold text-foreground tracking-tight">
                          Blessed — Official Admin Referral Link
                        </h3>
                        <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400 border border-emerald-500/30">
                          Active & Tracking
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Share your personal link. Candidates who register with it are automatically tracked under your name and displayed here.
                      </p>
                    </div>

                    <div className="flex items-center gap-3 bg-card/70 border border-border/80 rounded-xl p-3 shrink-0">
                      <div className="text-center px-2 border-r border-border/60">
                        <div className="text-2xl font-black text-primary">
                          {blessedApps.length}
                        </div>
                        <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
                          Registered
                        </div>
                      </div>
                      <div className="text-center px-2">
                        <div className="text-2xl font-black text-emerald-400">
                          {blessedPaidApps.length}
                        </div>
                        <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
                          Paid
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                    <div className="flex-1 flex items-center gap-2 bg-background/90 rounded-xl border border-primary/30 px-3.5 py-2.5 text-xs font-mono select-all shadow-inner">
                      <span className="text-muted-foreground select-none">🔗</span>
                      <span className="truncate text-foreground font-bold">{blessedLink}</span>
                    </div>
                    <Button
                      type="button"
                      onClick={() => copyReferralLink("BLESSED")}
                      className="shrink-0 font-bold gap-1.5"
                    >
                      {copiedRefCode === "BLESSED" ? "✓ Copied!" : "📋 Copy My Link"}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() =>
                        setSelectedReferrerDetail(
                          blessedRef || { referrer_name: "Blessed", code: "BLESSED" }
                        )
                      }
                      className="shrink-0 font-bold gap-1.5 text-xs"
                    >
                      👥 View My People ({blessedApps.length})
                    </Button>
                  </div>
                </div>
              );
            })()}

            {/* Generate New Referral Link Form */}
            <div className="max-w-xl space-y-4 rounded-xl border border-border/70 bg-card/40 p-5">
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                <span>➕</span> Generate Another Referral Code / Link
              </h2>
              <form onSubmit={generateReferral} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="refname" className="text-xs">Referrer Full Name *</Label>
                    <Input
                      id="refname"
                      placeholder="e.g. Samuel Okafor"
                      value={refName}
                      onChange={(e) => setRefName(e.target.value)}
                      required
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="customcode" className="text-xs">
                      Custom Code <span className="text-muted-foreground font-normal">(Optional)</span>
                    </Label>
                    <Input
                      id="customcode"
                      placeholder="e.g. VIP2026 (leave blank for auto)"
                      value={customRefCode}
                      onChange={(e) => setCustomRefCode(e.target.value)}
                      className="text-xs font-mono uppercase"
                    />
                  </div>
                </div>
                <Button type="submit" size="sm" className="font-semibold">
                  Generate Referral Link
                </Button>
              </form>
              {refCode && (
                <div className="p-3.5 bg-primary/10 rounded-xl mt-3 border border-primary/20 space-y-1 text-xs">
                  <p className="font-semibold text-primary">✓ Referral Code Created:</p>
                  <p className="text-base font-mono font-bold text-foreground">{refCode}</p>
                  <p className="text-muted-foreground font-mono truncate">
                    https://www.uget-enrollment.online/?ref={refCode}
                  </p>
                </div>
              )}
            </div>

            {/* Existing Referrers Table */}
            <div className="pt-4 border-t border-border/60 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-foreground">All Referral Links ({referrals.length})</h2>
              </div>
              <div className="overflow-x-auto rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Referrer Name</TableHead>
                      <TableHead>Code</TableHead>
                      <TableHead>Direct Link</TableHead>
                      <TableHead className="text-center">Registered</TableHead>
                      <TableHead className="text-center">Paid</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {referrals.map((ref, i) => {
                      const refApps = applications.filter(
                        (a) => a.referral_code?.trim().toUpperCase() === ref.code?.trim().toUpperCase()
                      );
                      const paidCount = refApps.filter((a) => a.payment_status === "Paid").length;
                      const link = `https://www.uget-enrollment.online/?ref=${ref.code}`;

                      return (
                        <TableRow key={ref.id || i}>
                          <TableCell className="font-semibold text-foreground whitespace-nowrap">
                            {ref.referrer_name}
                          </TableCell>
                          <TableCell className="font-mono font-bold text-primary whitespace-nowrap">
                            {ref.code}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5 max-w-[280px]">
                              <input
                                readOnly
                                value={link}
                                className="text-[11px] font-mono bg-muted/70 px-2 py-1 rounded border border-border truncate flex-1 select-all"
                              />
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => copyReferralLink(ref.code)}
                                className="h-7 px-2 text-xs shrink-0 font-semibold"
                              >
                                {copiedRefCode === ref.code ? "✓ Copied" : "Copy"}
                              </Button>
                            </div>
                          </TableCell>
                          <TableCell className="text-center font-bold text-foreground">
                            {refApps.length}
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-400">
                              {paidCount} Paid
                            </span>
                          </TableCell>
                          <TableCell className="text-right whitespace-nowrap space-x-1">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => setSelectedReferrerDetail(ref)}
                              className="h-8 text-xs font-semibold"
                            >
                              👥 View People ({refApps.length})
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => deleteReferral(ref.id)}
                              className="h-8 text-xs"
                            >
                              Delete
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {referrals.length === 0 && !loading && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-6 text-muted-foreground text-xs">
                          No referrers generated yet.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>

        </Tabs>
      </div>
    </>
  );
}
