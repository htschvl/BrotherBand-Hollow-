import { describe, it, expect, beforeEach } from 'vitest';
import { GetMyInboxUseCase } from '../../../../application/use-cases/user/GetMyInboxUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('GetMyInboxUseCase', () => {
  let repository: MockUserRepository;
  let useCase: GetMyInboxUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new GetMyInboxUseCase(repository);
    repository.seed(
      makeMockUser({ id: 'user-1', inbox: ['hello from bob', 'hey from carol'] }),
    );
  });

  it('returns all inbox messages', async () => {
    const inbox = await useCase.execute('user-1');
    expect(inbox).toHaveLength(2);
    expect(inbox).toContain('hello from bob');
    expect(inbox).toContain('hey from carol');
  });

  it('returns empty array when inbox is empty', async () => {
    repository.seed(makeMockUser({ id: 'user-2', inbox: [] }));
    const inbox = await useCase.execute('user-2');
    expect(inbox).toHaveLength(0);
  });

  it('throws 404 for nonexistent user', async () => {
    await expect(useCase.execute('ghost')).rejects.toMatchObject({ statusCode: 404 });
  });
});
