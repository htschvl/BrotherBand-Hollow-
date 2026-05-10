import { describe, it, expect, beforeEach } from 'vitest';
import { GetMyIdUseCase } from '../../../../application/use-cases/user/GetMyIdUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('GetMyIdUseCase', () => {
  let repository: MockUserRepository;
  let useCase: GetMyIdUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new GetMyIdUseCase(repository);
    repository.seed(makeMockUser({ id: 'user-abc' }));
  });

  it('returns the user id', async () => {
    const id = await useCase.execute('user-abc');
    expect(id).toBe('user-abc');
  });

  it('throws 404 for nonexistent user', async () => {
    await expect(useCase.execute('ghost')).rejects.toMatchObject({ statusCode: 404 });
  });
});
