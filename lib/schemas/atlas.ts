import { z } from 'zod';

const countryPropertiesSchema = z.object({ name: z.string().min(1) });

const polygonSchema = z.object({
  type: z.literal('Polygon'),
  id: z.string().optional(),
  properties: countryPropertiesSchema,
  arcs: z.array(z.array(z.number())),
});

const multiPolygonSchema = z.object({
  type: z.literal('MultiPolygon'),
  id: z.string().optional(),
  properties: countryPropertiesSchema,
  arcs: z.array(z.array(z.array(z.number()))),
});

const pairSchema = z.tuple([z.number(), z.number()]);

export const worldAtlasSchema = z.object({
  type: z.literal('Topology'),
  arcs: z.array(z.array(z.array(z.number()))),
  transform: z.object({ scale: pairSchema, translate: pairSchema }),
  objects: z.object({
    countries: z.object({
      type: z.literal('GeometryCollection'),
      geometries: z.array(z.discriminatedUnion('type', [polygonSchema, multiPolygonSchema])),
    }),
  }),
});

export type WorldAtlas = z.infer<typeof worldAtlasSchema>;
