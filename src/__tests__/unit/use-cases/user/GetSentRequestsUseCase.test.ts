import { describe, it, expect, beforeEach } from 'vitest';
import { GetSentRequestsUseCase } from '../../../../application/use-cases/user/GetSentRequestsUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('GetSentRequestsUseCase', () => {
  let repository: MockUserRepository;
  let useCase: GetSentRequestsUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new GetSentRequestsUseCase(repository);
    repository.seed(
      makeMockUser({ id: 'user-1', sentBBRequests: ['target-x', 'target-y'] }),
    );
  });

  it('returns all sent brotherband requests', async () => {
    const requests = await useCase.execute('user-1');
    expect(requests).toHaveLength(2);
    expect(requests).toContain('target-x');
    expect(requests).toContain('target-y');
  });

  it('returns empty array when no pending sent requests', async () => {
    repository.seed(makeMockUser({ id: 'user-2', sentBBRequests: [] }));
    const requests = await useCase.execute('user-2');
    expect(requests).toHaveLength(0);
  });

  it('throws 404 for nonexistent user', async () => {
    await expect(useCase.execute('ghost')).rejects.toMatchObject({ statusCode: 404 });
  });
});
