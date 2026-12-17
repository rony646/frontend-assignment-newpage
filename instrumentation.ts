import type { Instrumentation } from 'next';

import { logServerError } from '@/lib/observability/server-error';

export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  logServerError(error, {
    path: request.path,
    source: `${context.routeType} ${context.routePath}`,
  });
};
