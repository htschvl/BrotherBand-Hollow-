import { describe, it, expect, beforeEach } from 'vitest';
import { GetMyInfoUseCase } from '../../../../application/use-cases/user/GetMyInfoUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('GetMyInfoUseCase', () => {
  let repository: MockUserRepository;
  let useCase: GetMyInfoUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new GetMyInfoUseCase(repository);
    repository.seed(
      makeMockUser({
        id: 'user-1',
        username: 'alice',
        birthdate: '1998-05-20',
        secret: 'mysecret',
        status: 'doing fine',
        favorites: ['a', 'b', 'c', 'd', 'e'],
        brothers: ['brother-1'],
      }),
    );
  });

  it('returns formatted user info', async () => {
    const info = await useCase.execute('user-1');

    expect(info.name).toBe('alice');
    expect(info.secret).toBe('mysecret');
    expect(info.status).toBe('doing fine');
    expect(info.favorites).toHaveLength(5);
    expect(info.age).toBeTypeOf('number');
    expect(info.age).toBeGreaterThan(0);
    expect(info.born).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    expect(info.registeredIn).toMatch(/\d{2}\/\d{2}\/\d{4}/);
  });

  it('returns brothers array', async () => {
    const info = await useCase.execute('user-1');
    expect(info.brothers).toContain('brother-1');
  });

  it('throws 404 when user does not exist', async () => {
    await expect(useCase.execute('nonexistent')).rejects.toMatchObject({ statusCode: 404 });
  });
});
