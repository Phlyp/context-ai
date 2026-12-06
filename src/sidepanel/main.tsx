import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthGate } from '../components/AuthGate';
import { PointsProvider } from '../lib/points';
import { SidePanel } from './SidePanel';
import '../styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthGate>
      {(user) => (
        <PointsProvider key={user.id} user={user}>
          <SidePanel user={user} />
        </PointsProvider>
      )}
    </AuthGate>
  </StrictMode>,
);
