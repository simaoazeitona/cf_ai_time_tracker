import { RouterProvider } from 'react-router';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './contexts/AuthContext';
import { router } from './routes';

/**
 * Root Application Component.
 * Uses environment variables for security and configuration flexibility.
 * Requires 'vite-env.d.ts' for proper TypeScript support of import.meta.env.
 */
export default function App() {
  // Reading the Client ID from the .env file
  // Vite automatically loads variables prefixed with VITE_
  const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  if (!GOOGLE_CLIENT_ID) {
    // In production, we fail gracefully if the environment isn't set
    console.error("Critical Error: VITE_GOOGLE_CLIENT_ID is not defined in the environment.");
    return (
      <div className="min-h-screen bg-[#051020] flex items-center justify-center p-6">
        <div className="bg-[#0a1a2e] p-8 rounded-2xl border border-red-500/20 text-center">
          <h2 className="text-white text-xl mb-2">Configuration Error</h2>
          <p className="text-[#FAFAFA]/60 text-sm">Google Authentication Client ID is missing.</p>
        </div>
      </div>
    );
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}