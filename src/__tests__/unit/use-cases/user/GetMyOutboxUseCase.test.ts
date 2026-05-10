import { describe, it, expect, beforeEach } from 'vitest';
import { GetMyOutboxUseCase } from '../../../../application/use-cases/user/GetMyOutboxUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('GetMyOutboxUseCase', () => {
  let repository: MockUserRepository;
  let useCase: GetMyOutboxUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new GetMyOutboxUseCase(repository);
    repository.seed(
      makeMockUser({ id: 'user-1', outbox: ['hi bob from alice', 'sup carol from alice'] }),
    );
  });

  it('returns all outbox messages', async () => {
    const outbox = await useCase.execute('user-1');
    expect(outbox).toHaveLength(2);
    expect(outbox).toContain('hi bob from alice');
  });

  it('returns empty array when outbox is empty', async () => {
    repository.seed(makeMockUser({ id: 'user-2', outbox: [] }));
    const outbox = await useCase.execute('user-2');
    expect(outbox).toHaveLength(0);
  });

  it('throws 404 for nonexistent user', async () => {
    await expect(useCase.execute('ghost')).rejects.toMatchObject({ statusCode: 404 });
  });
});
