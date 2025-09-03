'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { productApi, transactionApi } from '@/lib/api';
import { ChartBarIcon, ExclamationTriangleIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '@heroicons/react/24/outline';

export default function AnalyticsPage() {
    const router = useRouter();
    const { isAuthenticated, loading } = useAuth();
    const [analytics, setAnalytics] = useState({
        productAnalytics: null,
        transactionAnalytics: null,
        lowStockProducts: [],
        recentTransactions: [],
        products: [],
    });
    const [loadingAnalytics, setLoadingAnalytics] = useState(true);

    useEffect(() => {
        if (!loading && !isAuthenticated) {
            router.push('/auth/login');
            return;
        }

        if (isAuthenticated) {
            loadAnalyticsData();
        }
    }, [isAuthenticated, loading, router]);

    const loadAnalyticsData = async () => {
        try {
            setLoadingAnalytics(true);

            const [productAnalyticsResponse, transactionAnalyticsResponse, lowStockResponse, transactionsResponse, productsResponse] = await Promise.all([
                productApi.getAnalytics(),
                transactionApi.getAnalytics(),
                productApi.getLowStock(),
                transactionApi.getAll(),
                productApi.getAll(),
            ]);

            console.log('Loaded transactions for analytics:', transactionsResponse.data);
            console.log('Loaded products for analytics:', productsResponse.data);
            console.log('Product analytics data:', productAnalyticsResponse.data);
            console.log('Total inventory value type:', typeof productAnalyticsResponse.data?.totalValue, 'Value:', productAnalyticsResponse.data?.totalValue);

            // Get recent transactions and map product details
            const recentTransactions = transactionsResponse.success ? transactionsResponse.data.slice(0, 10) : [];
            const products = productsResponse.success ? productsResponse.data : [];

            // Map product details to each transaction
            const transactionsWithProducts = recentTransactions.map(transaction => {
                const product = products.find(p => p.productId === transaction.productId);
                return {
                    ...transaction,
                    product,
                };
            });

            setAnalytics({
                productAnalytics: productAnalyticsResponse.success ? productAnalyticsResponse.data : null,
                transactionAnalytics: transactionAnalyticsResponse.success ? transactionAnalyticsResponse.data : null,
                lowStockProducts: lowStockResponse.success ? lowStockResponse.data : [],
                recentTransactions: transactionsWithProducts,
                products: products,
            });
        } catch (error) {
            console.error('Error loading analytics:', error);
        } finally {
            setLoadingAnalytics(false);
        }
    };

    const formatDate = dateString => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleString();
        } catch (e) {
            console.error('Error formatting date:', e);
            return 'Invalid Date';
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
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Analytics & Reports</h1>
                    <p className="text-gray-600 mt-1">Insights into your inventory performance</p>
                </div>

                {loadingAnalytics ? (
                    <div className="bg-white rounded-lg shadow p-6 text-center">
                        <div className="text-gray-500">Loading analytics...</div>
                    </div>
                ) : (
                    <>
                        {/* Key Metrics Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="bg-white rounded-lg shadow p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <ChartBarIcon className="h-8 w-8 text-blue-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Total Products</p>
                                        <p className="text-2xl font-semibold text-gray-900">{analytics.productAnalytics?.totalProducts || 0}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-lg shadow p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <ExclamationTriangleIcon className="h-8 w-8 text-red-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Low Stock Items</p>
                                        <p className="text-2xl font-semibold text-gray-900">{analytics.lowStockProducts.length}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-lg shadow p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <ArrowTrendingUpIcon className="h-8 w-8 text-green-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Total Inventory Value</p>
                                        <p className="text-2xl font-semibold text-gray-900">
                                            ${typeof analytics.productAnalytics?.totalValue === 'number' ? analytics.productAnalytics.totalValue.toFixed(2) : '0.00'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-lg shadow p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <ArrowTrendingDownIcon className="h-8 w-8 text-purple-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Recent Transactions</p>
                                        <p className="text-2xl font-semibold text-gray-900">{analytics.recentTransactions.length}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Low Stock Alert */}
                        {analytics.lowStockProducts.length > 0 && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                                <div className="flex items-start">
                                    <ExclamationTriangleIcon className="h-6 w-6 text-red-600 mt-0.5" />
                                    <div className="ml-3 flex-1">
                                        <h3 className="text-lg font-medium text-red-800">Low Stock Alert</h3>
                                        <p className="text-sm text-red-700 mt-1">The following products are running low on stock:</p>
                                        <div className="mt-3 space-y-2">
                                            {analytics.lowStockProducts.slice(0, 5).map(product => (
                                                <div key={product.productId} className="flex justify-between items-center">
                                                    <span className="text-sm text-red-800">
                                                        {product.name} (SKU: {product.sku})
                                                    </span>
                                                    <span className="text-sm font-medium text-red-800">
                                                        {product.currentStock} / {product.minimumStock} minimum
                                                    </span>
                                                </div>
                                            ))}
                                            {analytics.lowStockProducts.length > 5 && (
                                                <p className="text-sm text-red-700">...and {analytics.lowStockProducts.length - 5} more items</p>
                                            )}
                                        </div>
                                        <button onClick={() => router.push('/dashboard/products')} className="mt-3 text-sm font-medium text-red-600 hover:text-red-500">
                                            Manage Products →
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Recent Transactions */}
                        <div className="bg-white rounded-lg shadow">
                            <div className="p-6 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-lg font-semibold text-gray-900">Recent Transactions</h2>
                                    <button onClick={() => router.push('/dashboard/transactions')} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                                        View all
                                    </button>
                                </div>
                            </div>
                            <div className="p-6">
                                {analytics.recentTransactions.length === 0 ? (
                                    <div className="text-center py-4">
                                        <div className="text-gray-500">No recent transactions found.</div>
                                        <button onClick={() => router.push('/dashboard/transactions')} className="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-500">
                                            Record your first transaction
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {analytics.recentTransactions.map(transaction => {
                                            const product = transaction.product || analytics.products.find(p => p.productId === transaction.productId);

                                            return (
                                                <div key={transaction.transactionId} className="flex items-center justify-between py-2">
                                                    <div className="flex items-center">
                                                        <span
                                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mr-3 ${
                                                                transaction.transactionType === 'IN' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                            }`}
                                                        >
                                                            {transaction.transactionType === 'IN' ? 'Stock In' : 'Stock Out'}
                                                        </span>
                                                        <div>
                                                            <p className="text-sm font-medium text-gray-900">{product ? product.name : 'Unknown Product'}</p>
                                                            <p className="text-sm text-gray-500">Qty: {transaction?.quantity}</p>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-sm text-gray-500">{formatDate(transaction.transactionDate)}</p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Inventory Summary */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Inventory Summary</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h3 className="text-md font-bold text-gray-700 mb-2">Product Analytics</h3>
                                    {analytics.productAnalytics ? (
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Total Products:</span>
                                                <span className="font-medium text-gray-600">{analytics.productAnalytics.totalProducts}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Average Price:</span>
                                                <span className="font-medium text-gray-600">
                                                    ${typeof analytics.productAnalytics.averagePrice === 'number' ? analytics.productAnalytics.averagePrice.toFixed(2) : '0.00'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Total Stock Units:</span>
                                                <span className="font-medium text-gray-600">{analytics.productAnalytics.totalStock || 0}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Total Inventory Value:</span>
                                                <span className="font-medium text-gray-600">
                                                    ${typeof analytics.productAnalytics.totalValue === 'number' ? analytics.productAnalytics.totalValue.toFixed(2) : '0.00'}
                                                </span>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500">No product analytics available</p>
                                    )}
                                </div>

                                <div>
                                    <h3 className="text-md font-bold text-gray-700 mb-2">Transaction Summary</h3>
                                    {analytics.transactionAnalytics ? (
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Total Transactions:</span>
                                                <span className="font-medium text-gray-600">{analytics.transactionAnalytics.totalTransactions || 0}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Stock In Transactions:</span>
                                                <span className="font-medium text-gray-600">{analytics.transactionAnalytics.stockInCount || 0}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Stock Out Transactions:</span>
                                                <span className="font-medium text-gray-600">{analytics.transactionAnalytics.stockOutCount || 0}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Net Stock Movement:</span>
                                                <span className="font-medium text-gray-600">
                                                    {(analytics.transactionAnalytics.netStockMovement || 0) > 0 ? '+' : ''}
                                                    {analytics.transactionAnalytics.netStockMovement || 0}
                                                </span>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500">No transaction analytics available</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}
