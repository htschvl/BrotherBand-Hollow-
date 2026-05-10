import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from '../../application/errors/AppError';
import { ITokenService } from '../../domain/services/ITokenService';

export function makeAuthenticate(tokenService: ITokenService) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const { authorization } = request.headers;

    if (!authorization) {
      return reply.status(401).send({ error: 'No token provided.' });
    }

    const parts = authorization.split(' ');

    if (parts.length !== 2 || !/^Bearer$/i.test(parts[0] ?? '')) {
      return reply.status(401).send({ error: 'Malformed token.' });
    }

    try {
      const payload = tokenService.verify(parts[1] ?? '');
      request.userId = payload.id;
    } catch (err) {
      if (err instanceof AppError) {
        return reply.status(err.statusCode).send({ error: err.message });
      }
      return reply.status(401).send({ error: 'Invalid token.' });
    }
  };
}
