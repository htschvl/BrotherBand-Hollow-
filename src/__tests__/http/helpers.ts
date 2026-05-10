import { FastifyInstance } from 'fastify';
import supertest from 'supertest';
import { createApp } from '../../app';
import { MockUserRepository, makeMockUser } from '../unit/mocks/MockUserRepository';
import { MockHashService } from '../unit/mocks/MockHashService';
import { MockTokenService } from '../unit/mocks/MockTokenService';

export interface TestContext {
  app: FastifyInstance;
  agent: ReturnType<typeof supertest>;
  repository: MockUserRepository;
  tokenService: MockTokenService;
}

export async function buildApp(repository?: MockUserRepository): Promise<TestContext> {
  const repo = repository ?? new MockUserRepository();
  const hashService = new MockHashService();
  const tokenService = new MockTokenService();

  const app = createApp({ userRepository: repo, hashService, tokenService });
  await app.ready();

  return { app, agent: supertest(app.server), repository: repo, tokenService };
}

export function authHeader(userId: string): string {
  return `Bearer token:${userId}`;
}

export const VALID_SIGNUP_BODY = {
  username: 'alice',
  password: 'strongpass123',
  birthdate: '1998-05-20',
  secret: 'mysecret',
  status: 'doing fine',
  favorites: ['music', 'books', 'coffee', 'cats', 'rain'],
};

export function seededUser(id: string, overrides: Parameters<typeof makeMockUser>[0] = {}) {
  return makeMockUser({ id, ...overrides });
}
