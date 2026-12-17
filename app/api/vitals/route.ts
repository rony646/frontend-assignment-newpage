import { reportRoute } from '@/lib/observability/report-route';
import { vitalsReportSchema } from '@/lib/schemas/observability';

export const runtime = 'nodejs';

export const POST = reportRoute('vitals', vitalsReportSchema);
