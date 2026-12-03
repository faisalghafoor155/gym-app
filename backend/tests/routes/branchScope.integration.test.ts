import { beforeEach, describe, expect, it } from 'vitest';
import prisma from '../../src/db.js';
import { addUser, api, makeGym, resetDb } from '../helpers.js';

/**
 * Branches, phase 2: supplements, classes, lockers, leads, salaried staff and
 * equipment belong to a branch, and lists follow the branch in use.
 */
beforeEach(resetDb);

const setup = async () => {
  const owner = await makeGym();
  const main = (await api().get('/api/branches').set('Cookie', owner.cookie)).body.branches[0].id as string;
  const made = await api().post('/api/branches').set('Cookie', owner.cookie).send({ name: 'DHA' });
  expect(made.status).toBe(201);
  const dha = made.body.id as string;
  return { owner, main, dha };
};

type Area = {
  name: string;
  create: (cookie: string, branch: string, label: string) => Promise<string>;
  list: (cookie: string, branch?: string) => Promise<string[]>;
  model: 'supplement' | 'class' | 'locker' | 'lead' | 'staffMember' | 'equipment';
};

const send = (cookie: string, branch: string | undefined, path: string) => {
  const r = api().get(path).set('Cookie', cookie);
  return branch ? r.set('X-Branch-Id', branch) : r;
};

const AREAS: Area[] = [
  {
    name: 'supplements',
    model: 'supplement',
    create: async (cookie, branch, label) => {
      const res = await api().post('/api/supplements').set('Cookie', cookie).set('X-Branch-Id', branch)
        .send({ name: label, category: 'protein', price: 1000, stock: 3 });
      expect(res.status).toBe(201);
      return res.body.id;
    },
    list: async (cookie, branch) =>
      (await send(cookie, branch, '/api/supplements?all=true')).body.data.map((r: { name: string }) => r.name),
  },
  {
    name: 'classes',
    model: 'class',
    create: async (cookie, branch, label) => {
      const res = await api().post('/api/classes').set('Cookie', cookie).set('X-Branch-Id', branch).send({ name: label });
      expect(res.status).toBe(201);
      return res.body.id;
    },
    list: async (cookie, branch) =>
      (await send(cookie, branch, '/api/classes?all=true')).body.data.map((r: { name: string }) => r.name),
  },
  {
    name: 'lockers',
    model: 'locker',
    create: async (cookie, branch, label) => {
      const res = await api().post('/api/lockers').set('Cookie', cookie).set('X-Branch-Id', branch).send({ number: label });
      expect(res.status).toBe(201);
      return (await prisma.locker.findFirstOrThrow({ where: { number: label, branchId: branch } })).id;
    },
    list: async (cookie, branch) =>
      (await send(cookie, branch, '/api/lockers')).body.data.map((r: { number: string }) => r.number),
  },
  {
    name: 'leads',
    model: 'lead',
    create: async (cookie, branch, label) => {
      const res = await api().post('/api/leads').set('Cookie', cookie).set('X-Branch-Id', branch).send({ name: label });
      expect(res.status).toBe(201);
      return res.body.id;
    },
    list: async (cookie, branch) =>
      (await send(cookie, branch, '/api/leads')).body.data.map((r: { name: string }) => r.name),
  },
  {
    name: 'salaried staff',
    model: 'staffMember',
    create: async (cookie, branch, label) => {
      const res = await api().post('/api/salaries/staff').set('Cookie', cookie).set('X-Branch-Id', branch)
        .send({ name: label, monthlySalary: 30000 });
      expect(res.status).toBe(201);
      return res.body.id;
    },
    list: async (cookie, branch) =>
      (await send(cookie, branch, '/api/salaries/staff')).body.map((r: { name: string }) => r.name),
  },
  {
    name: 'equipment',
    model: 'equipment',
    create: async (cookie, branch, label) => {
      const res = await api().post('/api/equipment').set('Cookie', cookie).set('X-Branch-Id', branch).send({ name: label });
      expect(res.status).toBe(201);
      return res.body.id;
    },
    list: async (cookie, branch) =>
      (await send(cookie, branch, '/api/equipment')).body.data.map((r: { name: string }) => r.name),
  },
];

describe.each(AREAS)('$name by branch', (area) => {
  it('files a new row at the branch in use and lists only that branch', async () => {
    const { owner, main, dha } = await setup();
    const a = await area.create(owner.cookie, main, '11');
    const b = await area.create(owner.cookie, dha, '22');

    const rowA = await (prisma[area.model] as unknown as { findUniqueOrThrow: (q: object) => Promise<{ branchId: string }> })
      .findUniqueOrThrow({ where: { id: a } });
    const rowB = await (prisma[area.model] as unknown as { findUniqueOrThrow: (q: object) => Promise<{ branchId: string }> })
      .findUniqueOrThrow({ where: { id: b } });
    expect(rowA.branchId).toBe(main);
    expect(rowB.branchId).toBe(dha);

    expect((await area.list(owner.cookie)).sort()).toEqual(['11', '22']);
    expect(await area.list(owner.cookie, main)).toEqual(['11']);
    expect(await area.list(owner.cookie, dha)).toEqual(['22']);
  });

  it('shows staff placed at a branch only that branch, whatever they ask for', async () => {
    const { owner, main, dha } = await setup();
    await area.create(owner.cookie, main, '11');
    await area.create(owner.cookie, dha, '22');
    const desk = await addUser(owner.gymId, { staffPermission: 'manager' });
    expect((await api().put(`/api/branches/staff/${desk.userId}`).set('Cookie', owner.cookie).send({ branchId: dha })).status).toBe(200);

    expect(await area.list(desk.cookie)).toEqual(['22']);
    expect(await area.list(desk.cookie, main)).toEqual(['22']);
  });
});

describe('staff placed at a branch, on single records', () => {
  const pinnedSetup = async () => {
    const s = await setup();
    const desk = await addUser(s.owner.gymId, { staffPermission: 'manager' });
    expect((await api().put(`/api/branches/staff/${desk.userId}`).set('Cookie', s.owner.cookie).send({ branchId: s.dha })).status).toBe(200);
    return { ...s, desk };
  };

  it("cannot edit, sell or delete another branch's products, lockers, leads or machines", async () => {
    const { owner, main, desk } = await pinnedSetup();
    const supplement = await AREAS[0].create(owner.cookie, main, 'Whey');
    const locker = await AREAS[2].create(owner.cookie, main, '7');
    const lead = await AREAS[3].create(owner.cookie, main, 'Ali');
    const machine = await AREAS[5].create(owner.cookie, main, 'Treadmill');

    const as = desk.cookie;
    expect((await api().post(`/api/supplements/${supplement}/sell`).set('Cookie', as).send({ quantity: 1, method: 'cash' })).status).toBe(404);
    expect((await api().delete(`/api/supplements/${supplement}`).set('Cookie', as)).status).toBe(404);
    expect((await api().delete(`/api/lockers/${locker}`).set('Cookie', as)).status).toBe(404);
    expect((await api().put(`/api/leads/${lead}`).set('Cookie', as).send({ name: 'Changed' })).status).toBe(404);
    expect((await api().delete(`/api/leads/${lead}`).set('Cookie', as)).status).toBe(404);
    expect((await api().get(`/api/equipment/${machine}`).set('Cookie', as)).status).toBe(404);
    expect((await api().post('/api/equipment/faults').set('Cookie', as).send({ equipmentId: machine, description: 'Belt slipping' })).status).toBe(404);

    expect((await prisma.supplement.findUniqueOrThrow({ where: { id: supplement } })).stock).toBe(3);
    expect((await prisma.lead.findUniqueOrThrow({ where: { id: lead } })).name).toBe('Ali');
  });

  it("cannot pay, or schedule a class of, another branch", async () => {
    const { owner, main, desk } = await pinnedSetup();
    const person = await AREAS[4].create(owner.cookie, main, 'Cleaner');
    const cls = await AREAS[1].create(owner.cookie, main, 'Spin');

    const month = new Date().toISOString().slice(0, 7);
    expect((await api().post('/api/salaries/pay').set('Cookie', desk.cookie).send({ staffMemberId: person, month, method: 'cash' })).status).toBe(404);
    expect((await api().post('/api/classes/schedules').set('Cookie', desk.cookie)
      .send({ classId: cls, dayOfWeek: 1, startTime: '09:00', endTime: '10:00', capacity: 10 })).status).toBe(404);
  });
});

describe('branch-scoped side effects', () => {
  it("books a machine's repair and a staff member's pay to their own branch", async () => {
    const { owner, dha } = await setup();
    const machine = await AREAS[5].create(owner.cookie, dha, 'Rower');
    const person = await AREAS[4].create(owner.cookie, dha, 'Trainer');

    // Paid with every branch in view: the money still lands at DHA.
    const fault = await api().post('/api/equipment/faults').set('Cookie', owner.cookie)
      .send({ equipmentId: machine, description: 'Seat broken' });
    expect(fault.status).toBe(201);
    expect((await api().put(`/api/equipment/faults/${fault.body.id}/fix`).set('Cookie', owner.cookie).send({ repairCost: 1500 })).status).toBe(200);

    const month = new Date().toISOString().slice(0, 7);
    expect((await api().post('/api/salaries/pay').set('Cookie', owner.cookie).send({ staffMemberId: person, month, method: 'cash' })).status).toBe(201);

    const expenses = await prisma.expense.findMany({ where: { gymId: owner.gymId }, select: { category: true, branchId: true } });
    expect(expenses.length).toBeGreaterThanOrEqual(1);
    for (const e of expenses) expect(e.branchId).toBe(dha);
  });

  it('lets the owner move a salaried staff member to another branch', async () => {
    const { owner, main, dha } = await setup();
    const person = await AREAS[4].create(owner.cookie, main, 'Guard');
    const moved = await api().put(`/api/salaries/staff/${person}`).set('Cookie', owner.cookie).send({ branchId: dha });
    expect(moved.status).toBe(200);
    expect(moved.body.branchId).toBe(dha);

    const elsewhere = await makeGym();
    const foreign = (await api().get('/api/branches').set('Cookie', elsewhere.cookie)).body.branches[0].id;
    expect((await api().put(`/api/salaries/staff/${person}`).set('Cookie', owner.cookie).send({ branchId: foreign })).status).toBe(404);
  });

  it('shows a member only their own branch’s classes and machines in the portal', async () => {
    const { owner, main, dha } = await setup();
    await AREAS[5].create(owner.cookie, main, 'Main bike');
    await AREAS[5].create(owner.cookie, dha, 'DHA bike');
    const joined = await api().post('/api/members').set('Cookie', owner.cookie).set('X-Branch-Id', dha).send({ name: 'Sara' });
    expect(joined.status).toBe(201);
    const login = await addUser(owner.gymId, { role: 'member', memberId: joined.body.id });

    const machines = await api().get('/api/me/equipment').set('Cookie', login.cookie);
    expect(machines.body.map((m: { name: string }) => m.name)).toEqual(['DHA bike']);

    await prisma.member.update({ where: { id: joined.body.id }, data: { allBranches: true } });
    const all = await api().get('/api/me/equipment').set('Cookie', login.cookie);
    expect(all.body.map((m: { name: string }) => m.name).sort()).toEqual(['DHA bike', 'Main bike']);
  });

  it('moves what stood at a closed branch to the main one and drops its empty lockers', async () => {
    const { owner, main, dha } = await setup();
    const machine = await AREAS[5].create(owner.cookie, dha, 'Bench');
    const lead = await AREAS[3].create(owner.cookie, dha, 'Walk-in');
    await AREAS[2].create(owner.cookie, dha, '1');

    expect((await api().delete(`/api/branches/${dha}`).set('Cookie', owner.cookie)).status).toBe(204);
    expect((await prisma.equipment.findUniqueOrThrow({ where: { id: machine } })).branchId).toBe(main);
    expect((await prisma.lead.findUniqueOrThrow({ where: { id: lead } })).branchId).toBe(main);
    expect(await prisma.locker.count({ where: { gymId: owner.gymId } })).toBe(0);
  });

  it('refuses to close a branch that still has salaried staff', async () => {
    const { owner, dha } = await setup();
    await AREAS[4].create(owner.cookie, dha, 'Cleaner');
    expect((await api().delete(`/api/branches/${dha}`).set('Cookie', owner.cookie)).status).toBe(409);
  });

  it('lets two branches each have a locker numbered 12', async () => {
    const { owner, main, dha } = await setup();
    await AREAS[2].create(owner.cookie, main, '12');
    await AREAS[2].create(owner.cookie, dha, '12');
    expect(await prisma.locker.count({ where: { gymId: owner.gymId, number: '12' } })).toBe(2);
  });
});
