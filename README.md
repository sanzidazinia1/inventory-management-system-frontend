# Inventory Management System - Frontend

A modern React/Next.js frontend for the inventory management system built with Java Spring Boot.

## 🚀 Features

### Authentication

-   User registration and login
-   Session-based authentication
-   Automatic logout on unauthorized access
-   Profile management

### Product Management

-   View all products in a searchable table
-   Add new products with detailed information
-   Edit existing products
-   Delete products
-   Low stock alerts and status indicators
-   Product analytics and insights

### Stock Management

-   Record stock-in transactions (receiving inventory)
-   Record stock-out transactions (selling/removing inventory)
-   View transaction history with filtering
-   Search transactions by product or notes
-   Real-time stock level updates

### Analytics & Reporting

-   Dashboard overview with key metrics
-   Low stock alerts and warnings
-   Recent transaction summaries
-   Inventory value calculations
-   Transaction analytics

### User Interface

-   Responsive design for mobile and desktop
-   Modern, clean interface with Tailwind CSS
-   Toast notifications for user feedback
-   Modal forms for data entry
-   Comprehensive navigation and sidebar

## 🛠 Technology Stack

-   **Next.js 15** - React framework with App Router
-   **React 19** - Modern React with hooks
-   **Tailwind CSS** - Utility-first CSS framework
-   **Heroicons** - Beautiful SVG icons
-   **Axios** - HTTP client for API calls
-   **React Hot Toast** - Elegant toast notifications

## 📁 Project Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── auth/              # Authentication pages
│   │   │   ├── login/         # Login page
│   │   │   └── register/      # Registration page
│   │   ├── dashboard/         # Dashboard pages
│   │   │   ├── products/      # Product management
│   │   │   ├── transactions/  # Stock transactions
│   │   │   └── analytics/     # Analytics dashboard
│   │   ├── globals.css        # Global styles
│   │   ├── layout.js          # Root layout
│   │   └── page.js            # Landing page
│   ├── components/            # Reusable components
│   │   └── DashboardLayout.js # Dashboard layout wrapper
│   ├── contexts/              # React contexts
│   │   └── AuthContext.js     # Authentication context
│   └── lib/                   # Utility libraries
│       └── api.js             # API client and endpoints
├── public/                    # Static assets
├── package.json              # Dependencies and scripts
└── README.md                 # This file
```

## 🔧 Setup & Installation

1. **Install dependencies:**

    ```bash
    npm install
    ```

2. **Start development server:**

    ```bash
    npm run dev
    ```

3. **Access the application:**
   Open http://localhost:3000 in your browser

## 🔌 API Integration

The frontend connects to the Spring Boot backend at `http://localhost:8080/api`. Make sure the backend server is running before using the frontend.

### API Endpoints Used:

-   **Authentication:** `/api/auth/*`
-   **Products:** `/api/products/*`
-   **Transactions:** `/api/transactions/*`

## 📱 Usage Guide

### Getting Started

1. **Visit the landing page** - Overview of features and navigation
2. **Register an account** - Create your user account
3. **Login** - Access the dashboard

### Managing Products

1. **Navigate to Products** - View all products in a table
2. **Add Product** - Click "Add Product" and fill in details
3. **Edit Product** - Click the pencil icon on any product
4. **Delete Product** - Click the trash icon (with confirmation)
5. **Search Products** - Use the search bar to filter results

### Managing Stock

1. **Navigate to Transactions** - View transaction history
2. **Stock In** - Click "Stock In" to add inventory
3. **Stock Out** - Click "Stock Out" to remove inventory
4. **Filter Transactions** - Use filters to view specific types
5. **Search Transactions** - Find specific transactions

### Viewing Analytics

1. **Navigate to Analytics** - View dashboard insights
2. **Key Metrics** - See total products, low stock alerts, etc.
3. **Low Stock Alerts** - Red banner shows products needing attention
4. **Recent Transactions** - Quick view of latest activity
5. **Inventory Summary** - Detailed analytics breakdown

## 🎨 Customization

### Styling

-   **Tailwind CSS** - Modify classes for different styling
-   **Colors** - Update color schemes in component files
-   **Layout** - Adjust responsive breakpoints and spacing

### API Configuration

-   **Base URL** - Change API endpoint in `src/lib/api.js`
-   **Timeout** - Adjust request timeouts in axios config
-   **Error Handling** - Customize error messages and handling

## 🔒 Security Features

-   **Session Management** - Automatic session validation
-   **CSRF Protection** - Uses cookies for secure requests
-   **Input Validation** - Client-side form validation
-   **Error Handling** - Secure error messages without exposing internals

## 📋 Available Scripts

-   `npm run dev` - Start development server
-   `npm run build` - Build for production
-   `npm start` - Start production server
-   `npm run lint` - Run ESLint

## 🚀 Production Deployment

1. **Build the application:**

    ```bash
    npm run build
    ```

2. **Start production server:**

    ```bash
    npm start
    ```

3. **Environment Variables:**
    - Configure API base URL for production
    - Set up proper CORS settings on backend

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is part of a simple inventory management system for educational purposes.
