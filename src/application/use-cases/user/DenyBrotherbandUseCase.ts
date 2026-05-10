import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { AppError } from '../../errors/AppError';

export interface DenyBrotherbandInput {
  userId: string;
  requesterId: string;
}

export class DenyBrotherbandUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(input: DenyBrotherbandInput): Promise<void> {
    const { userId, requesterId } = input;

    const [user, requester] = await Promise.all([
      this.userRepository.findById(userId),
      this.userRepository.findById(requesterId),
    ]);

    if (!user) throw new AppError('User not found.', 404);
    if (!requester) throw new AppError('Requester not found.', 404);

    await this.userRepository.removeReceivedBBRequest(userId, requesterId);
    await this.userRepository.removeSentBBRequest(requesterId, userId);
  }
}
