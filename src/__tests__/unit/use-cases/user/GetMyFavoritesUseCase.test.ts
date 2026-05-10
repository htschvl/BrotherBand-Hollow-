import { describe, it, expect, beforeEach } from 'vitest';
import { GetMyFavoritesUseCase } from '../../../../application/use-cases/user/GetMyFavoritesUseCase';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('GetMyFavoritesUseCase', () => {
  let repository: MockUserRepository;
  let useCase: GetMyFavoritesUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new GetMyFavoritesUseCase(repository);
    repository.seed(
      makeMockUser({ id: 'user-1', favorites: ['jazz', 'rain', 'cats', 'poetry', 'tea'] }),
    );
  });

  it('returns exactly 5 favorites', async () => {
    const favorites = await useCase.execute('user-1');
    expect(favorites).toHaveLength(5);
    expect(favorites).toContain('jazz');
    expect(favorites).toContain('cats');
  });

  it('throws 404 for nonexistent user', async () => {
    await expect(useCase.execute('ghost')).rejects.toMatchObject({ statusCode: 404 });
  });
});
