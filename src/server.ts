import 'dotenv/config';
import { createApp, createDefaultDependencies } from './app';
import { connectToDatabase } from './infrastructure/database/MongoConnection';

async function bootstrap(): Promise<void> {
  const port = Number(process.env.PORT ?? '3000');
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) throw new Error('Missing required env var: MONGODB_URI');

  await connectToDatabase(mongoUri);

  const deps = createDefaultDependencies();
  const fastify = createApp(deps);

  await fastify.listen({ port, host: '0.0.0.0' });
}

bootstrap().catch((err: unknown) => {
  console.error('Fatal error on startup:', err);
  process.exit(1);
});
