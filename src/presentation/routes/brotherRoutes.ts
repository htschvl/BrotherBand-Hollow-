import { FastifyPluginAsync } from 'fastify';
import { Static, Type } from '@sinclair/typebox';
import { GetBrotherInfoUseCase } from '../../application/use-cases/brother/GetBrotherInfoUseCase';
import { SendBBRequestUseCase } from '../../application/use-cases/brother/SendBBRequestUseCase';
import { SendMessageUseCase } from '../../application/use-cases/brother/SendMessageUseCase';
import { makeAuthenticate } from '../hooks/authenticate';
import { ITokenService } from '../../domain/services/ITokenService';

const IdParamsSchema = Type.Object({ id: Type.String() }, { additionalProperties: false });
const SendMessageBodySchema = Type.Object(
  { message: Type.String({ minLength: 1 }) },
  { additionalProperties: false },
);

type IdParams = Static<typeof IdParamsSchema>;
type SendMessageBody = Static<typeof SendMessageBodySchema>;

interface BrotherRoutesDeps {
  readonly tokenService: ITokenService;
  readonly getBrotherInfoUseCase: GetBrotherInfoUseCase;
  readonly sendBBRequestUseCase: SendBBRequestUseCase;
  readonly sendMessageUseCase: SendMessageUseCase;
}

export function makeBrotherRoutes(deps: BrotherRoutesDeps): FastifyPluginAsync {
  return async (fastify): Promise<void> => {
    fastify.addHook('preHandler', makeAuthenticate(deps.tokenService));

    fastify.post<{ Params: IdParams }>(
      '/add/:id',
      { schema: { params: IdParamsSchema } },
      async (request, reply) => {
        await deps.sendBBRequestUseCase.execute({ senderId: request.userId, recipientId: request.params.id });
        return reply.status(201).send({ message: 'Brotherband request sent successfully.' });
      },
    );

    fastify.post<{ Params: IdParams; Body: SendMessageBody }>(
      '/brother/message/:id',
      { schema: { params: IdParamsSchema, body: SendMessageBodySchema } },
      async (request, reply) => {
        await deps.sendMessageUseCase.execute({
          senderId: request.userId,
          recipientId: request.params.id,
          message: request.body.message,
        });
        return reply.status(201).send({ message: 'Message sent.' });
      },
    );

    // Must be registered last — wildcard catches any single segment
    fastify.get<{ Params: IdParams }>(
      '/:id',
      { schema: { params: IdParamsSchema } },
      async (request, reply) => {
        const info = await deps.getBrotherInfoUseCase.execute(request.userId, request.params.id);
        return reply.send(info);
      },
    );
  };
}
