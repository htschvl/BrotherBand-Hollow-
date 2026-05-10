import mongoose from 'mongoose';
import { User } from '../../domain/entities/User';
import { CreateUserData, IUserRepository } from '../../domain/repositories/IUserRepository';
import { UserDocument, UserModel } from '../models/UserModel';

function toEntity(doc: UserDocument): User {
  return {
    id: doc._id.toString(),
    username: doc.username,
    password: doc.password,
    birthdate: doc.birthdate,
    secret: doc.secret,
    status: doc.status,
    favorites: doc.favorites,
    brothers: doc.brothers.map((id) => id.toString()),
    inbox: doc.inbox,
    outbox: doc.outbox,
    receivedBBRequests: doc.receivedBBRequests.map((id) => id.toString()),
    sentBBRequests: doc.sentBBRequests.map((id) => id.toString()),
    registeredIn: doc.registeredIn,
  };
}

export class MongoUserRepository implements IUserRepository {
  async findById(id: string): Promise<User | null> {
    const doc = await UserModel.findById(id);
    return doc ? toEntity(doc) : null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const doc = await UserModel.findOne({ username });
    return doc ? toEntity(doc) : null;
  }

  async create(data: CreateUserData): Promise<User> {
    const doc = await UserModel.create(data);
    return toEntity(doc);
  }

  async updateStatus(userId: string, status: string): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, { status });
  }

  async addBrother(userId: string, brotherId: string): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, {
      $addToSet: { brothers: new mongoose.Types.ObjectId(brotherId) },
    });
  }

  async removeBrother(userId: string, brotherId: string): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, {
      $pull: { brothers: new mongoose.Types.ObjectId(brotherId) },
    });
  }

  async addSentBBRequest(userId: string, targetId: string): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, {
      $addToSet: { sentBBRequests: new mongoose.Types.ObjectId(targetId) },
    });
  }

  async removeSentBBRequest(userId: string, targetId: string): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, {
      $pull: { sentBBRequests: new mongoose.Types.ObjectId(targetId) },
    });
  }

  async addReceivedBBRequest(userId: string, senderId: string): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, {
      $addToSet: { receivedBBRequests: new mongoose.Types.ObjectId(senderId) },
    });
  }

  async removeReceivedBBRequest(userId: string, senderId: string): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, {
      $pull: { receivedBBRequests: new mongoose.Types.ObjectId(senderId) },
    });
  }

  async addToInbox(userId: string, message: string): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, {
      $addToSet: { inbox: message },
    });
  }

  async addToOutbox(userId: string, message: string): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, {
      $addToSet: { outbox: message },
    });
  }
}
