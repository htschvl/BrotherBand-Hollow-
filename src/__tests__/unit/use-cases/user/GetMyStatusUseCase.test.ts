import { describe, it, expect, beforeEach } from 'vitest';
import { GetMyStatusUseCase } from '../../../../application/use-cases/user/GetMyStatusUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('GetMyStatusUseCase', () => {
  let repository: MockUserRepository;
  let useCase: GetMyStatusUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new GetMyStatusUseCase(repository);
    repository.seed(makeMockUser({ id: 'user-1', status: 'living the dream' }));
  });

  it('returns the current status', async () => {
    const status = await useCase.execute('user-1');
    expect(status).toBe('living the dream');
  });

  it('throws 404 for nonexistent user', async () => {
    await expect(useCase.execute('ghost')).rejects.toMatchObject({ statusCode: 404 });
  });
});
