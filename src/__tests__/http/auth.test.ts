import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TestContext, VALID_SIGNUP_BODY, buildApp, seededUser } from './helpers';

describe('POST /signup', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp();
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('201 — creates a user and returns the profile', async () => {
    const res = await ctx.agent.post('/signup').send(VALID_SIGNUP_BODY);

    expect(res.status).toBe(201);
    expect(res.body.profile.username).toBe('alice');
    expect(res.body.profile.password).not.toBe('strongpass123');
  });

  it('409 — rejects a duplicate username', async () => {
    ctx.repository.seed(seededUser('existing-id', { username: 'taken' }));

    const res = await ctx.agent
      .post('/signup')
      .send({ ...VALID_SIGNUP_BODY, username: 'taken' });

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/taken/i);
  });

  it('400 — rejects signup with fewer than 5 favorites (schema validation)', async () => {
    const res = await ctx.agent
      .post('/signup')
      .send({ ...VALID_SIGNUP_BODY, favorites: ['only', 'four', 'items', 'here'] });

    // TypeBox schema enforces minItems:5/maxItems:5 before the use case runs
    expect(res.status).toBe(400);
  });

  it('400 — rejects body missing required fields (schema validation)', async () => {
    const res = await ctx.agent.post('/signup').send({ username: 'nopassword' });

    expect(res.status).toBe(400);
  });

  it('400 — rejects username shorter than 3 characters', async () => {
    const res = await ctx.agent
      .post('/signup')
      .send({ ...VALID_SIGNUP_BODY, username: 'ab' });

    expect(res.status).toBe(400);
  });
});

describe('POST /login', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await buildApp();
    ctx.repository.seed(
      seededUser('user-1', { username: 'alice', password: 'hashed:correctpass' }),
    );
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('200 — returns a token on valid credentials', async () => {
    const res = await ctx.agent
      .post('/login')
      .send({ username: 'alice', password: 'correctpass' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBe('token:user-1');
    expect(res.body.message).toMatch(/autenticado/i);
  });

  it('422 — rejects unknown username', async () => {
    const res = await ctx.agent
      .post('/login')
      .send({ username: 'nobody', password: 'any' });

    expect(res.status).toBe(422);
  });

  it('422 — rejects wrong password', async () => {
    const res = await ctx.agent
      .post('/login')
      .send({ username: 'alice', password: 'wrongpass' });

    expect(res.status).toBe(422);
  });

  it('400 — rejects body missing username', async () => {
    const res = await ctx.agent.post('/login').send({ password: 'only' });
    expect(res.status).toBe(400);
  });
});
