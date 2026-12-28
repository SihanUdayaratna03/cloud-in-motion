import { createContext, useContext } from 'react';
import type { Cloud } from './types';

export const CloudContext = createContext<Cloud | null>(null);

export function useCloud(): Cloud {
  const cloud = useContext(CloudContext);
  if (!cloud) throw new Error('This page needs a cloud around it');
  return cloud;
}
