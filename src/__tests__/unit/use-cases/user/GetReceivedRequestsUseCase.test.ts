import { describe, it, expect, beforeEach } from 'vitest';
import { GetReceivedRequestsUseCase } from '../../../../application/use-cases/user/GetReceivedRequestsUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('GetReceivedRequestsUseCase', () => {
  let repository: MockUserRepository;
  let useCase: GetReceivedRequestsUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new GetReceivedRequestsUseCase(repository);
    repository.seed(
      makeMockUser({ id: 'user-1', receivedBBRequests: ['sender-a', 'sender-b'] }),
    );
  });

  it('returns all received brotherband requests', async () => {
    const requests = await useCase.execute('user-1');
    expect(requests).toHaveLength(2);
    expect(requests).toContain('sender-a');
    expect(requests).toContain('sender-b');
  });

  it('returns empty array when no pending requests', async () => {
    repository.seed(makeMockUser({ id: 'user-2', receivedBBRequests: [] }));
    const requests = await useCase.execute('user-2');
    expect(requests).toHaveLength(0);
  });

  it('throws 404 for nonexistent user', async () => {
    await expect(useCase.execute('ghost')).rejects.toMatchObject({ statusCode: 404 });
  });
});
