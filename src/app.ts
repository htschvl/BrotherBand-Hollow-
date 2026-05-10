import 'dotenv/config';
import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { AppError } from './application/errors/AppError';
import { IUserRepository } from './domain/repositories/IUserRepository';
import { IHashService } from './domain/services/IHashService';
import { ITokenService } from './domain/services/ITokenService';

import { MongoUserRepository } from './infrastructure/repositories/MongoUserRepository';
import { Argon2HashService } from './infrastructure/services/Argon2HashService';
import { JwtTokenService } from './infrastructure/services/JwtTokenService';

import { SignUpUseCase } from './application/use-cases/auth/SignUpUseCase';
import { LoginUseCase } from './application/use-cases/auth/LoginUseCase';
import { GetMyInfoUseCase } from './application/use-cases/user/GetMyInfoUseCase';
import { GetMyIdUseCase } from './application/use-cases/user/GetMyIdUseCase';
import { GetMyStatusUseCase } from './application/use-cases/user/GetMyStatusUseCase';
import { GetMyFavoritesUseCase } from './application/use-cases/user/GetMyFavoritesUseCase';
import { GetMyBrothersUseCase } from './application/use-cases/user/GetMyBrothersUseCase';
import { GetMyInboxUseCase } from './application/use-cases/user/GetMyInboxUseCase';
import { GetMyOutboxUseCase } from './application/use-cases/user/GetMyOutboxUseCase';
import { GetReceivedRequestsUseCase } from './application/use-cases/user/GetReceivedRequestsUseCase';
import { GetSentRequestsUseCase } from './application/use-cases/user/GetSentRequestsUseCase';
import { UpdateStatusUseCase } from './application/use-cases/user/UpdateStatusUseCase';
import { AcceptBrotherbandUseCase } from './application/use-cases/user/AcceptBrotherbandUseCase';
import { DenyBrotherbandUseCase } from './application/use-cases/user/DenyBrotherbandUseCase';
import { CutBrotherbandUseCase } from './application/use-cases/user/CutBrotherbandUseCase';
import { GetBrotherInfoUseCase } from './application/use-cases/brother/GetBrotherInfoUseCase';
import { SendBBRequestUseCase } from './application/use-cases/brother/SendBBRequestUseCase';
import { SendMessageUseCase } from './application/use-cases/brother/SendMessageUseCase';

import { makeAuthRoutes } from './presentation/routes/authRoutes';
import { makeUserRoutes } from './presentation/routes/userRoutes';
import { makeBrotherRoutes } from './presentation/routes/brotherRoutes';

export interface AppDependencies {
  readonly userRepository: IUserRepository;
  readonly hashService: IHashService;
  readonly tokenService: ITokenService;
}

export function createDefaultDependencies(): AppDependencies {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) throw new Error('Missing required env var: JWT_SECRET');

  return {
    userRepository: new MongoUserRepository(),
    hashService: new Argon2HashService(),
    tokenService: new JwtTokenService(jwtSecret),
  };
}

export function createApp(deps: AppDependencies): FastifyInstance {
  const { userRepository, hashService, tokenService } = deps;

  const signUpUseCase = new SignUpUseCase(userRepository, hashService);
  const loginUseCase = new LoginUseCase(userRepository, hashService, tokenService);
  const getMyInfoUseCase = new GetMyInfoUseCase(userRepository);
  const getMyIdUseCase = new GetMyIdUseCase(userRepository);
  const getMyStatusUseCase = new GetMyStatusUseCase(userRepository);
  const getMyFavoritesUseCase = new GetMyFavoritesUseCase(userRepository);
  const getMyBrothersUseCase = new GetMyBrothersUseCase(userRepository);
  const getMyInboxUseCase = new GetMyInboxUseCase(userRepository);
  const getMyOutboxUseCase = new GetMyOutboxUseCase(userRepository);
  const getReceivedRequestsUseCase = new GetReceivedRequestsUseCase(userRepository);
  const getSentRequestsUseCase = new GetSentRequestsUseCase(userRepository);
  const updateStatusUseCase = new UpdateStatusUseCase(userRepository);
  const acceptBrotherbandUseCase = new AcceptBrotherbandUseCase(userRepository);
  const denyBrotherbandUseCase = new DenyBrotherbandUseCase(userRepository);
  const cutBrotherbandUseCase = new CutBrotherbandUseCase(userRepository);
  const getBrotherInfoUseCase = new GetBrotherInfoUseCase(userRepository);
  const sendBBRequestUseCase = new SendBBRequestUseCase(userRepository);
  const sendMessageUseCase = new SendMessageUseCase(userRepository);

  const fastify = Fastify({ logger: false });

  fastify.setErrorHandler((error, _request, reply) => {
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({ message: error.message });
    }
    if (error.statusCode === 400 && 'validation' in error) {
      return reply.status(400).send({ message: 'Validation error.', details: error.message });
    }
    fastify.log.error(error);
    return reply.status(500).send({ message: 'Internal server error.' });
  });

  void fastify.register(cors);

  void fastify.register(makeAuthRoutes({ signUpUseCase, loginUseCase }));

  void fastify.register(
    makeUserRoutes({
      tokenService,
      getMyInfoUseCase,
      getMyIdUseCase,
      getMyStatusUseCase,
      getMyFavoritesUseCase,
      getMyBrothersUseCase,
      getMyInboxUseCase,
      getMyOutboxUseCase,
      getReceivedRequestsUseCase,
      getSentRequestsUseCase,
      updateStatusUseCase,
      acceptBrotherbandUseCase,
      denyBrotherbandUseCase,
      cutBrotherbandUseCase,
    }),
  );

  void fastify.register(
    makeBrotherRoutes({
      tokenService,
      getBrotherInfoUseCase,
      sendBBRequestUseCase,
      sendMessageUseCase,
    }),
  );

  return fastify;
}
