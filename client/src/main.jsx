import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ErrorBoundary } from '@/components/layout/error-boundary/error-boundary';
import { createQueryClient } from '@/config/query-client';
import App from '@/containers/app/app';
import { AuthProvider } from '@/contexts/auth-context';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import '@/styles/global.scss';

const queryClient = createQueryClient();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>,
);
