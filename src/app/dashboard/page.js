'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { productApi, transactionApi } from '@/lib/api';

export default function DashboardPage() {
    const router = useRouter();
    const { isAuthenticated, loading, user } = useAuth();
    const [stats, setStats] = useState({
        totalProducts: 0,
        lowStockProducts: 0,
        recentTransactions: 0,
        totalValue: 0,
    });
    const [recentProducts, setRecentProducts] = useState([]);
    const [loadingStats, setLoadingStats] = useState(true);

    useEffect(() => {
        if (!loading && !isAuthenticated) {
            router.push('/auth/login');
            return;
        }

        if (isAuthenticated) {
            loadDashboardData();
        }
    }, [isAuthenticated, loading, router]);

    const loadDashboardData = async () => {
        try {
            setLoadingStats(true);

            // Load products and analytics
            const [productsResponse, lowStockResponse, analyticsResponse, transactionsResponse] = await Promise.all([
                productApi.getAll(),
                productApi.getLowStock(),
                productApi.getAnalytics(),
                transactionApi.getAll(),
            ]);

            if (productsResponse.success) {
                setRecentProducts(productsResponse.data.slice(0, 5)); // Get first 5 products
                setStats(prev => ({
                    ...prev,
                    totalProducts: productsResponse.data.length,
                }));
            }

            if (lowStockResponse.success) {
                setStats(prev => ({
                    ...prev,
                    lowStockProducts: lowStockResponse.data.length,
                }));
            }

            if (analyticsResponse.success) {
                setStats(prev => ({
                    ...prev,
                    totalValue: analyticsResponse.data.totalValue || 0,
                }));
            }

            if (transactionsResponse.success) {
                const recentTransactions = transactionsResponse.data.filter(t => {
                    const transactionDate = new Date(t.timestamp);
                    const oneWeekAgo = new Date();
                    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
                    return transactionDate >= oneWeekAgo;
                });
                setStats(prev => ({
                    ...prev,
                    recentTransactions: recentTransactions.length,
                }));
            }
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            setLoadingStats(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-lg">Loading...</div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Welcome Message */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.username}!</h1>
                    <p className="text-gray-600 mt-1">Here&apos;s what&apos;s happening with your inventory today.</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                    </svg>
                                </div>
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Total Products</p>
                                <p className="text-2xl font-semibold text-gray-900">{loadingStats ? '-' : stats.totalProducts}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                                    <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.268 16.5c-.77.833.192 2.5 1.732 2.5z"
                                        />
                                    </svg>
                                </div>
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Low Stock Items</p>
                                <p className="text-2xl font-semibold text-gray-900">{loadingStats ? '-' : stats.lowStockProducts}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                                        />
                                    </svg>
                                </div>
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Recent Transactions</p>
                                <p className="text-2xl font-semibold text-gray-900">{loadingStats ? '-' : stats.recentTransactions}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                                        />
                                    </svg>
                                </div>
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600">Total Value</p>
                                <p className="text-2xl font-semibold text-gray-900">${loadingStats ? '-' : stats.totalValue.toFixed(2)}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Products */}
                <div className="bg-white rounded-lg shadow">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-gray-900">Recent Products</h2>
                            <button onClick={() => router.push('/dashboard/products')} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                                View all
                            </button>
                        </div>
                    </div>
                    <div className="p-6">
                        {loadingStats ? (
                            <div className="text-center py-4" key={72727}>
                                <div className="text-gray-500">Loading products...</div>
                            </div>
                        ) : recentProducts?.length === 0 ? (
                            <div className="text-center py-4">
                                <div className="text-gray-500">No products found.</div>
                                <button onClick={() => router.push('/dashboard/products')} className="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-500">
                                    Add your first product
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {recentProducts?.map((product, idx) => (
                                    <div key={idx} className="flex items-center justify-between py-2">
                                        <div>
                                            <p className="font-medium text-gray-900">{product.name}</p>
                                            <p className="text-sm text-gray-500">SKU: {product.sku}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-medium text-gray-900">${product.price}</p>
                                            <p className="text-sm text-gray-500">Stock: {product.currentStock}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <button
                            onClick={() => router.push('/dashboard/products?action=new')}
                            className="flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-colors"
                        >
                            <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center mr-3">
                                <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                            </div>
                            <div className="text-left">
                                <p className="font-medium text-gray-900">Add Product</p>
                                <p className="text-sm text-gray-500">Create new product</p>
                            </div>
                        </button>

                        <button
                            onClick={() => {
                                console.log('Redirecting to transactions with stock-in action');
                                router.push('/dashboard/transactions?action=stock-in');
                            }}
                            className="flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors"
                        >
                            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                                </svg>
                            </div>
                            <div className="text-left">
                                <p className="font-medium text-gray-900">Stock In</p>
                                <p className="text-sm text-gray-500">Add inventory</p>
                            </div>
                        </button>

                        <button
                            onClick={() => router.push('/dashboard/analytics')}
                            className="flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors"
                        >
                            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                    />
                                </svg>
                            </div>
                            <div className="text-left">
                                <p className="font-medium text-gray-900">View Analytics</p>
                                <p className="text-sm text-gray-500">Reports & insights</p>
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
