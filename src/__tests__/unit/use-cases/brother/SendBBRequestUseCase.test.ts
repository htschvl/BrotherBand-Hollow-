import { describe, it, expect, beforeEach } from 'vitest';
import { SendBBRequestUseCase } from '../../../../application/use-cases/brother/SendBBRequestUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('SendBBRequestUseCase', () => {
  let repository: MockUserRepository;
  let useCase: SendBBRequestUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new SendBBRequestUseCase(repository);

    repository.seed(makeMockUser({ id: 'sender', username: 'alice', brothers: [], sentBBRequests: [] }));
    repository.seed(makeMockUser({ id: 'recipient', username: 'bob', brothers: [], receivedBBRequests: [] }));
  });

  it('adds the request to sender sentBBRequests and recipient receivedBBRequests', async () => {
    await useCase.execute({ senderId: 'sender', recipientId: 'recipient' });

    expect(repository.getStored('sender')?.sentBBRequests).toContain('recipient');
    expect(repository.getStored('recipient')?.receivedBBRequests).toContain('sender');
  });

  it('throws 400 when sending a request to yourself', async () => {
    await expect(
      useCase.execute({ senderId: 'sender', recipientId: 'sender' }),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('throws 406 when they are already brothers', async () => {
    repository.seed(makeMockUser({ id: 'sender', username: 'alice', brothers: ['recipient'] }));

    await expect(
      useCase.execute({ senderId: 'sender', recipientId: 'recipient' }),
    ).rejects.toMatchObject({ statusCode: 406 });
  });

  it('throws 406 when a request was already sent', async () => {
    repository.seed(
      makeMockUser({ id: 'recipient', username: 'bob', receivedBBRequests: ['sender'] }),
    );

    await expect(
      useCase.execute({ senderId: 'sender', recipientId: 'recipient' }),
    ).rejects.toMatchObject({ statusCode: 406 });
  });

  it('throws 406 when recipient already has 5 brothers', async () => {
    repository.seed(
      makeMockUser({ id: 'recipient', username: 'bob', brothers: ['b1', 'b2', 'b3', 'b4', 'b5'] }),
    );

    await expect(
      useCase.execute({ senderId: 'sender', recipientId: 'recipient' }),
    ).rejects.toMatchObject({ statusCode: 406 });
  });
});
