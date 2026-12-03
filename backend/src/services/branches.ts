import prisma from '../db.js';

/**
 * Branch scoping, in one place.
 *
 * A request carries `branchId` when it is about one branch (see the auth
 * middleware) and none when it is about the whole gym. These turn that into
 * the `where` fragments each query adds, so "which branch" is decided once and
 * read the same way everywhere.
 */

type Scoped = { branchId?: string };

/**
 * The branch fence for staff placed at one branch, and nothing for anyone
 * else. Lists follow whatever branch is in view; single records and gym-wide
 * reports are fenced only for pinned staff, so an owner who has one branch
 * selected can still open any member or report by id.
 *
 * Pass the result to the helpers below: `membersAt(pinned(req))`.
 */
export const pinned = (req: Scoped & { branchPinned?: boolean }): Scoped =>
  req.branchPinned && req.branchId ? { branchId: req.branchId } : {};

/** Rows that belong to the branch: check-ins, expenses, day passes. */
export const inBranch = (req: Scoped) => (req.branchId ? { branchId: req.branchId } : {});

/**
 * Members whose home is the branch. For counts and money, so a member is
 * counted once, at home, however many branches they may use.
 */
export const homeMembers = (req: Scoped) => (req.branchId ? { branchId: req.branchId } : {});

/**
 * Members the branch's desk deals with: its own, and anyone allowed to use
 * every branch. For the roster and the check-in search.
 */
export const membersAt = (req: Scoped) =>
  req.branchId ? { OR: [{ branchId: req.branchId }, { allBranches: true }] } : {};

/** Payments and memberships, through the member they belong to. */
export const viaMember = (req: Scoped) => (req.branchId ? { member: { branchId: req.branchId } } : {});

/**
 * The gym's main branch, made if it has none yet — a gym that signed up after
 * branches existed has no row until something needs one.
 */
export const mainBranchId = async (gymId: string): Promise<string> => {
  const main = await prisma.branch.findFirst({ where: { gymId }, orderBy: [{ isMain: 'desc' }, { createdAt: 'asc' }], select: { id: true } });
  if (main) return main.id;
  const made = await prisma.branch.create({ data: { gymId, name: 'Main Branch', isMain: true } });
  return made.id;
};

/** The branch a new row should be filed under: the one in use, or the main one. */
export const branchForNew = async (req: Scoped & { gymId: string }): Promise<string> =>
  req.branchId ?? mainBranchId(req.gymId);

/**
 * What a member sees in the portal: their home branch's classes and machines,
 * or every branch's when they may use them all. A member with no home branch
 * (from before branches) sees the whole gym, as they always have.
 */
export const forMember = async (memberId: string | null | undefined): Promise<{ branchId?: string }> => {
  if (!memberId) return {};
  const m = await prisma.member.findUnique({ where: { id: memberId }, select: { branchId: true, allBranches: true } });
  return m?.branchId && !m.allBranches ? { branchId: m.branchId } : {};
};

/**
 * The branch a record is filed under when the form lets the owner pick one.
 * Staff placed at one branch always file at theirs; anyone else gets the
 * branch asked for, if it is the gym's, and otherwise the default for a new
 * row. Returns null when the asked-for branch is not one of the gym's.
 */
export const chosenBranch = async (
  req: Scoped & { gymId: string; branchPinned?: boolean },
  asked: string | null | undefined,
): Promise<string | null> => {
  if (req.branchPinned && req.branchId) return req.branchId;
  if (!asked) return branchForNew(req);
  const found = await prisma.branch.findFirst({ where: { id: asked, gymId: req.gymId }, select: { id: true } });
  return found?.id ?? null;
};
