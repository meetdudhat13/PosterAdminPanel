import { randomUUID } from 'node:crypto';
import pinoHttp from 'pino-http';
import { logger } from '../../config/logger.config.ts';

export const requestLogger = pinoHttp({
  logger,
  genReqId: (request, response) => {
    const incomingRequestId = request.headers['x-request-id'];
    const requestId =
      typeof incomingRequestId === 'string' && /^[\w.-]{1,128}$/.test(incomingRequestId)
        ? incomingRequestId
        : randomUUID();
    response.setHeader('X-Request-Id', requestId);
    return requestId;
  },
  serializers: {
    req: (request) => ({
      id: request.id,
      method: request.method,
      url: request.url?.split('?')[0],
    }),
    res: (response) => ({ statusCode: response.statusCode }),
  },
});
