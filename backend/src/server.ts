import http from 'node:http';
import { env } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/db';
import { app } from './app';
import { initSocketServer } from './socket';

async function bootstrap(): Promise<void> {
  await connectDatabase();

  const httpServer = http.createServer(app);
  const io = initSocketServer(httpServer);

  httpServer.listen(env.PORT, () => {
    console.info(
      `[server] PoolOut backend listening on port ${env.PORT} (${env.NODE_ENV})`
    );
  });

  let isShuttingDown = false;

  const shutdown = async (signal: string): Promise<void> => {
    if (isShuttingDown) {
      return;
    }
    isShuttingDown = true;

    console.info(`[server] Received ${signal}, shutting down gracefully...`);

    try {
      await new Promise<void>((resolve) => {
        io.close(() => {
          resolve();
        });
      });

      await new Promise<void>((resolve, reject) => {
        httpServer.close((err) => {
          if (err) {
            reject(err);
            return;
          }
          resolve();
        });
      });

      await disconnectDatabase();
      console.info('[server] Shutdown complete');
      process.exit(0);
    } catch (error) {
      console.error('[server] Error during shutdown:', error);
      process.exit(1);
    }
  };

  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });

  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}

bootstrap().catch((error: unknown) => {
  console.error('[server] Failed to start backend:', error);
  process.exit(1);
});
