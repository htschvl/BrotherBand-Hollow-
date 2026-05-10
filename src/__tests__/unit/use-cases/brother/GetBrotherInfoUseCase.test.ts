import { describe, it, expect, beforeEach } from 'vitest';
import { GetBrotherInfoUseCase } from '../../../../application/use-cases/brother/GetBrotherInfoUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('GetBrotherInfoUseCase', () => {
  let repository: MockUserRepository;
  let useCase: GetBrotherInfoUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new GetBrotherInfoUseCase(repository);

    repository.seed(
      makeMockUser({
        id: 'alice',
        username: 'alice',
        brothers: ['bob'],
        birthdate: '1998-06-15',
        secret: 'alice-secret',
        status: 'doing well',
        favorites: ['a', 'b', 'c', 'd', 'e'],
      }),
    );
    repository.seed(
      makeMockUser({
        id: 'bob',
        username: 'bob',
        brothers: ['alice'],
        birthdate: '1995-03-10',
      }),
    );
    repository.seed(makeMockUser({ id: 'stranger', username: 'carol', brothers: [] }));
  });

  it('returns full profile when requester and target are brothers', async () => {
    const result = await useCase.execute('alice', 'bob');

    expect(result.type).toBe('brother');
    if (result.type === 'brother') {
      expect(result.name).toBe('bob');
      expect(result.secret).toBeDefined();
      expect(result.age).toBeTypeOf('number');
    }
  });

  it('returns limited profile when requester and target are strangers', async () => {
    const result = await useCase.execute('alice', 'stranger');

    expect(result.type).toBe('stranger');
    if (result.type === 'stranger') {
      expect(result.name).toBe('carol');
      expect('secret' in result).toBe(false);
      expect('favorites' in result).toBe(false);
    }
  });

  it('throws 404 when requester does not exist', async () => {
    await expect(useCase.execute('ghost', 'bob')).rejects.toMatchObject({ statusCode: 404 });
  });

  it('throws 404 when target does not exist', async () => {
    await expect(useCase.execute('alice', 'ghost')).rejects.toMatchObject({ statusCode: 404 });
  });
});
