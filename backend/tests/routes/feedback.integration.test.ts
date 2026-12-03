import { beforeEach, describe, expect, it } from 'vitest';
import prisma from '../../src/db.js';
import { addMember, addUser, api, makeGym, resetDb } from '../helpers.js';

/**
 * Member feedback: sent from the portal, answered from the inbox, scored on
 * the dashboard. Anonymous must mean the member is not stored at all.
 */
beforeEach(resetDb);

const asMember = async (gymId: string) => {
  const member = await addMember(gymId);
  const login = await addUser(gymId, { role: 'member', memberId: member.id });
  return { member, cookie: login.cookie };
};

const send = (cookie: string, body: Record<string, unknown>) =>
  api().post('/api/me/feedback').set('Cookie', cookie).send(body);

describe('feedback', () => {
  it('opens a complaint, lets the gym reply and resolve, and shows the reply to the member', async () => {
    const owner = await makeGym();
    const m = await asMember(owner.gymId);

    const sent = await send(m.cookie, { rating: 2, category: 'cleanliness', message: 'Showers were dirty all week' });
    expect(sent.status).toBe(201);
    expect(sent.body.status).toBe('open');

    const inbox = await api().get('/api/feedback').set('Cookie', owner.cookie);
    expect(inbox.body).toHaveLength(1);
    expect(inbox.body[0]).toMatchObject({ rating: 2, member: { id: m.member.id } });

    const resolved = await api().put(`/api/feedback/${sent.body.id}`).set('Cookie', owner.cookie)
      .send({ status: 'resolved', response: 'Sorry — a cleaner now checks them every two hours.' });
    expect(resolved.status).toBe(200);
    expect(resolved.body).toMatchObject({ status: 'resolved', resolvedBy: { id: owner.userId } });

    const mine = await api().get('/api/me/feedback').set('Cookie', m.cookie);
    expect(mine.body[0]).toMatchObject({ status: 'resolved', response: expect.stringContaining('cleaner') });
  });

  it('stores no member at all for anonymous feedback', async () => {
    const owner = await makeGym();
    const m = await asMember(owner.gymId);
    await send(m.cookie, { rating: 1, category: 'staff', message: 'Rude at the desk', anonymous: true });

    const [row] = await prisma.feedback.findMany({ where: { gymId: owner.gymId } });
    expect(row!.memberId).toBeNull();
    expect((await api().get('/api/me/feedback').set('Cookie', m.cookie)).body).toHaveLength(0);
  });

  it('files stars alone as thanks, and asks why for a low score', async () => {
    const owner = await makeGym();
    const m = await asMember(owner.gymId);
    expect((await send(m.cookie, { rating: 5 })).body.status).toBe('resolved');
    expect((await send(m.cookie, { rating: 1 })).status).toBe(400);
    expect((await send(m.cookie, { rating: 6, message: 'x' })).status).toBe(400);
  });

  it("scores this month and keeps the inbox to staff who manage members", async () => {
    const owner = await makeGym();
    const m = await asMember(owner.gymId);
    await send(m.cookie, { rating: 5 });
    await send(m.cookie, { rating: 4 });
    await send(m.cookie, { rating: 3, message: 'AC too weak' });

    const res = await api().get('/api/feedback/summary').set('Cookie', owner.cookie);
    expect(res.body.thisMonth).toEqual({ count: 3, average: 4, happyPct: 67 });
    expect(res.body.open).toBe(1);

    const desk = await addUser(owner.gymId, { staffPermission: 'receptionist' });
    expect((await api().get('/api/feedback').set('Cookie', desk.cookie)).status).toBe(403);
    // Staff cannot send feedback as a member.
    expect((await send(owner.cookie, { rating: 5 })).status).toBe(403);

    const other = await makeGym({ gymName: 'Other' });
    const [row] = await prisma.feedback.findMany({ where: { gymId: owner.gymId, status: 'open' } });
    expect((await api().put(`/api/feedback/${row!.id}`).set('Cookie', other.cookie).send({ status: 'resolved' })).status).toBe(404);
  });

  it("files feedback under the sender's home branch and lists and scores per branch", async () => {
    const owner = await makeGym();
    const main = (await api().get('/api/branches').set('Cookie', owner.cookie)).body.branches[0].id as string;
    const dha = (await api().post('/api/branches').set('Cookie', owner.cookie).send({ name: 'DHA' })).body.id as string;

    const atMain = await asMember(owner.gymId);
    await prisma.member.update({ where: { id: atMain.member.id }, data: { branchId: main } });
    const atDha = await asMember(owner.gymId);
    await prisma.member.update({ where: { id: atDha.member.id }, data: { branchId: dha } });

    await send(atMain.cookie, { rating: 5 });
    const complaint = await send(atDha.cookie, { rating: 1, message: 'Treadmill broken', anonymous: true });
    expect(await prisma.feedback.findUniqueOrThrow({ where: { id: complaint.body.id } }))
      .toMatchObject({ branchId: dha, memberId: null });

    const inbox = (branch?: string, cookie = owner.cookie) => {
      const r = api().get('/api/feedback?status=all').set('Cookie', cookie);
      return branch ? r.set('X-Branch-Id', branch) : r;
    };
    expect((await inbox()).body).toHaveLength(2);
    expect((await inbox(main)).body.map((f: { rating: number }) => f.rating)).toEqual([5]);
    expect((await inbox(dha)).body.map((f: { rating: number }) => f.rating)).toEqual([1]);

    const summary = await api().get('/api/feedback/summary').set('Cookie', owner.cookie).set('X-Branch-Id', main);
    expect(summary.body).toMatchObject({ thisMonth: { count: 1, average: 5 }, open: 0 });

    // A manager placed at the main branch neither sees nor answers DHA's complaints.
    const manager = await addUser(owner.gymId, { staffPermission: 'manager' });
    await prisma.user.update({ where: { id: manager.userId }, data: { branchId: main } });
    expect((await inbox(dha, manager.cookie)).body.map((f: { rating: number }) => f.rating)).toEqual([5]);
    const answer = await api().put(`/api/feedback/${complaint.body.id}`).set('Cookie', manager.cookie).send({ status: 'resolved' });
    expect(answer.status).toBe(404);

    // Closing DHA moves its feedback to the main branch rather than losing it.
    await prisma.member.update({ where: { id: atDha.member.id }, data: { branchId: main } });
    expect((await api().delete(`/api/branches/${dha}`).set('Cookie', owner.cookie)).status).toBe(204);
    expect((await prisma.feedback.findUniqueOrThrow({ where: { id: complaint.body.id } })).branchId).toBe(main);
  });
});
