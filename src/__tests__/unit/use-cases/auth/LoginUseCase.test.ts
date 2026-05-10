import { describe, it, expect, beforeEach } from 'vitest';
import { LoginUseCase } from '../../../../application/use-cases/auth/LoginUseCase';
import { AppError } from '../../../../application/errors/AppError';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';
import { MockHashService } from '../../mocks/MockHashService';
import { MockTokenService } from '../../mocks/MockTokenService';

describe('LoginUseCase', () => {
  let repository: MockUserRepository;
  let hashService: MockHashService;
  let tokenService: MockTokenService;
  let useCase: LoginUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    hashService = new MockHashService();
    tokenService = new MockTokenService();
    useCase = new LoginUseCase(repository, hashService, tokenService);

    repository.seed(
      makeMockUser({ id: 'user-1', username: 'alice', password: 'hashed:correctpass' }),
    );
  });

  it('returns a token on valid credentials', async () => {
    const result = await useCase.execute({ username: 'alice', password: 'correctpass' });

    expect(result.token).toBe('token:user-1');
  });

  it('throws 422 when user is not found', async () => {
    await expect(useCase.execute({ username: 'unknown', password: 'any' })).rejects.toMatchObject({
      statusCode: 422,
    });
  });

  it('throws 422 when password does not match', async () => {
    await expect(
      useCase.execute({ username: 'alice', password: 'wrongpass' }),
    ).rejects.toMatchObject({ statusCode: 422 });
  });
});
