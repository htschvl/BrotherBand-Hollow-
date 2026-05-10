import { FastifyPluginAsync } from 'fastify';
import { Static, Type } from '@sinclair/typebox';
import { SignUpUseCase } from '../../application/use-cases/auth/SignUpUseCase';
import { LoginUseCase } from '../../application/use-cases/auth/LoginUseCase';

const SignUpBodySchema = Type.Object(
  {
    username: Type.String({ minLength: 3, maxLength: 32 }),
    password: Type.String({ minLength: 8 }),
    birthdate: Type.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$' }),
    secret: Type.String({ minLength: 1 }),
    status: Type.String({ minLength: 1, maxLength: 280 }),
    favorites: Type.Array(Type.String({ minLength: 1 }), { minItems: 5, maxItems: 5 }),
  },
  { additionalProperties: false },
);

const LoginBodySchema = Type.Object(
  {
    username: Type.String({ minLength: 1 }),
    password: Type.String({ minLength: 1 }),
  },
  { additionalProperties: false },
);

type SignUpBody = Static<typeof SignUpBodySchema>;
type LoginBody = Static<typeof LoginBodySchema>;

interface AuthRoutesDeps {
  readonly signUpUseCase: SignUpUseCase;
  readonly loginUseCase: LoginUseCase;
}

export function makeAuthRoutes(deps: AuthRoutesDeps): FastifyPluginAsync {
  return async (fastify): Promise<void> => {
    fastify.post<{ Body: SignUpBody }>(
      '/signup',
      { schema: { body: SignUpBodySchema } },
      async (request, reply) => {
        const user = await deps.signUpUseCase.execute(request.body);
        return reply.status(201).send({ profile: user });
      },
    );

    fastify.post<{ Body: LoginBody }>(
      '/login',
      { schema: { body: LoginBodySchema } },
      async (request, reply) => {
        const result = await deps.loginUseCase.execute(request.body);
        return reply.status(200).send({ message: 'Autenticado com sucesso.', token: result.token });
      },
    );
  };
}
