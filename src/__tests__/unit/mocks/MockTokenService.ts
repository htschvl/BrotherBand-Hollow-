import { ITokenService, TokenPayload } from '../../../domain/services/ITokenService';
import { AppError } from '../../../application/errors/AppError';

export class MockTokenService implements ITokenService {
  sign(payload: TokenPayload): string {
    return `token:${payload.id}`;
  }

  verify(token: string): TokenPayload {
    if (!token.startsWith('token:')) throw new AppError('Invalid token.', 401);
    return { id: token.replace('token:', '') };
  }
}
