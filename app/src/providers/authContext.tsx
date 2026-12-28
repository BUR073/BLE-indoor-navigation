import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { ApiClient } from '@/services/ApiClient';
import { AuthRepository } from '@/services/auth/authRepository';
import { tokenStorage} from "@/services/auth/tokenStorage";
import { UserProfile } from '@/Interfaces/UserProfile';

function getApiBaseUrl(): string {
    if (process.env.EXPO_PUBLIC_API_URL) {
        return process.env.EXPO_PUBLIC_API_URL.replace(/\/+$/, '');
    }
    return Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';
}

interface AuthContextValue {
    user: UserProfile | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const authRepo = useMemo(() => {
        const client = new ApiClient({
            baseUrl: getApiBaseUrl(),
            onSessionExpired: async () => {
                setUser(null);
            },
        });
        return new AuthRepository(client);
    }, []);

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                const access = await tokenStorage.readAccessToken();
                if (!access) return;
                const profile = await authRepo.me();
                if (active) setUser(profile);
            } catch {
                await tokenStorage.clearTokens();
                if (active) setUser(null);
            } finally {
                if (active) setIsLoading(false);
            }
        })();
        return () => {
            active = false;
        };
    }, [authRepo]);

    const login = useCallback(async (email: string, password: string) => {
        await authRepo.login({ email: email.trim().toLowerCase(), password });
        const profile = await authRepo.me();
        setUser(profile);
    }, [authRepo]);

    const register = useCallback(async (email: string, password: string) => {
        await authRepo.register({ email: email.trim().toLowerCase(), password });
        const profile = await authRepo.me();
        setUser(profile);
    }, [authRepo]);

    const logout = useCallback(async () => {
        await authRepo.logout();
        setUser(null);
    }, [authRepo]);

    const value = useMemo<AuthContextValue>(
        () => ({ user, isLoading, isAuthenticated: Boolean(user), login, register, logout }),
        [user, isLoading, login, register, logout]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
}