import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { storage, User, DeviceBinding } from '../lib/storage';
import { api } from '../lib/api';
import { generateDeviceId, generateDeviceSecret } from '../lib/crypto';

interface AuthContextType {
  user: User | null;
  deviceBinding: DeviceBinding | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  ensureDeviceBinding: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [deviceBinding, setDeviceBinding] = useState<DeviceBinding | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load user and device binding from storage
    const storedUser = storage.getUser();
    const storedBinding = storage.getDeviceBinding();
    
    setUser(storedUser);
    setDeviceBinding(storedBinding);
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.login(email, password);
    
    storage.setAuthToken(response.token);
    storage.setUser(response.user);
    setUser(response.user);

    // Ensure device is bound
    await ensureDeviceBinding();
  };

  const logout = () => {
    storage.clear();
    setUser(null);
    setDeviceBinding(null);
  };

  const ensureDeviceBinding = async () => {
    let binding = storage.getDeviceBinding();
    
    if (!binding) {
      // Create new device binding
      const deviceId = generateDeviceId();
      const deviceSecret = generateDeviceSecret();
      
      binding = {
        deviceId,
        deviceSecret,
        createdAt: Date.now()
      };
      
      storage.setDeviceBinding(binding);
      
      // Register with server
      await api.bindDevice(deviceId);
    }
    
    setDeviceBinding(binding);
  };

  if (loading) {
    return (
      <div className="size-full flex items-center justify-center">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        deviceBinding,
        isAuthenticated: !!user,
        login,
        logout,
        ensureDeviceBinding
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
