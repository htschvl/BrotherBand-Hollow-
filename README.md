# BrotherBand Hollow

> A privacy-focused social network API. Connect with at most five people who truly matter.

BrotherBand Hollow is a RESTful API that enforces intentional limitations by design: each user may have a maximum of **five brothers** (close friends). The goal is to counter the anxiety, toxicity, and superficiality of mainstream social networks by making depth the only option.

---

## Table of Contents

- [Philosophy](#philosophy)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Data Model](#data-model)
- [Testing](#testing)
- [License](#license)

---

## Philosophy

Modern social media optimises for engagement at the cost of wellbeing. BrotherBand Hollow takes the opposite stance:

- **Hard limit of 5 brothers.** Quality over quantity.
- **No public feed.** No algorithmic content. No metrics.
- **Secret-based connections.** To become brothers, both users must share a personal secret — proving they know each other offline.
- **Privacy by default.** Strangers see only your username and registration date. Brothers see everything.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20+ |
| Language | TypeScript 5 (strict mode) |
| Framework | Fastify 4 |
| Database | MongoDB 7 via Mongoose 8 |
| Password hashing | Argon2 |
| Authentication | JSON Web Tokens (JWT) |
| Schema validation | TypeBox (`@sinclair/typebox`) — compile-time and runtime |
| Testing | Vitest + Supertest |

---

## Architecture

BrotherBand Hollow follows **Clean Architecture** with four concentric layers. Outer layers depend on inner layers; inner layers know nothing about outer layers.

```
┌─────────────────────────────────────────────────────┐
│                   Presentation                       │
│          Fastify routes, hooks, TypeBox schemas      │
├─────────────────────────────────────────────────────┤
│                   Infrastructure                     │
│   Mongoose models, Argon2, JWT, MongoUserRepository  │
├─────────────────────────────────────────────────────┤
│                   Application                        │
│        Use cases — pure business logic               │
├─────────────────────────────────────────────────────┤
│                     Domain                           │
│       Entities, repository interfaces, service       │
│       interfaces — zero external dependencies        │
└─────────────────────────────────────────────────────┘
```

### SOLID in practice

| Principle | How it is applied |
|---|---|
| **S**ingle Responsibility | Each use case is its own class with a single `execute()` method |
| **O**pen/Closed | New use cases extend the system without modifying existing ones |
| **L**iskov Substitution | `MockUserRepository` is swapped in place of `MongoUserRepository` in tests transparently |
| **I**nterface Segregation | `IUserRepository`, `IHashService`, `ITokenService` — small, focused contracts |
| **D**ependency Inversion | Controllers depend on use-case classes; use cases depend on `IUserRepository`, never on Mongoose directly |

### Request lifecycle

```
HTTP request
    → Fastify router (TypeBox schema validation)
    → preHandler hook (JWT verification)
    → Route handler
    → Use case (business logic)
    → IUserRepository (abstraction)
    → MongoUserRepository (Mongoose)
    → MongoDB
    ← JSON response
```

---

## Project Structure

```
src/
├── domain/                             # Innermost layer — no external deps
│   ├── entities/
│   │   └── User.ts                     # User entity interface
│   ├── repositories/
│   │   └── IUserRepository.ts          # Repository contract
│   └── services/
│       ├── IHashService.ts             # Password hashing contract
│       └── ITokenService.ts            # JWT contract
│
├── application/                        # Business logic
│   ├── errors/
│   │   └── AppError.ts                 # Typed HTTP errors
│   ├── utils/
│   │   └── dateUtils.ts                # Date formatting & age calculation (no moment)
│   └── use-cases/
│       ├── auth/
│       │   ├── SignUpUseCase.ts
│       │   └── LoginUseCase.ts
│       ├── user/                       # 11 use cases for /me routes
│       │   ├── GetMyInfoUseCase.ts
│       │   ├── GetMyIdUseCase.ts
│       │   ├── GetMyStatusUseCase.ts
│       │   ├── GetMyFavoritesUseCase.ts
│       │   ├── GetMyBrothersUseCase.ts
│       │   ├── GetMyInboxUseCase.ts
│       │   ├── GetMyOutboxUseCase.ts
│       │   ├── GetReceivedRequestsUseCase.ts
│       │   ├── GetSentRequestsUseCase.ts
│       │   ├── UpdateStatusUseCase.ts
│       │   ├── AcceptBrotherbandUseCase.ts
│       │   ├── DenyBrotherbandUseCase.ts
│       │   └── CutBrotherbandUseCase.ts
│       └── brother/                    # 3 use cases for other-user routes
│           ├── GetBrotherInfoUseCase.ts
│           ├── SendBBRequestUseCase.ts
│           └── SendMessageUseCase.ts
│
├── infrastructure/                     # Concrete implementations
│   ├── database/
│   │   └── MongoConnection.ts
│   ├── models/
│   │   └── UserModel.ts                # Typed Mongoose schema
│   ├── repositories/
│   │   └── MongoUserRepository.ts      # Implements IUserRepository
│   └── services/
│       ├── Argon2HashService.ts        # Implements IHashService
│       └── JwtTokenService.ts          # Implements ITokenService
│
├── presentation/                       # HTTP layer
│   ├── hooks/
│   │   └── authenticate.ts             # JWT preHandler hook
│   └── routes/
│       ├── authRoutes.ts               # POST /signup, POST /login
│       ├── userRoutes.ts               # All /me/* routes (protected)
│       └── brotherRoutes.ts            # GET /:id, POST /add/:id, POST /brother/message/:id
│
├── types/
│   └── fastify.d.ts                    # Augments FastifyRequest with userId
│
├── app.ts                              # Fastify instance factory (accepts injectable deps)
└── server.ts                           # Bootstrap: connects DB, starts server
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- Yarn 4+
- MongoDB instance (local, Atlas, or Docker)

### Installation

```bash
git clone https://github.com/Hatischvili/BrotherBand-Hollow-.git
cd BrotherBand-Hollow-
yarn install
```

### Running in development

```bash
cp .env.example .env
# Edit .env with your values
yarn dev
```

### Running in production

```bash
yarn build
yarn start
```

---

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | Port the server listens on | `3000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://user:pass@cluster/db` |
| `JWT_SECRET` | Secret used to sign and verify JWT tokens | `a-very-long-random-string` |

The server will throw an error on startup if `MONGODB_URI` or `JWT_SECRET` are missing.

---

## API Reference

### Authentication

#### POST /signup

Creates a new user account.

**Request body:**

```json
{
  "username": "alice",
  "password": "strongpass123",
  "birthdate": "1998-05-20",
  "secret": "the thing I never tell strangers",
  "status": "doing fine",
  "favorites": ["music", "books", "coffee", "cats", "rain"]
}
```

| Field | Type | Constraints |
|---|---|---|
| `username` | string | 3–32 characters, unique |
| `password` | string | min 8 characters |
| `birthdate` | string | format `YYYY-MM-DD` |
| `secret` | string | min 1 character |
| `status` | string | 1–280 characters |
| `favorites` | string[] | exactly 5 items |

**Responses:**

| Status | Meaning |
|---|---|
| `201` | User created. Returns `{ profile }` |
| `400` | Schema validation failed |
| `409` | Username already taken |

---

#### POST /login

Authenticates a user and returns a JWT.

**Request body:**

```json
{
  "username": "alice",
  "password": "strongpass123"
}
```

**Responses:**

| Status | Meaning |
|---|---|
| `200` | Returns `{ token }` |
| `400` | Schema validation failed |
| `422` | User not found or wrong password |

---

### My Profile

All `/me` routes require the `Authorization: Bearer <token>` header.

#### GET /me

Returns the full profile of the authenticated user.

**Response `200`:**

```json
{
  "name": "alice",
  "born": "20/05/1998",
  "age": 26,
  "secret": "the thing I never tell strangers",
  "status": "doing fine",
  "favorites": ["music", "books", "coffee", "cats", "rain"],
  "brothers": ["<brotherId>"],
  "registeredIn": "01/01/2024"
}
```

---

#### GET /me/id

Returns the authenticated user's ID.

**Response `200`:** `{ "id": "<userId>" }`

---

#### GET /me/status

Returns the authenticated user's current status.

**Response `200`:** `{ "status": "doing fine" }`

---

#### GET /me/favorites

Returns the authenticated user's 5 favorites.

**Response `200`:** `{ "favorites": ["music", "books", "coffee", "cats", "rain"] }`

---

#### GET /me/brothers

Returns a list of confirmed brothers (name and ID).

**Response `200`:**

```json
{
  "brothers": [
    { "id": "<brotherId>", "name": "bob" }
  ]
}
```

---

#### GET /me/messages/inbox

Returns all messages received by the authenticated user.

**Response `200`:** `{ "inbox": ["Hey from bob"] }`

---

#### GET /me/messages/outbox

Returns all messages sent by the authenticated user.

**Response `200`:** `{ "outbox": ["Hey bob from alice"] }`

---

#### GET /me/brothers/requests/received

Returns all pending incoming brotherband requests.

**Response `200`:** `{ "receivedBBRequests": ["<senderId>"] }`

---

#### GET /me/brothers/requests/sent

Returns all pending outgoing brotherband requests.

**Response `200`:** `{ "sentBBRequests": ["<recipientId>"] }`

---

#### PATCH /me/status/update

Updates the authenticated user's status.

**Request body:** `{ "status": "new status text" }`

**Responses:**

| Status | Meaning |
|---|---|
| `200` | Status updated |
| `400` | Missing or invalid body |

---

#### POST /me/brothers/requests/accept/:id

Accepts a pending brotherband request from user `:id`.

When accepted:
- Both users are added to each other's brothers list.
- The request is removed from both sides.
- The acceptor's secret is sent to the requester's inbox.
- The requester's secret is returned in the response.

**Response `201`:** `{ "requesterSecret": "their secret" }`

**Responses:**

| Status | Meaning |
|---|---|
| `201` | Request accepted |
| `400` | No pending request from this user, or you already have 5 brothers |
| `404` | User not found |

---

#### DELETE /me/brothers/requests/deny

Denies a pending incoming brotherband request.

**Request body:** `{ "id": "<requesterId>" }`

**Responses:**

| Status | Meaning |
|---|---|
| `200` | Request denied and removed from both sides |
| `404` | User not found |

---

#### DELETE /me/brothers/cut/:id

Permanently removes a brotherband connection with user `:id`.

**Responses:**

| Status | Meaning |
|---|---|
| `200` | Brotherband cut from both sides |
| `400` | This user is not your brother |
| `404` | User not found |

---

### Other Users

All routes below require the `Authorization: Bearer <token>` header.

#### GET /:id

Returns profile information for user `:id`.

The response shape depends on the relationship:

**Stranger (not a brother):**

```json
{
  "type": "stranger",
  "name": "carol",
  "registeredIn": "01/03/2024"
}
```

**Brother:**

```json
{
  "type": "brother",
  "name": "bob",
  "id": "<userId>",
  "born": "10/03/1995",
  "age": 29,
  "secret": "bob's secret",
  "status": "chilling",
  "favorites": ["films", "hiking", "coding", "pizza", "dogs"],
  "brothers": ["<id>"],
  "registeredIn": "15/02/2024"
}
```

---

#### POST /add/:id

Sends a brotherband request to user `:id`.

**Responses:**

| Status | Meaning |
|---|---|
| `201` | Request sent |
| `400` | Cannot send a request to yourself |
| `404` | Recipient not found |
| `406` | Already brothers, request already sent, or recipient has 5 brothers |

---

#### POST /brother/message/:id

Sends a message to a confirmed brother.

**Request body:** `{ "message": "Hey there!" }`

The stored message format is `"Hey there! from alice"` in both the sender's outbox and the recipient's inbox.

**Responses:**

| Status | Meaning |
|---|---|
| `201` | Message sent |
| `400` | Missing message |
| `404` | Recipient not found |
| `406` | Recipient is not your brother |

---

## Data Model

### User document (MongoDB)

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId | Auto-generated MongoDB ID |
| `username` | string | Unique display name |
| `password` | string | Argon2-hashed password |
| `birthdate` | string | `YYYY-MM-DD` format |
| `secret` | string | Personal phrase shared only with confirmed brothers |
| `status` | string | Short public message, visible to brothers |
| `favorites` | string[5] | Exactly 5 favourite things |
| `brothers` | ObjectId[] | Maximum 5 confirmed connections |
| `inbox` | string[] | Received messages and secrets |
| `outbox` | string[] | Sent messages |
| `receivedBBRequests` | ObjectId[] | Pending incoming requests |
| `sentBBRequests` | ObjectId[] | Pending outgoing requests |
| `registeredIn` | Date | Account creation timestamp |

---

## Testing

### Test philosophy

The test suite is split into three layers:

| Layer | Tool | Speed | DB needed |
|---|---|---|---|
| Unit (use cases) | Vitest + `MockUserRepository` | ~150 ms | No |
| HTTP (routes) | Vitest + Supertest + mocks | ~2 s | No |
| Integration (repository) | Vitest + `mongodb-memory-server` | ~10 s | In-memory MongoDB binary |

HTTP tests use the same `MockUserRepository`, `MockHashService`, and `MockTokenService` as unit tests. The real Fastify app is booted with injected mocks — no database required, no network, fully isolated.

### Test coverage

| Test file | Covers |
|---|---|
| `SignUpUseCase.test.ts` | Registration validation, hashing, duplicate detection |
| `LoginUseCase.test.ts` | Credential check, token issuance |
| `GetMyInfoUseCase.test.ts` | Profile formatting, age calculation, date formatting |
| `GetMyIdUseCase.test.ts` | ID retrieval |
| `GetMyStatusUseCase.test.ts` | Status retrieval |
| `GetMyFavoritesUseCase.test.ts` | Favorites retrieval |
| `GetMyBrothersUseCase.test.ts` | Brother resolution, ghost accounts, empty list |
| `GetMyInboxUseCase.test.ts` | Inbox retrieval |
| `GetMyOutboxUseCase.test.ts` | Outbox retrieval |
| `GetReceivedRequestsUseCase.test.ts` | Pending incoming requests |
| `GetSentRequestsUseCase.test.ts` | Pending outgoing requests |
| `UpdateStatusUseCase.test.ts` | Status mutation |
| `AcceptBrotherbandUseCase.test.ts` | Full accept flow: mutual add, request cleanup, secret exchange, capacity check |
| `DenyBrotherbandUseCase.test.ts` | Request rejection, no side-effects on brothers lists |
| `CutBrotherbandUseCase.test.ts` | Mutual removal, guard against non-brothers |
| `GetBrotherInfoUseCase.test.ts` | Contextual disclosure: full vs. limited profile |
| `SendBBRequestUseCase.test.ts` | Self-send guard, already-brothers, duplicate, capacity |
| `SendMessageUseCase.test.ts` | Message formatting, brothers-only guard |
| `auth.test.ts` (HTTP) | Signup and login over HTTP, schema validation, error codes |
| `user.test.ts` (HTTP) | All 14 `/me` endpoints, auth guard, edge cases |
| `brother.test.ts` (HTTP) | Profile view, send request, send message, auth guard |
| `MongoUserRepository.test.ts` | All repository methods against in-memory MongoDB |

### Running tests

```bash
# Unit tests + HTTP route tests (no database required)
yarn test

# Watch mode
yarn test:watch

# Coverage report
yarn test:coverage

# Repository integration tests (requires MongoDB-compatible binary)
yarn test:integration
```

> **Note on `yarn test:integration`:**
> `mongodb-memory-server` downloads a pre-compiled MongoDB binary. On systems with OpenSSL 3 (Fedora 39+, RHEL 9+, Ubuntu 22.04+), the binary may require a compatibility layer. Two options:
>
> ```bash
> # Option A — point to a system-installed mongod
> MONGOMS_SYSTEM_BINARY=/usr/bin/mongod yarn test:integration
>
> # Option B — install the compat layer (Fedora/RHEL)
> sudo dnf install compat-openssl11
> yarn test:integration
> ```

### Adding a new test

1. **Unit test** — create `src/__tests__/unit/use-cases/<domain>/<UseCaseName>.test.ts`. Use `MockUserRepository` from `mocks/`. No imports from `infrastructure/`.
2. **HTTP test** — create `src/__tests__/http/<feature>.test.ts`. Use `buildApp()` from `helpers.ts`. Assertions can inspect `ctx.repository` directly.
3. **Integration test** — create `src/__tests__/integration/<name>.test.ts`. Spin up `MongoMemoryServer` in `beforeAll`, disconnect in `afterAll`.

---

## License

```
BrotherBand Hollow — a privacy-focused social network API
Copyright (C) 2024  Clarice Hatischvili

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.
```

See the full license text at [https://www.gnu.org/licenses/gpl-3.0.txt](https://www.gnu.org/licenses/gpl-3.0.txt).
