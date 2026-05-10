import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { AppError } from '../../errors/AppError';

export interface BrotherSummary {
  id: string;
  name: string;
}

export class GetMyBrothersUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(userId: string): Promise<BrotherSummary[]> {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('User not found.', 404);

    const brothers = await Promise.all(
      user.brothers.map(async (brotherId) => {
        const brother = await this.userRepository.findById(brotherId);
        if (!brother) return null;
        return { id: brother.id, name: brother.username };
      }),
    );

    return brothers.filter((b): b is BrotherSummary => b !== null);
  }
}
