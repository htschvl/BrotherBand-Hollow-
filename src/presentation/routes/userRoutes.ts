import { FastifyPluginAsync } from 'fastify';
import { Static, Type } from '@sinclair/typebox';
import { GetMyInfoUseCase } from '../../application/use-cases/user/GetMyInfoUseCase';
import { GetMyIdUseCase } from '../../application/use-cases/user/GetMyIdUseCase';
import { GetMyStatusUseCase } from '../../application/use-cases/user/GetMyStatusUseCase';
import { GetMyFavoritesUseCase } from '../../application/use-cases/user/GetMyFavoritesUseCase';
import { GetMyBrothersUseCase } from '../../application/use-cases/user/GetMyBrothersUseCase';
import { GetMyInboxUseCase } from '../../application/use-cases/user/GetMyInboxUseCase';
import { GetMyOutboxUseCase } from '../../application/use-cases/user/GetMyOutboxUseCase';
import { GetReceivedRequestsUseCase } from '../../application/use-cases/user/GetReceivedRequestsUseCase';
import { GetSentRequestsUseCase } from '../../application/use-cases/user/GetSentRequestsUseCase';
import { UpdateStatusUseCase } from '../../application/use-cases/user/UpdateStatusUseCase';
import { AcceptBrotherbandUseCase } from '../../application/use-cases/user/AcceptBrotherbandUseCase';
import { DenyBrotherbandUseCase } from '../../application/use-cases/user/DenyBrotherbandUseCase';
import { CutBrotherbandUseCase } from '../../application/use-cases/user/CutBrotherbandUseCase';
import { makeAuthenticate } from '../hooks/authenticate';
import { ITokenService } from '../../domain/services/ITokenService';

const IdParamsSchema = Type.Object({ id: Type.String() }, { additionalProperties: false });
const UpdateStatusBodySchema = Type.Object(
  { status: Type.String({ minLength: 1, maxLength: 280 }) },
  { additionalProperties: false },
);
const DenyRequestBodySchema = Type.Object(
  { id: Type.String() },
  { additionalProperties: false },
);

type IdParams = Static<typeof IdParamsSchema>;
type UpdateStatusBody = Static<typeof UpdateStatusBodySchema>;
type DenyRequestBody = Static<typeof DenyRequestBodySchema>;

interface UserRoutesDeps {
  readonly tokenService: ITokenService;
  readonly getMyInfoUseCase: GetMyInfoUseCase;
  readonly getMyIdUseCase: GetMyIdUseCase;
  readonly getMyStatusUseCase: GetMyStatusUseCase;
  readonly getMyFavoritesUseCase: GetMyFavoritesUseCase;
  readonly getMyBrothersUseCase: GetMyBrothersUseCase;
  readonly getMyInboxUseCase: GetMyInboxUseCase;
  readonly getMyOutboxUseCase: GetMyOutboxUseCase;
  readonly getReceivedRequestsUseCase: GetReceivedRequestsUseCase;
  readonly getSentRequestsUseCase: GetSentRequestsUseCase;
  readonly updateStatusUseCase: UpdateStatusUseCase;
  readonly acceptBrotherbandUseCase: AcceptBrotherbandUseCase;
  readonly denyBrotherbandUseCase: DenyBrotherbandUseCase;
  readonly cutBrotherbandUseCase: CutBrotherbandUseCase;
}

export function makeUserRoutes(deps: UserRoutesDeps): FastifyPluginAsync {
  return async (fastify): Promise<void> => {
    fastify.addHook('preHandler', makeAuthenticate(deps.tokenService));

    fastify.get('/me', async (request, reply) => {
      const info = await deps.getMyInfoUseCase.execute(request.userId);
      return reply.send(info);
    });

    fastify.get('/me/id', async (request, reply) => {
      const id = await deps.getMyIdUseCase.execute(request.userId);
      return reply.send({ id });
    });

    fastify.get('/me/status', async (request, reply) => {
      const status = await deps.getMyStatusUseCase.execute(request.userId);
      return reply.send({ status });
    });

    fastify.get('/me/favorites', async (request, reply) => {
      const favorites = await deps.getMyFavoritesUseCase.execute(request.userId);
      return reply.send({ favorites });
    });

    fastify.get('/me/brothers', async (request, reply) => {
      const brothers = await deps.getMyBrothersUseCase.execute(request.userId);
      return reply.send({ brothers });
    });

    fastify.get('/me/messages/inbox', async (request, reply) => {
      const inbox = await deps.getMyInboxUseCase.execute(request.userId);
      return reply.send({ inbox });
    });

    fastify.get('/me/messages/outbox', async (request, reply) => {
      const outbox = await deps.getMyOutboxUseCase.execute(request.userId);
      return reply.send({ outbox });
    });

    fastify.get('/me/brothers/requests/received', async (request, reply) => {
      const requests = await deps.getReceivedRequestsUseCase.execute(request.userId);
      return reply.send({ receivedBBRequests: requests });
    });

    fastify.get('/me/brothers/requests/sent', async (request, reply) => {
      const requests = await deps.getSentRequestsUseCase.execute(request.userId);
      return reply.send({ sentBBRequests: requests });
    });

    fastify.patch<{ Body: UpdateStatusBody }>(
      '/me/status/update',
      { schema: { body: UpdateStatusBodySchema } },
      async (request, reply) => {
        await deps.updateStatusUseCase.execute({ userId: request.userId, status: request.body.status });
        return reply.send({ message: 'Status updated.' });
      },
    );

    fastify.post<{ Params: IdParams }>(
      '/me/brothers/requests/accept/:id',
      { schema: { params: IdParamsSchema } },
      async (request, reply) => {
        const result = await deps.acceptBrotherbandUseCase.execute({
          userId: request.userId,
          requesterId: request.params.id,
        });
        return reply.status(201).send({ requesterSecret: result.requesterSecret });
      },
    );

    fastify.delete<{ Body: DenyRequestBody }>(
      '/me/brothers/requests/deny',
      { schema: { body: DenyRequestBodySchema } },
      async (request, reply) => {
        await deps.denyBrotherbandUseCase.execute({ userId: request.userId, requesterId: request.body.id });
        return reply.send({ message: 'Brotherband request denied.' });
      },
    );

    fastify.delete<{ Params: IdParams }>(
      '/me/brothers/cut/:id',
      { schema: { params: IdParamsSchema } },
      async (request, reply) => {
        const result = await deps.cutBrotherbandUseCase.execute({
          userId: request.userId,
          brotherId: request.params.id,
        });
        return reply.send({ message: `Brotherband with ${result.cutUsername} has been cut.` });
      },
    );
  };
}
