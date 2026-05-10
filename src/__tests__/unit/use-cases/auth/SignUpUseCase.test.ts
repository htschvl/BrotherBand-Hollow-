import { describe, it, expect, beforeEach } from 'vitest';
import { SignUpUseCase } from '../../../../application/use-cases/auth/SignUpUseCase';
import { AppError } from '../../../../application/errors/AppError';
import { MockUserRepository } from '../../mocks/MockUserRepository';
import { MockHashService } from '../../mocks/MockHashService';
import { makeMockUser } from '../../mocks/MockUserRepository';

const validInput = {
  username: 'alice',
  password: 'strongpass123',
  birthdate: '1998-05-20',
  secret: 'my-secret',
  status: 'feeling good',
  favorites: ['music', 'books', 'coffee', 'cats', 'rain'],
};

describe('SignUpUseCase', () => {
  let repository: MockUserRepository;
  let hashService: MockHashService;
  let useCase: SignUpUseCase;

  beforeEach(() => {
    repository = new MockUserRepository();
    hashService = new MockHashService();
    useCase = new SignUpUseCase(repository, hashService);
  });

  it('creates a user and returns it with a hashed password', async () => {
    const user = await useCase.execute(validInput);

    expect(user.username).toBe('alice');
    expect(user.password).toBe('hashed:strongpass123');
    expect(user.favorites).toHaveLength(5);
    expect(user.brothers).toEqual([]);
  });

  it('throws 409 when username is already taken', async () => {
    repository.seed(makeMockUser({ username: 'alice' }));

    await expect(useCase.execute(validInput)).rejects.toThrow(AppError);
    await expect(useCase.execute(validInput)).rejects.toMatchObject({ statusCode: 409 });
  });

  it('throws 422 when favorites list does not have exactly 5 items', async () => {
    const input = { ...validInput, favorites: ['music', 'books'] };

    await expect(useCase.execute(input)).rejects.toThrow(AppError);
    await expect(useCase.execute(input)).rejects.toMatchObject({ statusCode: 422 });
  });
});
