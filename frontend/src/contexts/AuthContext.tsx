// contexts/AuthContext.tsx

'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Cookies from 'js-cookie';
import { authApi } from '@/lib/api';
import { User } from '@/types';
import toast from 'react-hot-toast';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    logout: () => Promise<void>;
    updateUser: (user: User) => void;
    refreshUser: () => Promise<void>;
}

interface RegisterData {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    phone?: string;
    city: string;
    preferred_language?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    const isAuthenticated = !!user;

    // Fetch user on mount
    const fetchUser = useCallback(async () => {
        const token = Cookies.get('token');

        if (!token) {
            setUser(null);
            setIsLoading(false);
            return;
        }

        try {
            const response = await authApi.getUser();
            setUser(response.data.data);
        } catch (error: any) {
            // Only logout if 401 (Unauthorized)
            if (error.response?.status === 401) {
                Cookies.remove('token');
                setUser(null);
            }
            // For other errors (500, network), keep loading or handle gracefully?
            // Usually safest to clear user if we can't verify them
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    const login = async (email: string, password: string) => {
        try {
            const response = await authApi.login({ email, password });
            const { user: userData, token } = response.data.data;

            console.log('Received Token:', token);

            Cookies.set('token', token, { expires: 7, sameSite: 'Lax' });
            setUser(userData);

            toast.success('Login successful!');

            // Redirect based on role
            if (userData.role === 'admin') {
                router.push('/admin');
            } else if (userData.role === 'agency') {
                router.push('/agency');
            } else {
                router.push('/dashboard');
            }
        } catch (error: any) {
            const message = error.response?.data?.message || 'Login failed';
            toast.error(message);
            throw error;
        }
    };

    const register = async (data: RegisterData) => {
        try {
            const response = await authApi.register(data);
            // Don't auto-login after register if email verification is required
            // Just return success

            // If you WANT auto-login (and no verification):
            // const { user: userData, token } = response.data.data;
            // Cookies.set('token', token, { expires: 7 });
            // setUser(userData);

        } catch (error: any) {
            const message = error.response?.data?.message || 'Registration failed';
            toast.error(message);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await authApi.logout();
        } catch (error) {
            // Ignore logout errors
        } finally {
            Cookies.remove('token');
            setUser(null);
            router.push('/login');
            toast.success('Logged out successfully');
        }
    };

    const updateUser = (userData: User) => {
        setUser(userData);
    };

    const refreshUser = async () => {
        try {
            const response = await authApi.getUser();
            setUser(response.data.data);
        } catch (error) {
            // Handle silently
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                isAuthenticated,
                login,
                register,
                logout,
                updateUser,
                refreshUser,
            }}
        >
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