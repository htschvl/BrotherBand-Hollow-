import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { AppError } from '../../errors/AppError';
import { formatDate, calculateAge } from '../../utils/dateUtils';

export interface StrangerInfoOutput {
  type: 'stranger';
  name: string;
  registeredIn: string;
}

export interface BrotherInfoOutput {
  type: 'brother';
  name: string;
  id: string;
  born: string;
  age: number;
  secret: string;
  status: string;
  favorites: string[];
  brothers: string[];
  registeredIn: string;
}

export type GetBrotherInfoOutput = StrangerInfoOutput | BrotherInfoOutput;

export class GetBrotherInfoUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(requesterId: string, targetId: string): Promise<GetBrotherInfoOutput> {
    const [requester, target] = await Promise.all([
      this.userRepository.findById(requesterId),
      this.userRepository.findById(targetId),
    ]);

    if (!requester) throw new AppError('User not found.', 404);
    if (!target) throw new AppError('Target user not found.', 404);

    if (requester.brothers.includes(targetId)) {
      return {
        type: 'brother',
        name: target.username,
        id: target.id,
        born: formatDate(target.birthdate),
        age: calculateAge(target.birthdate),
        secret: target.secret,
        status: target.status,
        favorites: target.favorites,
        brothers: target.brothers,
        registeredIn: formatDate(target.registeredIn),
      };
    }

    return {
      type: 'stranger',
      name: target.username,
      registeredIn: formatDate(target.registeredIn),
    };
  }
}
