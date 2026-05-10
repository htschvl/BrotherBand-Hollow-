import { User } from '../entities/User';

export interface CreateUserData {
  username: string;
  password: string;
  birthdate: string;
  secret: string;
  status: string;
  favorites: string[];
}

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  create(data: CreateUserData): Promise<User>;
  updateStatus(userId: string, status: string): Promise<void>;
  addBrother(userId: string, brotherId: string): Promise<void>;
  removeBrother(userId: string, brotherId: string): Promise<void>;
  addSentBBRequest(userId: string, targetId: string): Promise<void>;
  removeSentBBRequest(userId: string, targetId: string): Promise<void>;
  addReceivedBBRequest(userId: string, senderId: string): Promise<void>;
  removeReceivedBBRequest(userId: string, senderId: string): Promise<void>;
  addToInbox(userId: string, message: string): Promise<void>;
  addToOutbox(userId: string, message: string): Promise<void>;
}
