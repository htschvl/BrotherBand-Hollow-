import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { AppError } from '../../errors/AppError';

export interface SendMessageInput {
  senderId: string;
  recipientId: string;
  message: string;
}

export class SendMessageUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(input: SendMessageInput): Promise<void> {
    const { senderId, recipientId, message } = input;

    const [sender, recipient] = await Promise.all([
      this.userRepository.findById(senderId),
      this.userRepository.findById(recipientId),
    ]);

    if (!sender) throw new AppError('User not found.', 404);
    if (!recipient) throw new AppError('Recipient not found.', 404);

    if (!sender.brothers.includes(recipientId)) {
      throw new AppError('You can only send messages to your brothers.', 406);
    }

    const formatted = `${message} from ${sender.username}`;
    await this.userRepository.addToOutbox(senderId, formatted);
    await this.userRepository.addToInbox(recipientId, formatted);
  }
}
