export interface User {
  id: string;
  username: string;
  password: string;
  birthdate: string;
  secret: string;
  status: string;
  favorites: string[];
  brothers: string[];
  inbox: string[];
  outbox: string[];
  receivedBBRequests: string[];
  sentBBRequests: string[];
  registeredIn: Date;
}
