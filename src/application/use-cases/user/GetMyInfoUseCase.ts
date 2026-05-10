import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { AppError } from '../../errors/AppError';
import { formatDate, calculateAge } from '../../utils/dateUtils';

export interface MyInfoOutput {
  name: string;
  born: string;
  age: number;
  secret: string;
  status: string;
  favorites: string[];
  brothers: string[];
  registeredIn: string;
}

export class GetMyInfoUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(userId: string): Promise<MyInfoOutput> {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('User not found.', 404);

    return {
      name: user.username,
      born: formatDate(user.birthdate),
      age: calculateAge(user.birthdate),
      secret: user.secret,
      status: user.status,
      favorites: user.favorites,
      brothers: user.brothers,
      registeredIn: formatDate(user.registeredIn),
    };
  }
}
