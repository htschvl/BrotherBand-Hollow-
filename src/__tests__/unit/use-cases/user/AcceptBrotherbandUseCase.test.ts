import { describe, it, expect, beforeEach } from 'vitest';
import { AcceptBrotherbandUseCase } from '../../../../application/use-cases/user/AcceptBrotherbandUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('AcceptBrotherbandUseCase', () => {
  let repository: MockUserRepository;
  let useCase: AcceptBrotherbandUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new AcceptBrotherbandUseCase(repository);

    repository.seed(
      makeMockUser({
        id: 'user-1',
        username: 'alice',
        secret: 'alice-secret',
        receivedBBRequests: ['user-2'],
        brothers: [],
      }),
    );
    repository.seed(
      makeMockUser({
        id: 'user-2',
        username: 'bob',
        secret: 'bob-secret',
        sentBBRequests: ['user-1'],
        brothers: [],
      }),
    );
  });

  it('adds both users as brothers', async () => {
    await useCase.execute({ userId: 'user-1', requesterId: 'user-2' });

    expect(repository.getStored('user-1')?.brothers).toContain('user-2');
    expect(repository.getStored('user-2')?.brothers).toContain('user-1');
  });

  it('removes the pending requests after acceptance', async () => {
    await useCase.execute({ userId: 'user-1', requesterId: 'user-2' });

    expect(repository.getStored('user-1')?.receivedBBRequests).not.toContain('user-2');
    expect(repository.getStored('user-2')?.sentBBRequests).not.toContain('user-1');
  });

  it("sends the acceptor's secret to the requester's inbox", async () => {
    await useCase.execute({ userId: 'user-1', requesterId: 'user-2' });

    const bobInbox = repository.getStored('user-2')?.inbox ?? [];
    expect(bobInbox.some((msg) => msg.includes("alice's secret is: alice-secret"))).toBe(true);
  });

  it("returns the requester's secret", async () => {
    const result = await useCase.execute({ userId: 'user-1', requesterId: 'user-2' });

    expect(result.requesterSecret).toBe('bob-secret');
  });

  it('throws 400 when there is no pending request from that user', async () => {
    await expect(
      useCase.execute({ userId: 'user-1', requesterId: 'user-99' }),
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  it('throws 400 when acceptor already has 5 brothers', async () => {
    repository.seed(
      makeMockUser({
        id: 'full-user',
        username: 'full',
        receivedBBRequests: ['user-2'],
        brothers: ['b1', 'b2', 'b3', 'b4', 'b5'],
      }),
    );

    await expect(
      useCase.execute({ userId: 'full-user', requesterId: 'user-2' }),
    ).rejects.toMatchObject({ statusCode: 400 });
  });
});
