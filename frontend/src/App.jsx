// Purpose: Root React component wrapping the application with SessionProvider and mounting the mobile-first HomePage.
import React from 'react';
import { SessionProvider } from './context/SessionContext.jsx';
import { HomePage } from './pages/HomePage.jsx';

export default function App() {
  return (
    <SessionProvider>
      <HomePage />
    </SessionProvider>
  );
}
