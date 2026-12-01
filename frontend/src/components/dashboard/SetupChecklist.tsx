import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight, X, Rocket } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { useLanguage } from '../../context/LanguageContext';
import { focusRing } from '../ui';
import type { MembershipPlan, Paginated, TeamResponse } from '../../types';

/**
 * The first-week checklist on a new gym's dashboard.
 *
 * A fresh account lands on forty-odd links and an empty dashboard, with
 * nothing saying which of them matter first. These are the four things a gym
 * has to do before the app starts paying for itself, each ticked off from the
 * gym's real data rather than from clicks — so a step done some other way
 * still counts, and a step skipped cannot be faked.
 *
 * Owner only: staff cannot create plans or staff, so the list would nag them
 * about work that is not theirs. It goes away on its own once everything is
 * done, and the owner may also dismiss it, remembered per gym on this device.
 */
export default function SetupChecklist({ gymId, hasMembers, hasCheckIns }: {
  gymId: string;
  hasMembers: boolean;
  hasCheckIns: boolean;
}) {
  const { t } = useLanguage();
  const storageKey = `setupChecklistDismissed:${gymId}`;
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem(storageKey) === '1'; } catch { return false; }
  });

  // The same URL the plans page uses, so the two share one cached response.
  const plans = useFetch<Paginated<MembershipPlan>>(
    '/membership-plans?includeInactive=true&all=true',
    t('Could not load membership plans'),
  );
  const staff = useFetch<TeamResponse>('/users?role=staff&limit=1', t('Could not load staff'));

  if (dismissed || plans.loading || staff.loading) return null;

  const steps = [
    { done: true, title: 'Create your gym account', hint: '', to: null },
    { done: (plans.data?.total ?? 0) > 0, title: 'Add your membership plans', hint: 'Monthly, quarterly, yearly — set each fee once.', to: '/membership-plans' },
    { done: hasMembers, title: 'Add your first member', hint: 'Their plan, fee and expiry are tracked from here on.', to: '/members?new=1' },
    { done: hasCheckIns, title: 'Record the first check-in', hint: 'Scan a member’s QR or mark them present by hand.', to: '/attendance' },
    { done: (staff.data?.total ?? 0) > 0, title: 'Give your staff a login', hint: 'Each one sees only what you allow.', to: '/team' },
  ];
  const doneCount = steps.filter(s => s.done).length;
  if (doneCount === steps.length) return null;
  const percent = Math.round((doneCount / steps.length) * 100);
  const next = steps.find(s => !s.done);

  const dismiss = () => {
    try { localStorage.setItem(storageKey, '1'); } catch { /* private mode: hide for this visit only */ }
    setDismissed(true);
  };

  return (
    <section aria-labelledby="setup-title"
      className="relative rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/40 dark:to-slate-900 p-5 sm:p-6 shadow-card">
      <button type="button" onClick={dismiss} aria-label={t('Hide setup guide')}
        className={`absolute top-3 right-3 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/70 dark:hover:bg-slate-800 ${focusRing}`}>
        <X size={16} />
      </button>

      <div className="flex items-center gap-3 pr-8">
        <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
          <Rocket size={18} />
        </span>
        <div className="min-w-0">
          <h2 id="setup-title" className="font-bold text-slate-900 dark:text-slate-100">{t('Get your gym ready')}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t('{done} of {total} steps done', { done: doneCount, total: steps.length })}
          </p>
        </div>
      </div>

      <div className="mt-4 h-2 rounded-full bg-blue-100 dark:bg-slate-800 overflow-hidden"
        role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={t('Setup progress')}>
        <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-[width] duration-500"
          style={{ width: `${percent}%` }} />
      </div>

      <ol className="mt-4 grid gap-2">
        {steps.map(s => {
          const isNext = s === next;
          const body = (
            <>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                s.done
                  ? 'bg-blue-600 text-white'
                  : isNext
                    ? 'border-2 border-blue-500 bg-white dark:bg-slate-900'
                    : 'border-2 border-slate-300 dark:border-slate-600'
              }`}>
                {s.done && <Check size={14} strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block text-sm font-semibold ${s.done ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
                  {t(s.title)}
                </span>
                {!s.done && <span className="block text-xs text-slate-500 dark:text-slate-400">{t(s.hint)}</span>}
              </span>
              {!s.done && (
                <ArrowRight size={16} className={`shrink-0 ${isNext ? 'text-blue-600 dark:text-blue-400' : 'text-slate-300 dark:text-slate-600'}`} />
              )}
            </>
          );
          const rowClass = `flex items-center gap-3 rounded-xl px-3 py-2.5 ${
            isNext ? 'bg-white dark:bg-slate-800/80 shadow-card ring-1 ring-blue-200 dark:ring-blue-900' : ''
          }`;
          return (
            <li key={s.title}>
              {s.done || !s.to ? (
                <div className={rowClass}>{body}</div>
              ) : (
                <Link to={s.to} className={`${rowClass} hover:bg-white dark:hover:bg-slate-800 transition-colors ${focusRing}`}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
