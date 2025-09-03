'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { HomeIcon, CubeIcon, ArrowsRightLeftIcon, ChartBarIcon, UserCircleIcon, ArrowLeftOnRectangleIcon, Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';

export default function DashboardLayout({ children }) {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navigation = [
        { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
        { name: 'Products', href: '/dashboard/products', icon: CubeIcon },
        { name: 'Stock Transactions', href: '/dashboard/transactions', icon: ArrowsRightLeftIcon },
        { name: 'Analytics', href: '/dashboard/analytics', icon: ChartBarIcon },
    ];

    const handleLogout = async () => {
        await logout();
        router.push('/auth/login');
    };

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Mobile sidebar */}
            <div className={`${sidebarOpen ? 'block' : 'hidden'} lg:hidden fixed inset-0 z-50`}>
                <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setSidebarOpen(false)} />
                <div className="relative flex flex-col w-64 bg-white h-full">
                    <div className="flex items-center justify-between p-4 border-b">
                        <h1 className="text-lg font-semibold">IMS</h1>
                        <button onClick={() => setSidebarOpen(false)}>
                            <XMarkIcon className="h-6 w-6" />
                        </button>
                    </div>
                    <nav className="flex-1 px-4 py-4 space-y-1">
                        {navigation.map(item => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className="group flex items-center px-2 py-2 text-sm font-medium rounded-md text-gray-700 hover:bg-gray-100"
                                onClick={() => setSidebarOpen(false)}
                            >
                                <item.icon className="mr-3 h-5 w-5" />
                                {item.name}
                            </Link>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Desktop sidebar */}
            <div className="hidden lg:flex lg:flex-col lg:w-64 lg:bg-white lg:border-r">
                <div className="flex items-center px-6 py-4 border-b">
                    <h1 className="text-xl font-bold text-gray-900">Inventory MS</h1>
                </div>
                <nav className="flex-1 px-4 py-4 space-y-1">
                    {navigation.map(item => (
                        <Link key={item.name} href={item.href} className="group flex items-center px-2 py-2 text-sm font-medium rounded-md text-gray-700 hover:bg-gray-100">
                            <item.icon className="mr-3 h-5 w-5" />
                            {item.name}
                        </Link>
                    ))}
                </nav>
            </div>

            {/* Main content */}
            <div className="flex flex-col flex-1 overflow-hidden">
                {/* Top navigation */}
                <header className="bg-white shadow-sm border-b">
                    <div className="flex items-center justify-between px-4 py-3">
                        <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
                            <Bars3Icon className="h-6 w-6" />
                        </button>

                        <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2">
                                <UserCircleIcon className="h-8 w-8 text-gray-400" />
                                <span className="text-sm font-medium text-gray-900">{user?.username}</span>
                            </div>
                            <button onClick={handleLogout} className="flex items-center space-x-1 text-gray-500 hover:text-gray-700">
                                <ArrowLeftOnRectangleIcon className="h-5 w-5" />
                                <span className="text-sm">Logout</span>
                            </button>
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-y-auto">
                    <div className="p-6">{children}</div>
                </main>
            </div>
        </div>
    );
}
