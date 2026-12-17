import rawDataset from '@/data/data.json';
import { datasetSchema, type Dataset } from '@/lib/schemas/dataset';

export const dataset: Dataset = datasetSchema.parse(rawDataset);
