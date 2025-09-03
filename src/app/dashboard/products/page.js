'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/DashboardLayout';
import { productApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function ProductsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { isAuthenticated, loading } = useAuth();
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [showProductForm, setShowProductForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    useEffect(() => {
        if (!loading && !isAuthenticated) {
            router.push('/auth/login');
            return;
        }

        if (isAuthenticated) {
            loadProducts();
        }

        // Check if we should show the new product form
        if (searchParams.get('action') === 'new') {
            setShowProductForm(true);
        }
    }, [isAuthenticated, loading, router, searchParams]);

    useEffect(() => {
        // Filter products based on search term
        if (searchTerm.trim() === '') {
            setFilteredProducts(products);
        } else {
            const filtered = products.filter(
                product =>
                    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    product.description.toLowerCase().includes(searchTerm.toLowerCase()),
            );
            setFilteredProducts(filtered);
        }
    }, [products, searchTerm]);

    const loadProducts = async () => {
        try {
            setLoadingProducts(true);
            const response = await productApi.getAll();
            if (response.success) {
                console.log('Products loaded:', response.data);
                setProducts(response.data);
            }
        } catch (error) {
            console.error('Error loading products:', error);
            toast.error('Failed to load products');
        } finally {
            setLoadingProducts(false);
        }
    };

    const handleDeleteProduct = async productId => {
        console.log('Deleting product with ID:', productId);
        if (!confirm('Are you sure you want to delete this product?')) {
            return;
        }

        try {
            console.log('Sending delete request for product ID:', productId);
            const response = await productApi.delete(productId);
            console.log('Delete response:', response);

            if (response.success) {
                toast.success('Product deleted successfully');
                loadProducts();
            } else {
                console.error('Delete failed with response:', response);
                toast.error(response.message || 'Failed to delete product');
            }
        } catch (error) {
            console.error('Delete error:', error);
            toast.error('Failed to delete product');
        }
    };

    const handleEditProduct = product => {
        setEditingProduct(product);
        setShowProductForm(true);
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
                        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
                        <p className="text-gray-600 mt-1">Manage your product catalog</p>
                    </div>
                    <button
                        onClick={() => setShowProductForm(true)}
                        className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                        <PlusIcon className="h-4 w-4 mr-2" />
                        Add Product
                    </button>
                </div>

                {/* Search */}
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="relative">
                        <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search products by name, SKU, or description..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400 text-gray-900"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Products List */}
                <div className="bg-white rounded-lg shadow">
                    {loadingProducts ? (
                        <div className="p-6 text-center">
                            <div className="text-gray-500">Loading products...</div>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="p-6 text-center">
                            <div className="text-gray-500">{searchTerm ? 'No products match your search.' : 'No products found.'}</div>
                            {!searchTerm && (
                                <button onClick={() => setShowProductForm(true)} className="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-500">
                                    Add your first product
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredProducts?.map((product, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                                    <div className="text-sm text-gray-500">{product.description}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.sku}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${product.price.toFixed(2)}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.currentStock}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                        product.currentStock <= product.minimumStock ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                                                    }`}
                                                >
                                                    {product.currentStock <= product.minimumStock ? 'Low Stock' : 'In Stock'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <div className="flex justify-end space-x-2">
                                                    <button onClick={() => handleEditProduct(product)} className="text-indigo-600 hover:text-indigo-900">
                                                        <PencilIcon className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            console.log('Delete button clicked for product:', product);
                                                            handleDeleteProduct(product.productId);
                                                        }}
                                                        className="text-red-600 hover:text-red-900"
                                                    >
                                                        <TrashIcon className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Product Form Modal */}
            {showProductForm && (
                <ProductFormModal
                    product={editingProduct}
                    onClose={() => {
                        setShowProductForm(false);
                        setEditingProduct(null);
                    }}
                    onSaved={loadProducts}
                />
            )}
        </DashboardLayout>
    );
}

function ProductFormModal({ product, onClose, onSaved }) {
    const [formData, setFormData] = useState({
        name: product?.name || '',
        description: product?.description || '',
        price: product?.price || '',
        sku: product?.sku || '',
        currentStock: product?.currentStock || '',
        minimumStock: product?.minimumStock || '',
    });
    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = async e => {
        e.preventDefault();
        console.log('Form submission started');
        setIsSaving(true);

        try {
            const productData = {
                ...formData,
                price: parseFloat(formData.price),
                currentStock: parseInt(formData.currentStock),
                minimumStock: parseInt(formData.minimumStock),
            };

            const response = product ? await productApi.update(product.productId, productData) : await productApi.create(productData);

            if (response.success) {
                toast.success(`Product ${product ? 'updated' : 'created'} successfully`);
                onSaved();
                onClose();
            } else {
                toast.error(response.message || `Failed to ${product ? 'update' : 'create'} product`);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${product ? 'update' : 'create'} product`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleInputChange = e => {
        console.log('Input changed:', e.target.name, e.target.value);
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
                    className="fixed inset-0 bg-opacity-75 transition-opacity"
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
                                <h3 className="text-lg font-medium text-gray-900">{product ? 'Edit Product' : 'Add New Product'}</h3>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="Enter product name"
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400 text-gray-900"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Description</label>
                                    <textarea
                                        name="description"
                                        rows="3"
                                        placeholder="Enter product description"
                                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400 text-gray-900"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">SKU</label>
                                        <input
                                            type="text"
                                            name="sku"
                                            placeholder="Enter SKU"
                                            required
                                            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400 text-gray-900"
                                            value={formData.sku}
                                            onChange={handleInputChange}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Price</label>
                                        <input
                                            type="number"
                                            name="price"
                                            step="0.01"
                                            placeholder="0.00"
                                            required
                                            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400 text-gray-900"
                                            value={formData.price}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Current Stock</label>
                                        <input
                                            type="number"
                                            name="currentStock"
                                            placeholder="0"
                                            required
                                            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400 text-gray-900"
                                            value={formData.currentStock}
                                            onChange={handleInputChange}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Minimum Stock</label>
                                        <input
                                            type="number"
                                            name="minimumStock"
                                            placeholder="0"
                                            required
                                            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400 text-gray-900"
                                            value={formData.minimumStock}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
                            >
                                {isSaving ? 'Saving...' : product ? 'Update' : 'Create'}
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
