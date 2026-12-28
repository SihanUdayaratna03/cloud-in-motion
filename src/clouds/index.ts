import { aws } from './aws';
import { azure } from './azure';
import type { Cloud, CloudId } from './types';

export const clouds: Record<CloudId, Cloud> = { aws, azure };
export const cloudList = [aws, azure];
export const isCloud = (s?: string): s is CloudId => s === 'aws' || s === 'azure';
