import { User } from '../../../domain/entities/User';
import { CreateUserData, IUserRepository } from '../../../domain/repositories/IUserRepository';

export function makeMockUser(overrides: Partial<User> = {}): User {
  return {
    id: 'user-id-1',
    username: 'testuser',
    password: 'hashed-password',
    birthdate: '2000-01-15',
    secret: 'mysecret',
    status: 'doing fine',
    favorites: ['music', 'books', 'coffee', 'cats', 'rain'],
    brothers: [],
    inbox: [],
    outbox: [],
    receivedBBRequests: [],
    sentBBRequests: [],
    registeredIn: new Date('2024-01-01'),
    ...overrides,
  };
}

export class MockUserRepository implements IUserRepository {
  private store: Map<string, User> = new Map();

  seed(user: User): void {
    this.store.set(user.id, { ...user });
  }

  async findById(id: string): Promise<User | null> {
    return this.store.get(id) ?? null;
  }

  async findByUsername(username: string): Promise<User | null> {
    for (const user of this.store.values()) {
      if (user.username === username) return { ...user };
    }
    return null;
  }

  async create(data: CreateUserData): Promise<User> {
    const user: User = {
      id: `generated-id-${this.store.size + 1}`,
      ...data,
      brothers: [],
      inbox: [],
      outbox: [],
      receivedBBRequests: [],
      sentBBRequests: [],
      registeredIn: new Date(),
    };
    this.store.set(user.id, user);
    return { ...user };
  }

  async updateStatus(userId: string, status: string): Promise<void> {
    const user = this.store.get(userId);
    if (user) this.store.set(userId, { ...user, status });
  }

  async addBrother(userId: string, brotherId: string): Promise<void> {
    const user = this.store.get(userId);
    if (user && !user.brothers.includes(brotherId)) {
      this.store.set(userId, { ...user, brothers: [...user.brothers, brotherId] });
    }
  }

  async removeBrother(userId: string, brotherId: string): Promise<void> {
    const user = this.store.get(userId);
    if (user) {
      this.store.set(userId, { ...user, brothers: user.brothers.filter((id) => id !== brotherId) });
    }
  }

  async addSentBBRequest(userId: string, targetId: string): Promise<void> {
    const user = this.store.get(userId);
    if (user && !user.sentBBRequests.includes(targetId)) {
      this.store.set(userId, { ...user, sentBBRequests: [...user.sentBBRequests, targetId] });
    }
  }

  async removeSentBBRequest(userId: string, targetId: string): Promise<void> {
    const user = this.store.get(userId);
    if (user) {
      this.store.set(userId, {
        ...user,
        sentBBRequests: user.sentBBRequests.filter((id) => id !== targetId),
      });
    }
  }

  async addReceivedBBRequest(userId: string, senderId: string): Promise<void> {
    const user = this.store.get(userId);
    if (user && !user.receivedBBRequests.includes(senderId)) {
      this.store.set(userId, { ...user, receivedBBRequests: [...user.receivedBBRequests, senderId] });
    }
  }

  async removeReceivedBBRequest(userId: string, senderId: string): Promise<void> {
    const user = this.store.get(userId);
    if (user) {
      this.store.set(userId, {
        ...user,
        receivedBBRequests: user.receivedBBRequests.filter((id) => id !== senderId),
      });
    }
  }

  async addToInbox(userId: string, message: string): Promise<void> {
    const user = this.store.get(userId);
    if (user) this.store.set(userId, { ...user, inbox: [...user.inbox, message] });
  }

  async addToOutbox(userId: string, message: string): Promise<void> {
    const user = this.store.get(userId);
    if (user) this.store.set(userId, { ...user, outbox: [...user.outbox, message] });
  }

  getStored(id: string): User | undefined {
    const user = this.store.get(id);
    return user ? { ...user } : undefined;
  }
}
