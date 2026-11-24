import { QueryClient } from '@tanstack/react-query';

// networkMode "always": la captura offline necesita que las consultas con caché local se ejecuten sin red.
export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { networkMode: 'always', retry: false, refetchOnWindowFocus: false, staleTime: 30_000 },
      mutations: { networkMode: 'always' },
    },
  });
