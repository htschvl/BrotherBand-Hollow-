import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MockUserRepository, makeMockUser } from '../unit/mocks/MockUserRepository';
import { TestContext, authHeader, buildApp } from './helpers';

const ALICE_ID = 'alice-id';
const BOB_ID = 'bob-id';

function buildRepository(): MockUserRepository {
  const repo = new MockUserRepository();
  repo.seed(
    makeMockUser({
      id: ALICE_ID,
      username: 'alice',
      birthdate: '1998-05-20',
      secret: 'alice-secret',
      status: 'doing fine',
      favorites: ['music', 'books', 'coffee', 'cats', 'rain'],
      brothers: [BOB_ID],
      inbox: ['hey from bob'],
      outbox: ['hi bob from alice'],
      receivedBBRequests: [],
      sentBBRequests: [],
    }),
  );
  repo.seed(
    makeMockUser({
      id: BOB_ID,
      username: 'bob',
      secret: 'bob-secret',
      brothers: [ALICE_ID],
      sentBBRequests: [],
      receivedBBRequests: [],
    }),
  );
  return repo;
}

describe('Protected /me routes — authentication guard', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp();
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('401 — GET /me without token', async () => {
    const res = await ctx.agent.get('/me');
    expect(res.status).toBe(401);
  });

  it('401 — GET /me with malformed token', async () => {
    const res = await ctx.agent.get('/me').set('Authorization', 'NotBearer abc');
    expect(res.status).toBe(401);
  });

  it('401 — GET /me with invalid token', async () => {
    const res = await ctx.agent.get('/me').set('Authorization', 'Bearer bad-token');
    expect(res.status).toBe(401);
  });
});

describe('GET /me', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp(buildRepository());
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('200 — returns full user profile', async () => {
    const res = await ctx.agent
      .get('/me')
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('alice');
    expect(res.body.secret).toBe('alice-secret');
    expect(res.body.status).toBe('doing fine');
    expect(res.body.favorites).toHaveLength(5);
    expect(res.body.age).toBeTypeOf('number');
  });
});

describe('GET /me/id', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp(buildRepository());
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('200 — returns own user id', async () => {
    const res = await ctx.agent
      .get('/me/id')
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(ALICE_ID);
  });
});

describe('GET /me/status', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp(buildRepository());
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('200 — returns current status', async () => {
    const res = await ctx.agent
      .get('/me/status')
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('doing fine');
  });
});

describe('GET /me/favorites', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp(buildRepository());
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('200 — returns 5 favorites', async () => {
    const res = await ctx.agent
      .get('/me/favorites')
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(200);
    expect(res.body.favorites).toHaveLength(5);
  });
});

describe('GET /me/brothers', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp(buildRepository());
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('200 — returns brothers list with id and name', async () => {
    const res = await ctx.agent
      .get('/me/brothers')
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(200);
    expect(res.body.brothers).toHaveLength(1);
    expect(res.body.brothers[0].name).toBe('bob');
    expect(res.body.brothers[0].id).toBe(BOB_ID);
  });
});

describe('GET /me/messages/inbox', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp(buildRepository());
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('200 — returns inbox messages', async () => {
    const res = await ctx.agent
      .get('/me/messages/inbox')
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(200);
    expect(res.body.inbox).toContain('hey from bob');
  });
});

describe('GET /me/messages/outbox', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp(buildRepository());
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('200 — returns outbox messages', async () => {
    const res = await ctx.agent
      .get('/me/messages/outbox')
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(200);
    expect(res.body.outbox).toContain('hi bob from alice');
  });
});

describe('GET /me/brothers/requests/received and /sent', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    const repo = new MockUserRepository();
    repo.seed(
      makeMockUser({
        id: ALICE_ID,
        username: 'alice',
        receivedBBRequests: ['req-sender'],
        sentBBRequests: ['req-target'],
        brothers: [],
      }),
    );
    ctx = await buildApp(repo);
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('200 — GET /me/brothers/requests/received returns pending received requests', async () => {
    const res = await ctx.agent
      .get('/me/brothers/requests/received')
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(200);
    expect(res.body.receivedBBRequests).toContain('req-sender');
  });

  it('200 — GET /me/brothers/requests/sent returns pending sent requests', async () => {
    const res = await ctx.agent
      .get('/me/brothers/requests/sent')
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(200);
    expect(res.body.sentBBRequests).toContain('req-target');
  });
});

describe('PATCH /me/status/update', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp(buildRepository());
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('200 — updates the status', async () => {
    const res = await ctx.agent
      .patch('/me/status/update')
      .set('Authorization', authHeader(ALICE_ID))
      .send({ status: 'brand new status' });

    expect(res.status).toBe(200);
    expect(ctx.repository.getStored(ALICE_ID)?.status).toBe('brand new status');
  });

  it('400 — rejects empty status body', async () => {
    const res = await ctx.agent
      .patch('/me/status/update')
      .set('Authorization', authHeader(ALICE_ID))
      .send({});

    expect(res.status).toBe(400);
  });
});

describe('POST /me/brothers/requests/accept/:id', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    const repo = new MockUserRepository();
    repo.seed(
      makeMockUser({
        id: ALICE_ID,
        username: 'alice',
        secret: 'alice-secret',
        receivedBBRequests: [BOB_ID],
        brothers: [],
      }),
    );
    repo.seed(
      makeMockUser({
        id: BOB_ID,
        username: 'bob',
        secret: 'bob-secret',
        sentBBRequests: [ALICE_ID],
        brothers: [],
      }),
    );
    ctx = await buildApp(repo);
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('201 — accepts the request and returns the requester secret', async () => {
    const res = await ctx.agent
      .post(`/me/brothers/requests/accept/${BOB_ID}`)
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(201);
    expect(res.body.requesterSecret).toBe('bob-secret');
    expect(ctx.repository.getStored(ALICE_ID)?.brothers).toContain(BOB_ID);
    expect(ctx.repository.getStored(BOB_ID)?.brothers).toContain(ALICE_ID);
  });
});

describe('DELETE /me/brothers/requests/deny', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    const repo = new MockUserRepository();
    repo.seed(
      makeMockUser({ id: ALICE_ID, username: 'alice', receivedBBRequests: [BOB_ID] }),
    );
    repo.seed(
      makeMockUser({ id: BOB_ID, username: 'bob', sentBBRequests: [ALICE_ID] }),
    );
    ctx = await buildApp(repo);
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('200 — denies the request and clears it from both sides', async () => {
    const res = await ctx.agent
      .delete('/me/brothers/requests/deny')
      .set('Authorization', authHeader(ALICE_ID))
      .send({ id: BOB_ID });

    expect(res.status).toBe(200);
    expect(ctx.repository.getStored(ALICE_ID)?.receivedBBRequests).not.toContain(BOB_ID);
    expect(ctx.repository.getStored(BOB_ID)?.sentBBRequests).not.toContain(ALICE_ID);
  });
});

describe('DELETE /me/brothers/cut/:id', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp(buildRepository());
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('200 — cuts the brotherband and removes from both lists', async () => {
    const res = await ctx.agent
      .delete(`/me/brothers/cut/${BOB_ID}`)
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/bob/i);
    expect(ctx.repository.getStored(ALICE_ID)?.brothers).not.toContain(BOB_ID);
    expect(ctx.repository.getStored(BOB_ID)?.brothers).not.toContain(ALICE_ID);
  });

  it('400 — cannot cut someone who is not a brother', async () => {
    const repo = new MockUserRepository();
    const stranger = 'stranger-id';
    repo.seed(makeMockUser({ id: ALICE_ID, username: 'alice', brothers: [] }));
    repo.seed(makeMockUser({ id: stranger, username: 'stranger', brothers: [] }));
    const ctx2 = await buildApp(repo);

    const res = await ctx2.agent
      .delete(`/me/brothers/cut/${stranger}`)
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(400);
    await ctx2.app.close();
  });
});
