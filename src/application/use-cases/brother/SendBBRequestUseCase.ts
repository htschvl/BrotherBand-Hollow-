import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { AppError } from '../../errors/AppError';

export interface SendBBRequestInput {
  senderId: string;
  recipientId: string;
}

export class SendBBRequestUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(input: SendBBRequestInput): Promise<void> {
    const { senderId, recipientId } = input;

    if (senderId === recipientId) {
      throw new AppError('You cannot send a brotherband request to yourself.', 400);
    }

    const [sender, recipient] = await Promise.all([
      this.userRepository.findById(senderId),
      this.userRepository.findById(recipientId),
    ]);

    if (!sender) throw new AppError('User not found.', 404);
    if (!recipient) throw new AppError('Recipient not found.', 404);

    if (sender.brothers.includes(recipientId) || recipient.brothers.includes(senderId)) {
      throw new AppError('You both are already brothers.', 406);
    }

    if (recipient.receivedBBRequests.includes(senderId)) {
      throw new AppError("You've already sent a brotherband request to this user.", 406);
    }

    if (recipient.brothers.length >= 5) {
      throw new AppError('This user already has 5 brothers and cannot receive more requests.', 406);
    }

    await this.userRepository.addSentBBRequest(senderId, recipientId);
    await this.userRepository.addReceivedBBRequest(recipientId, senderId);
  }
}
