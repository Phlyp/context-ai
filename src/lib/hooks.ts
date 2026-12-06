import { useEffect, useState } from 'react';
import { fetchDomains } from './api';
import type { Domain } from './types';

export function useDomains(): Domain[] {
  const [domains, setDomains] = useState<Domain[]>([]);
  useEffect(() => {
    fetchDomains()
      .then(setDomains)
      .catch(() => setDomains([]));
  }, []);
  return domains;
}
