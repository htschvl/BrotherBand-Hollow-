import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { AppError } from '../../errors/AppError';

export interface UpdateStatusInput {
  userId: string;
  status: string;
}

export class UpdateStatusUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(input: UpdateStatusInput): Promise<void> {
    const { userId, status } = input;

    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('User not found.', 404);

    await this.userRepository.updateStatus(userId, status);
  }
}
