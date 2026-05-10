import { describe, it, expect, beforeEach } from 'vitest';
import { DenyBrotherbandUseCase } from '../../../../application/use-cases/user/DenyBrotherbandUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('DenyBrotherbandUseCase', () => {
  let repository: MockUserRepository;
  let useCase: DenyBrotherbandUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new DenyBrotherbandUseCase(repository);

    repository.seed(
      makeMockUser({ id: 'alice', username: 'alice', receivedBBRequests: ['bob'] }),
    );
    repository.seed(
      makeMockUser({ id: 'bob', username: 'bob', sentBBRequests: ['alice'] }),
    );
  });

  it('removes the request from both sides', async () => {
    await useCase.execute({ userId: 'alice', requesterId: 'bob' });

    expect(repository.getStored('alice')?.receivedBBRequests).not.toContain('bob');
    expect(repository.getStored('bob')?.sentBBRequests).not.toContain('alice');
  });

  it('does not make them brothers', async () => {
    await useCase.execute({ userId: 'alice', requesterId: 'bob' });

    expect(repository.getStored('alice')?.brothers).not.toContain('bob');
    expect(repository.getStored('bob')?.brothers).not.toContain('alice');
  });

  it('throws 404 when the user does not exist', async () => {
    await expect(
      useCase.execute({ userId: 'ghost', requesterId: 'bob' }),
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  it('throws 404 when the requester does not exist', async () => {
    await expect(
      useCase.execute({ userId: 'alice', requesterId: 'ghost' }),
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});
