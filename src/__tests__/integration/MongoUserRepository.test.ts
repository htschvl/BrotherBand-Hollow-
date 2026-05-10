import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { MongoUserRepository } from '../../infrastructure/repositories/MongoUserRepository';
import { UserModel } from '../../infrastructure/models/UserModel';

let mongod: MongoMemoryServer;
let repository: MongoUserRepository;

const baseData = {
  username: 'alice',
  password: 'hashed-password',
  birthdate: '1998-05-20',
  secret: 'mysecret',
  status: 'doing fine',
  favorites: ['music', 'books', 'coffee', 'cats', 'rain'],
};

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  repository = new MongoUserRepository();
});

afterEach(async () => {
  await UserModel.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe('MongoUserRepository.create', () => {
  it('persists a new user and returns the mapped entity', async () => {
    const user = await repository.create(baseData);

    expect(user.id).toBeTruthy();
    expect(user.username).toBe('alice');
    expect(user.brothers).toEqual([]);
    expect(user.inbox).toEqual([]);
    expect(user.registeredIn).toBeInstanceOf(Date);
  });

  it('throws when username is duplicated', async () => {
    await repository.create(baseData);
    await expect(repository.create(baseData)).rejects.toThrow();
  });
});

describe('MongoUserRepository.findById', () => {
  it('returns the user when it exists', async () => {
    const created = await repository.create(baseData);
    const found = await repository.findById(created.id);

    expect(found).not.toBeNull();
    expect(found?.username).toBe('alice');
  });

  it('returns null for a nonexistent id', async () => {
    const found = await repository.findById(new mongoose.Types.ObjectId().toString());
    expect(found).toBeNull();
  });
});

describe('MongoUserRepository.findByUsername', () => {
  it('returns the user matching the username', async () => {
    await repository.create(baseData);
    const found = await repository.findByUsername('alice');

    expect(found?.username).toBe('alice');
  });

  it('returns null when username does not exist', async () => {
    const found = await repository.findByUsername('ghost');
    expect(found).toBeNull();
  });
});

describe('MongoUserRepository.updateStatus', () => {
  it('changes the status field', async () => {
    const user = await repository.create(baseData);
    await repository.updateStatus(user.id, 'updated status');

    const found = await repository.findById(user.id);
    expect(found?.status).toBe('updated status');
  });
});

describe('MongoUserRepository — brothers', () => {
  it('addBrother and removeBrother work symmetrically', async () => {
    const alice = await repository.create(baseData);
    const bob = await repository.create({ ...baseData, username: 'bob' });

    await repository.addBrother(alice.id, bob.id);
    let found = await repository.findById(alice.id);
    expect(found?.brothers).toContain(bob.id);

    await repository.removeBrother(alice.id, bob.id);
    found = await repository.findById(alice.id);
    expect(found?.brothers).not.toContain(bob.id);
  });

  it('addBrother is idempotent — no duplicates', async () => {
    const alice = await repository.create(baseData);
    const bob = await repository.create({ ...baseData, username: 'bob' });

    await repository.addBrother(alice.id, bob.id);
    await repository.addBrother(alice.id, bob.id);

    const found = await repository.findById(alice.id);
    expect(found?.brothers.filter((id) => id === bob.id)).toHaveLength(1);
  });
});

describe('MongoUserRepository — BB requests', () => {
  it('addSentBBRequest and removeSentBBRequest update correctly', async () => {
    const alice = await repository.create(baseData);
    const bob = await repository.create({ ...baseData, username: 'bob' });

    await repository.addSentBBRequest(alice.id, bob.id);
    let found = await repository.findById(alice.id);
    expect(found?.sentBBRequests).toContain(bob.id);

    await repository.removeSentBBRequest(alice.id, bob.id);
    found = await repository.findById(alice.id);
    expect(found?.sentBBRequests).not.toContain(bob.id);
  });

  it('addReceivedBBRequest and removeReceivedBBRequest update correctly', async () => {
    const alice = await repository.create(baseData);
    const bob = await repository.create({ ...baseData, username: 'bob' });

    await repository.addReceivedBBRequest(alice.id, bob.id);
    let found = await repository.findById(alice.id);
    expect(found?.receivedBBRequests).toContain(bob.id);

    await repository.removeReceivedBBRequest(alice.id, bob.id);
    found = await repository.findById(alice.id);
    expect(found?.receivedBBRequests).not.toContain(bob.id);
  });
});

describe('MongoUserRepository — inbox / outbox', () => {
  it('addToInbox appends the message', async () => {
    const user = await repository.create(baseData);
    await repository.addToInbox(user.id, 'hello from bob');

    const found = await repository.findById(user.id);
    expect(found?.inbox).toContain('hello from bob');
  });

  it('addToOutbox appends the message', async () => {
    const user = await repository.create(baseData);
    await repository.addToOutbox(user.id, 'hi there');

    const found = await repository.findById(user.id);
    expect(found?.outbox).toContain('hi there');
  });
});
