import { z } from 'zod';

const PERIOD_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const ISO3_LENGTH = 3;
const ISO2_LENGTH = 2;

export const periodSchema = z.string().regex(PERIOD_PATTERN);

export const statusSchema = z.enum(['on_track', 'at_risk', 'off_track']);

export const anomalySchema = z.object({
  period: periodSchema,
  type: z.string().min(1),
  note: z.string(),
});

export const kpisSchema = z.object({
  revenue: z.number(),
  growthPct: z.number(),
  sharePct: z.number(),
  forecastAttainmentPct: z.number(),
  status: statusSchema,
  anomalies: z.array(anomalySchema),
});

export const marketSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  iso3: z.string().length(ISO3_LENGTH),
  iso2: z.string().length(ISO2_LENGTH),
  regionId: z.string().min(1),
  kpis: kpisSchema,
});

export const regionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
});

export const productSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
});

export const metaSchema = z.object({
  currency: z.string().min(1),
  periods: z.array(periodSchema),
  latestPeriod: periodSchema,
  generatedAt: z.string(),
});

export const seriesRowSchema = z.object({
  marketId: z.string().min(1),
  productId: z.string().min(1),
  period: periodSchema,
  actual: z.number(),
  forecast: z.number(),
  units: z.number(),
  priorYear: z.number(),
});

export const datasetSchema = z.object({
  meta: metaSchema,
  regions: z.array(regionSchema),
  products: z.array(productSchema),
  markets: z.array(marketSchema),
  series: z.array(seriesRowSchema),
});

export type Period = z.infer<typeof periodSchema>;
export type Status = z.infer<typeof statusSchema>;
export type Anomaly = z.infer<typeof anomalySchema>;
export type Kpis = z.infer<typeof kpisSchema>;
export type Market = z.infer<typeof marketSchema>;
export type Region = z.infer<typeof regionSchema>;
export type Product = z.infer<typeof productSchema>;
export type Meta = z.infer<typeof metaSchema>;
export type SeriesRow = z.infer<typeof seriesRowSchema>;
export type Dataset = z.infer<typeof datasetSchema>;
