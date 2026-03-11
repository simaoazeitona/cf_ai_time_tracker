import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * Interface representing the authenticated user's data structure.
 */
export interface User {
  email: string;
  name: string;
  avatar: string;
}

/**
 * Interface defining the available methods and state in the Authentication Context.
 */
interface AuthContextType {
  user: User | null;
  loginWithGoogleToken: (accessToken: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check if the user is already logged in upon application load
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  /**
   * Fetches the user's real profile data from Google using the OAuth access token.
   */
  const loginWithGoogleToken = async (accessToken: string) => {
    try {
      const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user profile from Google');
      }

      const googleUser = await response.json();

      const userData: User = {
        email: googleUser.email,
        name: googleUser.name,
        avatar: googleUser.picture,
      };

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      console.error("Error verifying Google token:", error);
      throw error;
    }
  };

  /**
   * Clears the user session and resets all tracked local data.
   */
  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('timeEntries');
    localStorage.removeItem('currentSession');
  };

  return (
    <AuthContext.Provider value={{ user, loginWithGoogleToken, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Custom hook to consume the AuthContext safely.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}