import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { AppError } from '../../errors/AppError';

export class GetReceivedRequestsUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(userId: string): Promise<string[]> {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('User not found.', 404);
    return user.receivedBBRequests;
  }
}
