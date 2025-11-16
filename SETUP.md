# MSME Digital Backbone - Setup Instructions

## Prerequisites

- Node.js 18+ installed
- PostgreSQL 14+ installed and running
- npm or yarn package manager

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

This will install dependencies for both client and server workspaces.

### 2. Setup Database

Make sure PostgreSQL is running, then create the database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE msme_db;

# Exit psql
\q
```

### 3. Configure Environment Variables

The `.env` file has been created in the `server` directory with default values. Update if needed:

```bash
cd server
# Edit .env file with your database credentials if different
```

### 4. Run Database Migrations

```bash
npm run db:migrate
```

This will create all the necessary tables in your database.

### 5. Seed Database with Demo Data

```bash
npm run db:seed
```

This will create:
- Demo user: `demo@msme.com` / `Demo@123`
- Sample customers, invoices, and expenses

### 6. Start Development Servers

```bash
npm run dev
```

This will start:
- Backend server on http://localhost:3000
- Frontend dev server on http://localhost:5173

## Individual Commands

### Backend Only
```bash
npm run dev:server
```

### Frontend Only
```bash
npm run dev:client
```

### Database Management
```bash
# Open Prisma Studio (Database GUI)
npm run db:studio

# Generate Prisma Client
cd server && npm run db:generate
```

## Demo Credentials

- **Email**: demo@msme.com
- **Password**: Demo@123

## Troubleshooting

### Database Connection Issues

If you get database connection errors:

1. Ensure PostgreSQL is running
2. Check credentials in `server/.env`
3. Verify database exists: `psql -U postgres -l`

### Port Already in Use

If port 3000 or 5173 is already in use:

1. Change PORT in `server/.env`
2. Change port in `client/vite.config.ts`

### Module Not Found Errors

Run `npm install` again to ensure all dependencies are installed.
