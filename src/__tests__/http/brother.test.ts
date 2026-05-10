import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MockUserRepository, makeMockUser } from '../unit/mocks/MockUserRepository';
import { TestContext, authHeader, buildApp } from './helpers';

const ALICE_ID = 'alice-id';
const BOB_ID = 'bob-id';
const CAROL_ID = 'carol-id';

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
    }),
  );
  repo.seed(
    makeMockUser({
      id: BOB_ID,
      username: 'bob',
      birthdate: '1995-03-10',
      secret: 'bob-secret',
      status: 'chilling',
      favorites: ['films', 'hiking', 'coding', 'pizza', 'dogs'],
      brothers: [ALICE_ID],
    }),
  );
  repo.seed(
    makeMockUser({
      id: CAROL_ID,
      username: 'carol',
      brothers: [],
      receivedBBRequests: [],
    }),
  );
  return repo;
}

describe('GET /:id — view user profile', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp(buildRepository());
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('200 — returns full profile when viewing a brother', async () => {
    const res = await ctx.agent
      .get(`/${BOB_ID}`)
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(200);
    expect(res.body.type).toBe('brother');
    expect(res.body.name).toBe('bob');
    expect(res.body.secret).toBe('bob-secret');
    expect(res.body.favorites).toHaveLength(5);
    expect(res.body.age).toBeTypeOf('number');
  });

  it('200 — returns limited profile for a stranger', async () => {
    const res = await ctx.agent
      .get(`/${CAROL_ID}`)
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(200);
    expect(res.body.type).toBe('stranger');
    expect(res.body.name).toBe('carol');
    expect(res.body).not.toHaveProperty('secret');
    expect(res.body).not.toHaveProperty('favorites');
  });

  it('404 — returns 404 for a nonexistent user id', async () => {
    const res = await ctx.agent
      .get('/000000000000000000000000')
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(404);
  });

  it('401 — returns 401 without a token', async () => {
    const res = await ctx.agent.get(`/${BOB_ID}`);
    expect(res.status).toBe(401);
  });
});

describe('POST /add/:id — send brotherband request', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp(buildRepository());
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('201 — sends the request successfully', async () => {
    const res = await ctx.agent
      .post(`/add/${CAROL_ID}`)
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(201);
    expect(ctx.repository.getStored(ALICE_ID)?.sentBBRequests).toContain(CAROL_ID);
    expect(ctx.repository.getStored(CAROL_ID)?.receivedBBRequests).toContain(ALICE_ID);
  });

  it('406 — cannot send to an already-brother', async () => {
    const res = await ctx.agent
      .post(`/add/${BOB_ID}`)
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(406);
  });

  it('400 — cannot send a request to yourself', async () => {
    const res = await ctx.agent
      .post(`/add/${ALICE_ID}`)
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(400);
  });

  it('406 — cannot send a duplicate request', async () => {
    const repo = new MockUserRepository();
    repo.seed(makeMockUser({ id: ALICE_ID, username: 'alice', brothers: [], sentBBRequests: [CAROL_ID] }));
    repo.seed(makeMockUser({ id: CAROL_ID, username: 'carol', brothers: [], receivedBBRequests: [ALICE_ID] }));
    const ctx2 = await buildApp(repo);

    const res = await ctx2.agent
      .post(`/add/${CAROL_ID}`)
      .set('Authorization', authHeader(ALICE_ID));

    expect(res.status).toBe(406);
    await ctx2.app.close();
  });

  it('401 — requires authentication', async () => {
    const res = await ctx.agent.post(`/add/${CAROL_ID}`);
    expect(res.status).toBe(401);
  });
});

describe('POST /brother/message/:id — send message', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp(buildRepository());
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('201 — sends a message to a brother', async () => {
    const res = await ctx.agent
      .post(`/brother/message/${BOB_ID}`)
      .set('Authorization', authHeader(ALICE_ID))
      .send({ message: 'Hey Bob!' });

    expect(res.status).toBe(201);
    expect(ctx.repository.getStored(ALICE_ID)?.outbox).toContain('Hey Bob! from alice');
    expect(ctx.repository.getStored(BOB_ID)?.inbox).toContain('Hey Bob! from alice');
  });

  it('406 — cannot message a stranger', async () => {
    const res = await ctx.agent
      .post(`/brother/message/${CAROL_ID}`)
      .set('Authorization', authHeader(ALICE_ID))
      .send({ message: 'Hello stranger!' });

    expect(res.status).toBe(406);
  });

  it('400 — rejects empty message body', async () => {
    const res = await ctx.agent
      .post(`/brother/message/${BOB_ID}`)
      .set('Authorization', authHeader(ALICE_ID))
      .send({});

    expect(res.status).toBe(400);
  });

  it('401 — requires authentication', async () => {
    const res = await ctx.agent
      .post(`/brother/message/${BOB_ID}`)
      .send({ message: 'Hi!' });

    expect(res.status).toBe(401);
  });
});
