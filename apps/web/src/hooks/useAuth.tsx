import { useState, useEffect, createContext, useContext, ReactNode } from 'react';

// Define custom types to replace Supabase types
export interface User {
  id: string;
  email: string;
  user_metadata: {
    full_name: string;
  };
}

export interface Session {
  access_token: string;
  user: User;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper functions for local storage mock
const getUsers = (): Record<string, any> => JSON.parse(localStorage.getItem('mock_users') || '{}');
const saveUsers = (users: Record<string, any>) => localStorage.setItem('mock_users', JSON.stringify(users));

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session in local storage
    const storedSession = localStorage.getItem('mock_session');
    if (storedSession) {
      try {
        const parsedSession = JSON.parse(storedSession) as Session;
        setSession(parsedSession);
        setUser(parsedSession.user);
      } catch (e) {
        localStorage.removeItem('mock_session');
      }
    }
    setLoading(false);
  }, []);

  const signUp = async (email: string, password: string, fullName: string) => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    const users = getUsers();
    if (users[email]) {
      return { error: new Error('User already registered') };
    }

    const newUser: User = {
      id: `local-user-${Date.now()}`,
      email,
      user_metadata: {
        full_name: fullName,
      },
    };

    // Save user credentials (in plain text for mock purposes, NEVER do this in real app)
    users[email] = {
      user: newUser,
      password, // Password check mock
    };
    saveUsers(users);

    const newSession: Session = {
      access_token: `mock-token-${Date.now()}`,
      user: newUser,
    };

    localStorage.setItem('mock_session', JSON.stringify(newSession));
    setSession(newSession);
    setUser(newUser);

    return { error: null };
  };

  const signIn = async (email: string, password: string) => {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const users = getUsers();
    const storedUser = users[email];

    if (!storedUser || storedUser.password !== password) {
      return { error: new Error('Invalid login credentials') };
    }

    const newSession: Session = {
      access_token: `mock-token-${Date.now()}`,
      user: storedUser.user,
    };

    localStorage.setItem('mock_session', JSON.stringify(newSession));
    setSession(newSession);
    setUser(storedUser.user);

    return { error: null };
  };

  const signOut = async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    localStorage.removeItem('mock_session');
    setSession(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
