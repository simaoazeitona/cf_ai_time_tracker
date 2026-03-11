import { createBrowserRouter, redirect } from 'react-router';
import Login from './pages/Login';
import Home from './pages/Home';
import Consulta from './pages/Consulta';

/**
 * Checks if the user is authenticated by verifying local storage.
 * @returns {boolean} True if authenticated, false otherwise.
 */
function checkAuth(): boolean {
  const user = localStorage.getItem('user');
  return !!user;
}

/**
 * Route loader for protected pages (Home, Consultation).
 * Redirects unauthenticated users to the login page.
 */
function protectedLoader() {
  if (!checkAuth()) {
    return redirect('/login');
  }
  return null;
}

/**
 * Route loader for the Login page.
 * Redirects already authenticated users directly to the home dashboard.
 */
function loginLoader() {
  if (checkAuth()) {
    return redirect('/');
  }
  return null;
}

/**
 * Main application router configuration.
 */
export const router = createBrowserRouter([
  {
    path: '/login',
    Component: Login,
    loader: loginLoader,
  },
  {
    path: '/',
    Component: Home,
    loader: protectedLoader,
  },
  {
    path: '/consulta',
    Component: Consulta,
    loader: protectedLoader,
  },
  {
    // Fallback route for undefined paths
    path: '*',
    loader: () => redirect('/'),
  },
]);