import { describe, it, expect, beforeEach } from 'vitest';
import { CutBrotherbandUseCase } from '../../../../application/use-cases/user/CutBrotherbandUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('CutBrotherbandUseCase', () => {
  let repository: MockUserRepository;
  let useCase: CutBrotherbandUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new CutBrotherbandUseCase(repository);

    repository.seed(makeMockUser({ id: 'user-1', username: 'alice', brothers: ['user-2'] }));
    repository.seed(makeMockUser({ id: 'user-2', username: 'bob', brothers: ['user-1'] }));
  });

  it('removes both users from each other brothers list', async () => {
    await useCase.execute({ userId: 'user-1', brotherId: 'user-2' });

    expect(repository.getStored('user-1')?.brothers).not.toContain('user-2');
    expect(repository.getStored('user-2')?.brothers).not.toContain('user-1');
  });

  it('returns the username of the cut brother', async () => {
    const result = await useCase.execute({ userId: 'user-1', brotherId: 'user-2' });

    expect(result.cutUsername).toBe('bob');
  });

  it('throws 400 when the target is not in the brothers list', async () => {
    repository.seed(makeMockUser({ id: 'stranger', username: 'stranger' }));

    await expect(
      useCase.execute({ userId: 'user-1', brotherId: 'stranger' }),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('throws 404 when the brother user does not exist', async () => {
    await expect(
      useCase.execute({ userId: 'user-1', brotherId: 'ghost-id' }),
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});
