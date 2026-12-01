import prisma from '../db.js';

/**
 * Who runs the whole product, as opposed to one gym.
 *
 * A gym's owner sees their own gym and nothing else; the platform operator
 * sees every gym — who signed up, who is using it, who has paid. That is a
 * different kind of power from any `Role`, so it is not one. It is a short list
 * of email addresses in `PLATFORM_ADMIN_EMAILS` (comma-separated), read per
 * call so changing it does not need a restart.
 *
 * Deliberately outside the database: nothing a signed-in user can edit,
 * through any route, can grant it. Empty or unset means nobody has it.
 */
export const isOperatorEmail = (email: string | null | undefined): boolean => {
  if (!email) return false;
  const allowed = (process.env.PLATFORM_ADMIN_EMAILS ?? '')
    .split(',')
    .map(e => e.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(email.trim().toLowerCase());
};

/**
 * An address on the list is not enough on its own: anybody can type one into
 * the sign-up form. The account also has to be an owner whose address was
 * proven by the verification mail, which only the real inbox can click.
 * Staff and member accounts with an operator address are refused at creation,
 * because their invite link goes to whoever created them, not to the inbox.
 */
export const isPlatformAdmin = (user: {
  email: string | null | undefined;
  role: string | null | undefined;
  emailVerifiedAt?: Date | null;
}): boolean =>
  user.role === 'owner' && !!user.emailVerifiedAt && isOperatorEmail(user.email);

/**
 * The gyms the platform operator owns.
 *
 * The operator runs the product from their own gym's login, so that gym is
 * never billed, chased or suspended for non-payment: locking it would lock out
 * the one person who approves, verifies and resumes everybody else. The same
 * test as `isPlatformAdmin` — an owner on the list with a verified address —
 * so typing an operator address into the sign-up form earns nothing.
 */
export const operatorGymIds = async (): Promise<Set<string>> => {
  const emails = (process.env.PLATFORM_ADMIN_EMAILS ?? '')
    .split(',')
    .map(e => e.trim().toLowerCase())
    .filter(Boolean);
  if (emails.length === 0) return new Set();
  const owners = await prisma.user.findMany({
    where: {
      role: 'owner',
      emailVerifiedAt: { not: null },
      email: { in: emails, mode: 'insensitive' as const },
    },
    select: { gymId: true },
  });
  return new Set(owners.map(o => o.gymId));
};
