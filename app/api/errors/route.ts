import { reportRoute } from '@/lib/observability/report-route';
import { clientErrorReportSchema } from '@/lib/schemas/observability';

export const runtime = 'nodejs';

export const POST = reportRoute('client-error', clientErrorReportSchema);
