import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { AppError } from '../../errors/AppError';

export interface CutBrotherbandInput {
  userId: string;
  brotherId: string;
}

export interface CutBrotherbandOutput {
  cutUsername: string;
}

export class CutBrotherbandUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(input: CutBrotherbandInput): Promise<CutBrotherbandOutput> {
    const { userId, brotherId } = input;

    const [user, brother] = await Promise.all([
      this.userRepository.findById(userId),
      this.userRepository.findById(brotherId),
    ]);

    if (!user) throw new AppError('User not found.', 404);
    if (!brother) throw new AppError('Brother not found.', 404);

    if (!user.brothers.includes(brotherId)) {
      throw new AppError('This user is not your brother.', 400);
    }

    await this.userRepository.removeBrother(userId, brotherId);
    await this.userRepository.removeBrother(brotherId, userId);

    return { cutUsername: brother.username };
  }
}
