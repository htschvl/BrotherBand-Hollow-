import { User } from '../../../domain/entities/User';
import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { IHashService } from '../../../domain/services/IHashService';
import { AppError } from '../../errors/AppError';

export interface SignUpInput {
  username: string;
  password: string;
  birthdate: string;
  secret: string;
  status: string;
  favorites: string[];
}

export class SignUpUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly hashService: IHashService,
  ) {}

  async execute(input: SignUpInput): Promise<User> {
    const { username, password, birthdate, secret, status, favorites } = input;

    if (favorites.length !== 5) {
      throw new AppError('You must provide exactly 5 favorite things.', 422);
    }

    const existing = await this.userRepository.findByUsername(username);
    if (existing) {
      throw new AppError('Username already taken.', 409);
    }

    const hashedPassword = await this.hashService.hash(password);

    return this.userRepository.create({
      username,
      password: hashedPassword,
      birthdate,
      secret,
      status,
      favorites,
    });
  }
}
