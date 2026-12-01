import { Link } from 'react-router-dom';
import {
  Users, CreditCard, CalendarCheck, MessageCircle, Dumbbell, Sparkles,
  BarChart3, Building2, Smartphone, WifiOff, Languages, Wallet, Check,
  ArrowRight, Fingerprint, QrCode, TrendingUp, Bell, ChevronDown,
} from 'lucide-react';
import LanguageToggle from '../components/LanguageToggle';
import ThemeToggle from '../components/ThemeToggle';
import { primaryButton, secondaryButton } from '../components/ui';
import { useLanguage } from '../context/LanguageContext';
import { SUBSCRIPTIONS_ENABLED } from '../utils/entitlements';

/**
 * The public front page: what a gym owner sees before they have an account.
 *
 * Before this, "/" sent every signed-out visitor straight to the login form,
 * so somebody who heard about the app had nothing to read before being asked
 * for a password. Everything claimed here is something the app does today —
 * no invented customer counts or testimonials.
 */

const FEATURES = [
  { icon: Users, title: 'Members & renewals', text: 'Every member, plan and expiry in one list. Renew in two taps.' },
  { icon: CreditCard, title: 'Fees, dues & installments', text: 'Record cash or online payments and see exactly who still owes.' },
  { icon: CalendarCheck, title: 'QR & fingerprint attendance', text: 'Members check in from their phone or at the scanner. No register.' },
  { icon: MessageCircle, title: 'WhatsApp reminders', text: 'Expiry and dues reminders go out on their own. Broadcast offers in one go.' },
  { icon: Dumbbell, title: 'Workout & diet plans', text: 'Build plans once, send them to members, and track their progress.' },
  { icon: Sparkles, title: 'AI fitness coach', text: 'Instant workout splits, meal plans and answers for members and trainers.' },
  { icon: Wallet, title: 'Expenses & salaries', text: 'Rent, bills and staff pay beside your income, so profit is never a guess.' },
  { icon: Building2, title: 'Multiple branches', text: 'Run every branch from one account, with staff limited to their own.' },
  { icon: BarChart3, title: 'Reports & analytics', text: 'Monthly collection, growth and inactive members, at a glance.' },
] as const;

const PERKS = [
  { icon: Languages, text: 'English & Roman Urdu' },
  { icon: Smartphone, text: 'Works on phone, tablet & PC' },
  { icon: WifiOff, text: 'Desktop app works offline' },
  { icon: MessageCircle, text: 'Built around WhatsApp' },
] as const;

const STEPS = [
  { title: 'Create your gym', text: 'Sign up with your email or Google. It takes under a minute.' },
  { title: 'Add plans & members', text: 'Set your fees once, then add members as they walk in.' },
  { title: 'Let it run', text: 'Attendance, dues and reminders are tracked for you every day.' },
] as const;

/**
 * Mirrors the tiers in backend/src/services/subscription.ts and the default
 * prices in backend/src/services/billing.ts. Shown only when subscriptions are
 * switched on; keep these in step if either changes.
 */
const TIERS = [
  { name: 'Free', price: 0, members: 'Up to 50 members', features: ['Members, fees & attendance', 'Expenses & audit log', 'Email reminders'] },
  { name: 'Basic', price: 3000, members: 'Up to 200 members', features: ['Everything in Free', 'WhatsApp reminders', 'Analytics', 'AI fitness coach'] },
  { name: 'Growth', price: 5000, members: 'Up to 400 members', features: ['Everything in Basic', 'Online payments', 'More staff & classes'], popular: true },
  { name: 'Pro', price: 8000, members: 'Unlimited members', features: ['Everything in Growth', 'Fingerprint scanners', 'Up to 25 staff'] },
] as const;

const FAQS = [
  { q: 'Do I need to install anything?', a: 'No. It runs in the browser on any phone or computer. There is also an optional Windows app that keeps working without internet.' },
  { q: 'Can my staff use it in Urdu?', a: 'Yes. Every screen can be switched to Roman Urdu with one tap, per person.' },
  { q: 'Can members see their own details?', a: 'Yes. Each member gets their own login to see their plan, dues, attendance, workouts and progress.' },
  { q: 'Is my data safe?', a: 'Each staff login only sees what you allow, every change is kept in an audit log, and two-factor sign-in is available.' },
] as const;

export default function Landing() {
  const { t } = useLanguage();

  return (
    <div className="min-h-dvh bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 dark:border-slate-800/70 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <img src="/logo.svg" alt="" className="w-8 h-8" />
            <span className="text-xl font-extrabold tracking-tight font-heading">
              Gym<span className="text-blue-600 dark:text-blue-400">Flow</span>
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white">{t('Features')}</a>
            <a href="#how" className="hover:text-slate-900 dark:hover:text-white">{t('How it works')}</a>
            {SUBSCRIPTIONS_ENABLED && <a href="#pricing" className="hover:text-slate-900 dark:hover:text-white">{t('Pricing')}</a>}
            <a href="#faq" className="hover:text-slate-900 dark:hover:text-white">{t('FAQ')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <div className="hidden sm:block"><LanguageToggle /></div>
            <Link to="/login" className="text-sm font-semibold px-3 py-2 text-slate-700 dark:text-slate-200 hover:text-blue-600">
              {t('Sign in')}
            </Link>
            <Link to="/register" className={`${primaryButton} !py-2`}>{t('Start free')}</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute -top-40 -left-32 w-[32rem] h-[32rem] rounded-full bg-blue-400/20 blur-3xl" aria-hidden="true" />
        <div className="absolute top-20 -right-40 w-[28rem] h-[28rem] rounded-full bg-indigo-400/20 blur-3xl" aria-hidden="true" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-20 sm:pt-20 lg:pt-24 grid lg:grid-cols-2 gap-12 items-center">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/60 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
              <Sparkles size={13} /> {t('Gym software made for Pakistan')}
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold leading-[1.08] tracking-tight font-heading">
              {t('Run your whole gym')}{' '}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
                {t('from your phone.')}
              </span>
            </h1>
            <p className="mt-5 text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {t('Members, fees, attendance and WhatsApp reminders in one simple app. No more registers, no more forgotten dues.')}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link to="/register" className={`${primaryButton} !px-6 !py-3.5 !text-base`}>
                {t('Start free today')} <ArrowRight size={18} />
              </Link>
              <a href="#features" className={`${secondaryButton} !px-6 !py-3.5 !text-base`}>
                {t('See what it does')}
              </a>
            </div>
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              {t('No credit card needed · Set up in a minute')}
            </p>
          </div>

          <HeroMockup />
        </div>
      </section>

      {/* Perks strip */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
        <ul className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {PERKS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300">
              <Icon size={18} className="text-blue-600 dark:text-blue-400 shrink-0" /> {t(text)}
            </li>
          ))}
        </ul>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-24">
        <SectionHeading
          eyebrow={t('Features')}
          title={t('Everything your front desk needs')}
          text={t('Simple enough for the counter, detailed enough for the owner.')}
        />
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-lifted hover:border-blue-300 dark:hover:border-blue-800">
              <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25">
                <Icon size={20} />
              </span>
              <h3 className="mt-4 text-lg font-bold">{t(title)}</h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{t(text)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Member app */}
      <section className="bg-slate-950 text-white relative overflow-hidden">
        <img src="/exercises/deadlift.jpg" alt="" aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-15" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/60" aria-hidden="true" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-400">{t('For your members')}</p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight font-heading">
              {t('An app your members will actually open')}
            </h2>
            <p className="mt-4 text-slate-300 leading-relaxed">
              {t('Every member gets their own login. They check in by QR, follow their workout and diet plan, track their progress and see their dues — so they stay motivated and keep renewing.')}
            </p>
            <ul className="mt-8 space-y-3">
              {[
                { icon: QrCode, text: 'Check in with a QR code' },
                { icon: TrendingUp, text: 'Weight & body progress charts' },
                { icon: Dumbbell, text: 'Personal workout & diet plans' },
                { icon: Bell, text: 'Renewal and dues reminders' },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center text-blue-300">
                    <Icon size={17} />
                  </span>
                  <span className="font-medium">{t(text)}</span>
                </li>
              ))}
            </ul>
          </div>
          <PhoneMockup />
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-24">
        <SectionHeading eyebrow={t('How it works')} title={t('Up and running in three steps')} />
        <ol className="mt-12 grid md:grid-cols-3 gap-6">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
              <span className="text-5xl font-extrabold font-heading text-blue-200 dark:text-blue-900">{i + 1}</span>
              <h3 className="mt-2 text-lg font-bold">{t(s.title)}</h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{t(s.text)}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Pricing */}
      {SUBSCRIPTIONS_ENABLED && (
        <section id="pricing" className="scroll-mt-20 bg-slate-50 dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-24">
            <SectionHeading
              eyebrow={t('Pricing')}
              title={t('Start free, upgrade as you grow')}
              text={t('Pay yearly and get two months free.')}
            />
            <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {TIERS.map(tier => {
                const popular = 'popular' in tier && tier.popular;
                return (
                  <div key={tier.name}
                    className={`relative rounded-2xl bg-white dark:bg-slate-900 p-6 flex flex-col ${
                      popular
                        ? 'border-2 border-blue-500 shadow-lifted'
                        : 'border border-slate-200 dark:border-slate-800 shadow-card'
                    }`}>
                    {popular && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-0.5 text-xs font-bold text-white">
                        {t('Most popular')}
                      </span>
                    )}
                    <h3 className="text-lg font-bold">{tier.name}</h3>
                    <p className="mt-3">
                      <span className="text-3xl font-extrabold font-heading">
                        Rs. {tier.price.toLocaleString('en-PK')}
                      </span>
                      {tier.price > 0 && <span className="text-sm text-slate-500"> / {t('month')}</span>}
                    </p>
                    <p className="mt-1 text-sm font-medium text-blue-700 dark:text-blue-400">{t(tier.members)}</p>
                    <ul className="mt-5 space-y-2.5 flex-1">
                      {tier.features.map(f => (
                        <li key={f} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                          <Check size={16} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" /> {t(f)}
                        </li>
                      ))}
                    </ul>
                    <Link to="/register" className={`mt-6 ${popular ? primaryButton : secondaryButton}`}>
                      {tier.price === 0 ? t('Start free') : t('Get started')}
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 max-w-3xl mx-auto px-4 sm:px-6 py-20 sm:py-24">
        <SectionHeading eyebrow={t('FAQ')} title={t('Questions gym owners ask')} />
        <div className="mt-10 space-y-3">
          {FAQS.map(f => (
            <details key={f.q}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4 open:shadow-card">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                {t(f.q)}
                <ChevronDown size={18} className="shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{t(f.a)}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-4 sm:px-6 pb-20">
        <div className="max-w-6xl mx-auto rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 px-6 py-14 sm:px-12 text-center text-white shadow-xl shadow-blue-600/20 relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
          <h2 className="relative text-3xl sm:text-4xl font-bold tracking-tight font-heading">
            {t('Ready to put the register away?')}
          </h2>
          <p className="relative mt-3 text-blue-50/90 max-w-xl mx-auto">
            {t('Set up your gym in a minute and see your members, dues and attendance in one place.')}
          </p>
          <Link to="/register"
            className="relative mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-semibold text-blue-700 shadow-lg transition hover:-translate-y-px hover:shadow-xl active:scale-[0.98]">
            {t('Start free today')} <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <p>© {new Date().getFullYear()} GymFlow</p>
          <div className="flex items-center gap-3">
            <div className="sm:hidden"><LanguageToggle /></div>
            <ThemeToggle />
          </div>
        </div>
      </footer>
    </div>
  );
}

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="text-center max-w-2xl mx-auto">
      <p className="text-sm font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">{eyebrow}</p>
      <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight font-heading">{title}</h2>
      {text && <p className="mt-4 text-slate-600 dark:text-slate-400">{text}</p>}
    </div>
  );
}

/**
 * A drawn impression of the dashboard rather than a screenshot: it stays sharp
 * at any size, follows the theme, and never shows a real gym's members.
 */
function HeroMockup() {
  const { t } = useLanguage();
  const bars = [40, 62, 48, 75, 58, 88, 70];
  return (
    <div className="relative animate-scale-in" aria-hidden="true">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl shadow-slate-900/10 p-5">
        <div className="flex items-center gap-1.5 mb-4">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: t('Active members'), value: '248', tone: 'text-blue-600 dark:text-blue-400' },
            { label: t("Today's check-ins"), value: '86', tone: 'text-indigo-600 dark:text-indigo-400' },
            { label: t('Pending dues'), value: 'Rs. 42k', tone: 'text-amber-600 dark:text-amber-400' },
          ].map(s => (
            <div key={s.label} className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{s.label}</p>
              <p className={`mt-1 text-lg sm:text-xl font-extrabold font-heading ${s.tone}`}>{s.value}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t('Collection this week')}</p>
          <div className="mt-3 flex items-end gap-2 h-28">
            {bars.map((h, i) => (
              <div key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-blue-600 to-indigo-400"
                style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {[
            { name: 'Ali Raza', note: t('Expires in 3 days'), color: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' },
            { name: 'Sana Khan', note: t('Paid'), color: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300' },
          ].map(m => (
            <div key={m.name} className="flex items-center justify-between rounded-lg border border-slate-100 dark:border-slate-800 px-3 py-2">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 text-white text-xs font-bold flex items-center justify-center">
                  {m.name[0]}
                </span>
                <span className="text-sm font-medium">{m.name}</span>
              </div>
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${m.color}`}>{m.note}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Floating cards */}
      <div className="hidden sm:flex absolute -left-6 -bottom-6 items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 shadow-xl animate-pop">
        <span className="w-9 h-9 rounded-lg bg-green-500 text-white flex items-center justify-center"><MessageCircle size={18} /></span>
        <div>
          <p className="text-xs font-bold">{t('WhatsApp reminder sent')}</p>
          <p className="text-[11px] text-slate-500">{t('12 members · just now')}</p>
        </div>
      </div>
      <div className="hidden sm:flex absolute -right-4 -top-5 items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 shadow-xl animate-pop">
        <Fingerprint size={18} className="text-blue-600 dark:text-blue-400" />
        <p className="text-xs font-bold">{t('Checked in')}</p>
      </div>
    </div>
  );
}

function PhoneMockup() {
  const { t } = useLanguage();
  return (
    <div className="flex justify-center" aria-hidden="true">
      <div className="w-64 rounded-[2.5rem] border-[10px] border-slate-800 bg-slate-900 shadow-2xl shadow-black/50 overflow-hidden">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 px-5 pt-8 pb-6">
          <p className="text-xs text-blue-100">{t('Welcome back')}</p>
          <p className="text-lg font-bold font-heading">Ahmed</p>
          <div className="mt-4 flex items-center gap-4">
            <div className="relative w-16 h-16">
              <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgb(255 255 255 / 0.2)" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="white" strokeWidth="3" strokeDasharray="70 100" strokeLinecap="round" />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">21</span>
            </div>
            <div>
              <p className="text-sm font-semibold">{t('days left')}</p>
              <p className="text-xs text-blue-100">{t('Monthly plan')}</p>
            </div>
          </div>
        </div>
        <div className="p-4 space-y-3 bg-slate-900">
          <div className="rounded-xl bg-slate-800 p-3 flex items-center gap-3">
            <span className="text-2xl">🔥</span>
            <div>
              <p className="text-sm font-bold">{t('12-day streak')}</p>
              <p className="text-[11px] text-slate-400">{t('Keep it going!')}</p>
            </div>
          </div>
          <div className="rounded-xl bg-slate-800 p-3">
            <p className="text-[11px] text-slate-400">{t("Today's workout")}</p>
            <p className="text-sm font-bold">{t('Chest & Triceps')}</p>
            <div className="mt-2 h-1.5 rounded-full bg-slate-700">
              <div className="h-1.5 w-2/3 rounded-full bg-blue-500" />
            </div>
          </div>
          <div className="rounded-xl bg-white text-slate-900 p-3 flex items-center justify-center gap-2 font-semibold text-sm">
            <QrCode size={16} /> {t('Check in')}
          </div>
        </div>
      </div>
    </div>
  );
}
