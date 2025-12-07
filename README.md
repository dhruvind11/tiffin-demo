# Tiffin Subscription Web Application

A complete single-page web application for managing tiffin (meal) subscriptions with multi-store support. Built with React, TypeScript, and localStorage for data persistence.

## Features

### Customer Features
- Browse available tiffin stores
- View meal plans (Single Day, 6-Day Weekly, 26-Day Monthly)
- Custom date selection for subscriptions
- Add-ons selection (plan-level and date-specific)
- Global and per-day comments
- Payment mode selection (Online/Offline)
- Subscription management (view, pause, resume)
- Notifications for subscription expiry and bills

### Store Admin Features
- Store profile management
- Plan and add-on management (CRUD)
- Subscription tracking and payment status updates
- Daily preparation sheet with:
  - Total meal count
  - Add-on breakdown
  - Customer list with comments
  - CSV download and print functionality
- Daily delivery sheet with delivery status tracking
- Analytics dashboard

### Super Admin Features
- Store management (CRUD, activation/deactivation)
- User management across all roles
- Global analytics (revenue, subscriptions)
- Store-wise revenue tracking
- System configuration:
  - Default commission rate
  - Notification days before expiry
  - Global tax percentage
- Background job runner for notifications and billing
- Data reset functionality

## Technology Stack

- **Framework**: React 18 + TypeScript
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **State Management**: React Context + Hooks
- **Data Persistence**: Browser localStorage
- **Build Tool**: Vite

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The application will start at `http://localhost:5173`

### Build

```bash
npm run build
```

### Production Preview

```bash
npm run preview
```

## Demo Accounts

### Super Admin
- **Email**: admin@tiffin.com
- **Password**: admin123

### Store Admin
- **Email**: maharaj@store.com
- **Password**: store123

### Customer
- **Email**: rahul@customer.com
- **Password**: customer123

## Data Storage

All data is stored in browser localStorage with the following keys:

- `tiffin_users` - User accounts
- `tiffin_stores` - Store information
- `tiffin_plans` - Meal plans
- `tiffin_addons` - Add-ons
- `tiffin_subscriptions` - Customer subscriptions
- `tiffin_subscription_dates` - Delivery dates and details
- `tiffin_invoices` - Generated bills
- `tiffin_notifications` - User notifications
- `tiffin_config` - Application configuration
- `tiffin_current_user` - Current logged-in user

### Resetting Data

To reset the application to demo data:
1. Login as Super Admin
2. Navigate to Configuration
3. Click "Reset to Demo Data"

Or clear localStorage manually:
```javascript
localStorage.clear();
```

## Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── Button.tsx
│   ├── Layout.tsx
│   ├── ProtectedRoute.tsx
│   └── Toast.tsx
├── context/             # React Context providers
│   └── AuthContext.tsx
├── pages/               # Page components
│   ├── customer/        # Customer dashboard pages
│   ├── store-admin/     # Store admin pages
│   ├── super-admin/     # Super admin pages
│   └── Login.tsx
├── services/            # Business logic services
│   ├── storageService.ts
│   └── notificationService.ts
├── types/               # TypeScript type definitions
│   └── index.ts
├── utils/               # Utility functions
│   └── helpers.ts
├── App.tsx              # Main app with routing
└── main.tsx             # Application entry point
```

## Key Features Explained

### Custom Date Selection
- Single Day: Select exactly 1 date
- 6-Day Weekly: Select exactly 6 dates
- 26-Day Monthly: Preselects 26 consecutive days, allows customization

### Add-ons System
- **Plan-level**: Apply add-ons to all selected dates
- **Date-level**: Customize add-ons for specific dates

### Comments System
- **Global comments**: Apply to entire subscription (e.g., "No onion")
- **Date-specific comments**: Apply to individual days (e.g., "Extra spicy today")

### Notification System
- Automatically checks for subscriptions ending soon
- Generates bills for expired subscriptions
- Manual trigger available via Super Admin dashboard

### Payment Handling
- **Online**: Simulated payment, immediately marked as PAID
- **Offline**: Marked as PENDING, store admin can mark as PAID later

## Extending to a Real Backend

To migrate from localStorage to a real backend:

1. **Replace storageService** with API calls:
   ```typescript
   // Instead of:
   const users = storageService.getUsers();

   // Use:
   const users = await fetch('/api/users').then(r => r.json());
   ```

2. **Add authentication service**:
   - Replace localStorage auth with JWT tokens
   - Implement proper session management
   - Add refresh token logic

3. **Migrate data models**:
   - Use the existing TypeScript interfaces
   - Create database schema matching the types
   - Implement proper relationships and foreign keys

4. **Add real payment integration**:
   - Integrate Stripe/Razorpay for online payments
   - Add webhook handlers for payment confirmation

5. **Implement real-time notifications**:
   - Use WebSockets or Server-Sent Events
   - Implement push notifications

6. **Add background jobs**:
   - Use cron jobs or task queues (Bull, BullMQ)
   - Schedule notification checks daily
   - Auto-generate invoices for expired subscriptions

7. **Add file upload**:
   - Store logos on cloud storage (S3, Cloudinary)
   - Replace URL inputs with file upload components

## License

This is a demo application for educational purposes.
