import { describe, it, expect, beforeEach } from 'vitest';
import { UpdateStatusUseCase } from '../../../../application/use-cases/user/UpdateStatusUseCase';
import { AppError } from '../../../../application/errors/AppError';
import { MockUserRepository, makeMockUser } from '../../mocks/MockUserRepository';

describe('UpdateStatusUseCase', () => {
  let repository: MockUserRepository;
  let useCase: UpdateStatusUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    useCase = new UpdateStatusUseCase(repository);
    repository.seed(makeMockUser({ id: 'user-1', status: 'old status' }));
  });

  it('updates the user status successfully', async () => {
    await useCase.execute({ userId: 'user-1', status: 'new status' });

    const updated = repository.getStored('user-1');
    expect(updated?.status).toBe('new status');
  });

  it('throws 404 when user does not exist', async () => {
    await expect(
      useCase.execute({ userId: 'nonexistent', status: 'hello' }),
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  it('throws AppError', async () => {
    await expect(
      useCase.execute({ userId: 'nonexistent', status: 'hello' }),
    ).rejects.toBeInstanceOf(AppError);
  });
});
