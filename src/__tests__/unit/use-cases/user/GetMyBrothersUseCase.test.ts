import { describe, it, expect, beforeEach } from 'vitest';
import { GetMyBrothersUseCase } from '../../../../application/use-cases/user/GetMyBrothersUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('GetMyBrothersUseCase', () => {
  let repository: MockUserRepository;
  let useCase: GetMyBrothersUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new GetMyBrothersUseCase(repository);

    repository.seed(makeMockUser({ id: 'alice', username: 'alice', brothers: ['bob', 'carol'] }));
    repository.seed(makeMockUser({ id: 'bob', username: 'bob', brothers: ['alice'] }));
    repository.seed(makeMockUser({ id: 'carol', username: 'carol', brothers: ['alice'] }));
  });

  it('returns a summary list of all brothers', async () => {
    const brothers = await useCase.execute('alice');

    expect(brothers).toHaveLength(2);
    expect(brothers.map((b) => b.name)).toContain('bob');
    expect(brothers.map((b) => b.name)).toContain('carol');
  });

  it('returns id and name for each brother', async () => {
    const brothers = await useCase.execute('alice');
    for (const b of brothers) {
      expect(b.id).toBeTruthy();
      expect(b.name).toBeTruthy();
    }
  });

  it('returns empty array when user has no brothers', async () => {
    repository.seed(makeMockUser({ id: 'loner', username: 'loner', brothers: [] }));
    const brothers = await useCase.execute('loner');
    expect(brothers).toHaveLength(0);
  });

  it('skips brothers whose accounts no longer exist', async () => {
    repository.seed(makeMockUser({ id: 'ghost-user', username: 'ghost', brothers: ['deleted-id'] }));
    const brothers = await useCase.execute('ghost-user');
    expect(brothers).toHaveLength(0);
  });

  it('throws 404 when user does not exist', async () => {
    await expect(useCase.execute('nonexistent')).rejects.toMatchObject({ statusCode: 404 });
  });
});
