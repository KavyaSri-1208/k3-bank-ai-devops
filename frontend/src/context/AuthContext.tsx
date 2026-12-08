import React, {
  createContext,
  useContext,
  useState,
  ReactNode
} from 'react';

import {
  User,
  Role,
  login as loginApi
} from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (
    email: string,
    password: string,
    role: Role
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );

export function AuthProvider({
  children
}: {
  children: ReactNode
}) {

  const [user, setUser] =
    useState<User | null>(null);

  const [token, setToken] =
    useState<string | null>(null);

  async function login(
    email: string,
    password: string,
    role: Role
  ) {

    const response = await loginApi(
      email,
      password
    );

    if (response.user.role !== role) {
      throw new Error(
        'Please select the correct banking portal.'
      );
    }

    setToken(response.access_token);
    setUser(response.user);
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    );
  }

  return context;
}
