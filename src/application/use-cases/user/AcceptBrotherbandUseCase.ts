import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { AppError } from '../../errors/AppError';

export interface AcceptBrotherbandInput {
  userId: string;
  requesterId: string;
}

export interface AcceptBrotherbandOutput {
  requesterSecret: string;
}

export class AcceptBrotherbandUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(input: AcceptBrotherbandInput): Promise<AcceptBrotherbandOutput> {
    const { userId, requesterId } = input;

    const [user, requester] = await Promise.all([
      this.userRepository.findById(userId),
      this.userRepository.findById(requesterId),
    ]);

    if (!user) throw new AppError('User not found.', 404);
    if (!requester) throw new AppError('Requester not found.', 404);

    if (!user.receivedBBRequests.includes(requesterId)) {
      throw new AppError('No pending brotherband request from this user.', 400);
    }

    if (user.brothers.length >= 5) {
      throw new AppError('You already have 5 brothers. Cut one before adding another.', 400);
    }

    await this.userRepository.addBrother(userId, requesterId);
    await this.userRepository.addBrother(requesterId, userId);

    await this.userRepository.removeReceivedBBRequest(userId, requesterId);
    await this.userRepository.removeSentBBRequest(requesterId, userId);

    const acceptorSecret = `${user.username}'s secret is: ${user.secret}`;
    await this.userRepository.addToInbox(requesterId, acceptorSecret);

    return { requesterSecret: requester.secret };
  }
}
