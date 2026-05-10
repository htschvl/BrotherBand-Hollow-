import mongoose, { Document, Schema } from 'mongoose';

export interface UserDocument extends Document {
  username: string;
  password: string;
  birthdate: string;
  secret: string;
  status: string;
  favorites: string[];
  brothers: mongoose.Types.ObjectId[];
  inbox: string[];
  outbox: string[];
  receivedBBRequests: mongoose.Types.ObjectId[];
  sentBBRequests: mongoose.Types.ObjectId[];
  registeredIn: Date;
}

const userSchema = new Schema<UserDocument>({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  birthdate: { type: String, required: true },
  secret: { type: String, required: true },
  status: { type: String, required: true },
  favorites: {
    type: [String],
    required: true,
    validate: {
      validator: (arr: string[]) => arr.length === 5,
      message: 'You must provide exactly 5 favorite things.',
    },
  },
  brothers: {
    type: [{ type: Schema.Types.ObjectId }],
    default: [],
    validate: {
      validator: (arr: mongoose.Types.ObjectId[]) => arr.length <= 5,
      message: 'You can have at most 5 brothers.',
    },
  },
  inbox: { type: [String], default: [] },
  outbox: { type: [String], default: [] },
  receivedBBRequests: { type: [{ type: Schema.Types.ObjectId }], default: [] },
  sentBBRequests: { type: [{ type: Schema.Types.ObjectId }], default: [] },
  registeredIn: { type: Date, default: () => new Date() },
});

export const UserModel = mongoose.model<UserDocument>('User', userSchema);
