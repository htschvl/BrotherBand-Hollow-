import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { IHashService } from '../../../domain/services/IHashService';
import { ITokenService } from '../../../domain/services/ITokenService';
import { AppError } from '../../errors/AppError';

export interface LoginInput {
  username: string;
  password: string;
}

export interface LoginOutput {
  token: string;
}

export class LoginUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly hashService: IHashService,
    private readonly tokenService: ITokenService,
  ) {}

  async execute(input: LoginInput): Promise<LoginOutput> {
    const { username, password } = input;

    const user = await this.userRepository.findByUsername(username);
    if (!user) {
      throw new AppError('Usuário não encontrado.', 422);
    }

    const passwordMatch = await this.hashService.compare(password, user.password);
    if (!passwordMatch) {
      throw new AppError('Senha incorreta.', 422);
    }

    const token = this.tokenService.sign({ id: user.id });

    return { token };
  }
}
