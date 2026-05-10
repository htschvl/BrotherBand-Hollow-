import { describe, it, expect, beforeEach } from 'vitest';
import { SendMessageUseCase } from '../../../../application/use-cases/brother/SendMessageUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('SendMessageUseCase', () => {
  let repository: MockUserRepository;
  let useCase: SendMessageUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new SendMessageUseCase(repository);

    repository.seed(makeMockUser({ id: 'alice', username: 'alice', brothers: ['bob'] }));
    repository.seed(makeMockUser({ id: 'bob', username: 'bob', brothers: ['alice'] }));
  });

  it('adds the formatted message to sender outbox and recipient inbox', async () => {
    await useCase.execute({ senderId: 'alice', recipientId: 'bob', message: 'Hey there!' });

    const alice = repository.getStored('alice');
    const bob = repository.getStored('bob');

    expect(alice?.outbox).toContain('Hey there! from alice');
    expect(bob?.inbox).toContain('Hey there! from alice');
  });

  it('throws 406 when sender and recipient are not brothers', async () => {
    repository.seed(makeMockUser({ id: 'stranger', username: 'stranger', brothers: [] }));

    await expect(
      useCase.execute({ senderId: 'alice', recipientId: 'stranger', message: 'Hi!' }),
    ).rejects.toMatchObject({ statusCode: 406 });
  });

  it('throws 404 when recipient does not exist', async () => {
    await expect(
      useCase.execute({ senderId: 'alice', recipientId: 'ghost', message: 'Hi!' }),
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});
