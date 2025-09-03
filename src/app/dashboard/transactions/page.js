'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { transactionApi, productApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { PlusIcon, MinusIcon, ArrowUpIcon, ArrowDownIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function TransactionsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { isAuthenticated, loading } = useAuth();
    const [transactions, setTransactions] = useState([]);
    const [filteredTransactions, setFilteredTransactions] = useState([]);
    const [products, setProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('ALL');
    const [loadingTransactions, setLoadingTransactions] = useState(true);
    const [showTransactionForm, setShowTransactionForm] = useState(false);
    const [transactionType, setTransactionType] = useState('IN');

    useEffect(() => {
        if (!loading && !isAuthenticated) {
            router.push('/auth/login');
            return;
        }

        if (isAuthenticated) {
            loadTransactions();
            loadProducts();
        }

        // Check if we should show the transaction form
        const action = searchParams.get('action');
        console.log('URL action parameter:', action);
        if (action === 'stock-in') {
            console.log('Setting transaction type to IN and showing form');
            setTransactionType('IN');
            setShowTransactionForm(true);
        } else if (action === 'stock-out') {
            console.log('Setting transaction type to OUT and showing form');
            setTransactionType('OUT');
            setShowTransactionForm(true);
        }
    }, [isAuthenticated, loading, router, searchParams]);

    useEffect(() => {
        // Filter transactions based on search term and type
        let filtered = transactions;

        if (filterType !== 'ALL') {
            filtered = filtered.filter(transaction => transaction.transactionType === filterType);
        }

        if (searchTerm.trim() !== '') {
            // Find the product in our products list
            const matchedProductIds = products
                .filter(product => product.name.toLowerCase().includes(searchTerm.toLowerCase()) || product.sku.toLowerCase().includes(searchTerm.toLowerCase()))
                .map(product => product.productId);

            filtered = filtered.filter(transaction => matchedProductIds.includes(transaction.productId) || transaction.notes?.toLowerCase().includes(searchTerm.toLowerCase()));
        }

        setFilteredTransactions(filtered);
    }, [transactions, searchTerm, filterType, products]);

    const loadTransactions = async () => {
        try {
            setLoadingTransactions(true);
            const response = await transactionApi.getAll();
            if (response.success) {
                console.log('Loaded transactions:', response.data);
                setTransactions(response.data);
            }
        } catch (error) {
            console.error('Error loading transactions:', error);
            toast.error('Failed to load transactions');
        } finally {
            setLoadingTransactions(false);
        }
    };

    const loadProducts = async () => {
        try {
            const response = await productApi.getAll();
            console.log('Products response:', response);
            if (response.success) {
                console.log('Setting products with data:', response.data);
                setProducts(response.data);
            }
        } catch (error) {
            console.error('Error loading products:', error);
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
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Stock Transactions</h1>
                        <p className="text-gray-600 mt-1">Track all inventory movements</p>
                    </div>
                    <div className="mt-4 sm:mt-0 flex space-x-2">
                        <button
                            onClick={() => {
                                setTransactionType('IN');
                                setShowTransactionForm(true);
                            }}
                            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
                        >
                            <ArrowUpIcon className="h-4 w-4 mr-2" />
                            Stock In
                        </button>
                        <button
                            onClick={() => {
                                setTransactionType('OUT');
                                setShowTransactionForm(true);
                            }}
                            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700"
                        >
                            <ArrowDownIcon className="h-4 w-4 mr-2" />
                            Stock Out
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1">
                            <div className="relative">
                                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search transactions..."
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400 text-gray-900"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                        <div>
                            <select
                                value={filterType}
                                onChange={e => setFilterType(e.target.value)}
                                className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400 text-gray-900"
                            >
                                <option value="ALL">All Transactions</option>
                                <option value="IN">Stock In</option>
                                <option value="OUT">Stock Out</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Transactions List */}
                <div className="bg-white rounded-lg shadow">
                    {loadingTransactions ? (
                        <div className="p-6 text-center">
                            <div className="text-gray-500">Loading transactions...</div>
                        </div>
                    ) : filteredTransactions.length === 0 ? (
                        <div className="p-6 text-center">
                            <div className="text-gray-500">{searchTerm || filterType !== 'ALL' ? 'No transactions match your search.' : 'No transactions found.'}</div>
                            {!searchTerm && filterType === 'ALL' && (
                                <button onClick={() => setShowTransactionForm(true)} className="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-500">
                                    Record your first transaction
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredTransactions.map(transaction => {
                                        // Find the corresponding product
                                        const product = products.find(p => p.productId === transaction.productId);

                                        return (
                                            <tr key={transaction.transactionId} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span
                                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                            transaction.transactionType === 'IN' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                        }`}
                                                    >
                                                        {transaction.transactionType === 'IN' ? (
                                                            <ArrowUpIcon className="h-3 w-3 mr-1" />
                                                        ) : (
                                                            <ArrowDownIcon className="h-3 w-3 mr-1" />
                                                        )}
                                                        Stock {transaction.transactionType === 'IN' ? 'In' : 'Out'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">{product ? product.name : 'Unknown Product'}</div>
                                                        <div className="text-sm text-gray-500">SKU: {product ? product.sku : 'N/A'}</div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{transaction.quantity}</td>
                                                <td className="px-6 py-4 text-sm text-gray-500">{transaction.notes || '-'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(transaction.transactionDate)}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Transaction Form Modal */}
            {showTransactionForm && <TransactionFormModal type={transactionType} products={products} onClose={() => setShowTransactionForm(false)} onSaved={loadTransactions} />}
        </DashboardLayout>
    );
}

function TransactionFormModal({ type, products, onClose, onSaved }) {
    const [formData, setFormData] = useState({
        productId: '',
        quantity: '',
        notes: '',
    });
    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = async e => {
        e.preventDefault();
        console.log('Transaction form submitted with data:', formData);
        setIsSaving(true);

        try {
            const transactionData = {
                productId: parseInt(formData.productId),
                quantity: parseInt(formData.quantity),
                notes: formData.notes,
            };
            console.log('Sending transaction data to API:', transactionData);

            const response = type === 'IN' ? await transactionApi.stockIn(transactionData) : await transactionApi.stockOut(transactionData);

            if (response.success) {
                toast.success(`Stock ${type === 'IN' ? 'in' : 'out'} recorded successfully`);
                onSaved();
                onClose();
            } else {
                toast.error(response.message || `Failed to record stock ${type === 'IN' ? 'in' : 'out'}`);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to record stock ${type === 'IN' ? 'in' : 'out'}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleInputChange = e => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    return (
        <div className="fixed inset-0 z-[100] overflow-y-auto" style={{ zIndex: 9999 }}>
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                {/* Overlay */}
                <div
                    className="fixed inset-0  bg-opacity-75 transition-opacity"
                    onClick={() => {
                        console.log('Overlay clicked');
                        onClose();
                    }}
                />

                {/* This element helps center the modal */}
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
                    &#8203;
                </span>

                {/* Modal panel */}
                <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                    <form onSubmit={handleSubmit}>
                        <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                            <div className="mb-4">
                                <h3 className="text-lg font-medium text-gray-900">Record Stock {type === 'IN' ? 'In' : 'Out'}</h3>
                                <p className="mt-1 text-sm text-gray-500">{type === 'IN' ? 'Add inventory to stock' : 'Remove inventory from stock'}</p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Product</label>
                                    <select
                                        name="productId"
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400 text-gray-900"
                                        value={formData.productId}
                                        onChange={handleInputChange}
                                    >
                                        <option value="">Select a product</option>
                                        {products.map(product => (
                                            <option key={product.productId} value={product.productId}>
                                                {product.name} (SKU: {product.sku}) - Stock: {product.currentStock}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Quantity</label>
                                    <input
                                        type="number"
                                        name="quantity"
                                        min="1"
                                        required
                                        placeholder="0"
                                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400 text-gray-900"
                                        value={formData.quantity}
                                        onChange={handleInputChange}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
                                    <textarea
                                        name="notes"
                                        rows="3"
                                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400 text-gray-900"
                                        value={formData.notes}
                                        onChange={handleInputChange}
                                        placeholder="Add any notes about this transaction..."
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                            <button
                                type="submit"
                                disabled={isSaving}
                                className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 ${
                                    type === 'IN' ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500' : 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                                }`}
                            >
                                {isSaving ? 'Recording...' : `Record Stock ${type === 'IN' ? 'In' : 'Out'}`}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    console.log('Cancel button clicked');
                                    onClose();
                                }}
                                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
