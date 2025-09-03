'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '@/lib/api';
import { toast } from 'react-hot-toast';

const AuthContext = createContext({});

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check if user is logged in on app start
    useEffect(() => {
        checkSession();
    }, []);

    const checkSession = async () => {
        try {
            const response = await authApi.checkSession();
            if (response.success && response.data.loggedIn) {
                const profileResponse = await authApi.getProfile();
                if (profileResponse.success) {
                    setUser(profileResponse.data);
                }
            }
        } catch (error) {
            console.log('No active session');
        } finally {
            setLoading(false);
        }
    };

    const login = async credentials => {
        try {
            const response = await authApi.login(credentials);
            if (response.success) {
                const profileResponse = await authApi.getProfile();
                if (profileResponse.success) {
                    setUser(profileResponse.data);
                    toast.success('Login successful!');
                    return true;
                }
            }
            toast.error(response.message || 'Login failed');
            return false;
        } catch (error) {
            toast.error('Login failed. Please check your credentials.');
            return false;
        }
    };

    const register = async userData => {
        try {
            const response = await authApi.register(userData);
            if (response.success) {
                toast.success('Registration successful! Please login.');
                return true;
            }
            toast.error(response.message || 'Registration failed');
            return false;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Registration failed');
            return false;
        }
    };

    const logout = async () => {
        try {
            await authApi.logout();
            setUser(null);
            toast.success('Logged out successfully');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const value = {
        user,
        login,
        register,
        logout,
        loading,
        isAuthenticated: !!user,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
