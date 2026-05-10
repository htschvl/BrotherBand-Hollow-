import argon2 from 'argon2';
import { IHashService } from '../../domain/services/IHashService';

export class Argon2HashService implements IHashService {
  async hash(plain: string): Promise<string> {
    return argon2.hash(plain);
  }

  async compare(plain: string, hashed: string): Promise<boolean> {
    return argon2.verify(hashed, plain);
  }
}
