import { QrCode, Flame, CalendarCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { dayStreak, visitsThisWeek } from '../../utils/streak';
import { focusRing } from '../ui';
import type { Membership } from '../../types';

/**
 * The first thing a member sees in their portal: how much of their membership
 * is left, how many days in a row they have trained, and the way in.
 *
 * It is there to bring people back, which is what keeps a gym's renewals up —
 * the numbers are the member's own, worked out from the visits and membership
 * the portal already loads, so nothing new is asked of the server.
 */
export default function MyMotivation({ name, membership, attendance, onCheckIn }: {
  name: string;
  membership: Membership | null | undefined;
  attendance: readonly { checkedInAt: string }[];
  onCheckIn: () => void;
}) {
  const { t } = useLanguage();
  const streak = dayStreak(attendance);
  const week = visitsThisWeek(attendance);
  const active = membership && membership.status !== 'expired';
  const total = membership?.durationDays && membership.durationDays > 0 ? membership.durationDays : 30;
  const left = active ? Math.max(0, membership.daysLeft) : 0;
  const fraction = Math.min(1, left / total);
  const ringTone = !active ? 'stroke-red-300' : membership.status === 'expiring' ? 'stroke-amber-300' : 'stroke-white';

  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-5 sm:p-6 shadow-lifted">
      <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
      <p className="relative text-sm text-blue-100">{t('Welcome back')}</p>
      <p className="relative text-xl sm:text-2xl font-bold font-heading truncate">{name.split(' ')[0]} 💪</p>

      <div className="relative mt-4 flex items-center gap-5">
        {membership && (
          <div className="relative w-20 h-20 shrink-0"
            role="img" aria-label={active ? t('{days}d left', { days: left }) : t('Membership expired')}>
            <svg viewBox="0 0 36 36" className="w-20 h-20 -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" className="stroke-white/20" strokeWidth="3" />
              <circle cx="18" cy="18" r="15.9" fill="none" className={`${ringTone} transition-[stroke-dasharray] duration-700`}
                strokeWidth="3" strokeLinecap="round" strokeDasharray={`${fraction * 100} 100`} />
            </svg>
            <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
              <span className="text-xl font-extrabold font-heading">{left}</span>
              <span className="text-[10px] text-blue-100 mt-0.5">{t('days left')}</span>
            </span>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2.5 flex-1 min-w-0">
          <div className="rounded-xl bg-white/10 border border-white/10 px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[11px] text-blue-100"><Flame size={13} className="text-orange-300" /> {t('Day streak')}</p>
            <p className="mt-0.5 text-lg font-extrabold font-heading">
              {streak.capped ? `${streak.days}+` : streak.days}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/10 px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[11px] text-blue-100"><CalendarCheck size={13} /> {t('This week')}</p>
            <p className="mt-0.5 text-lg font-extrabold font-heading">{week}</p>
          </div>
        </div>
      </div>

      <p className="relative mt-3 text-sm text-blue-50">
        {streak.days >= 3
          ? t('{days} days in a row — keep it going!', { days: streak.days })
          : streak.days > 0
            ? t('Good start! Come back tomorrow to build your streak.')
            : t('Check in today to start a new streak.')}
      </p>

      <button type="button" onClick={onCheckIn}
        className={`relative mt-4 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-blue-700 shadow-md transition hover:-translate-y-px active:scale-[0.98] ${focusRing}`}>
        <QrCode size={16} /> {t('Show my check-in code')}
      </button>
    </section>
  );
}
