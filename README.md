# Subscription Management API

A production-ready REST API with a built-in dashboard for managing subscriptions.

## Tech Stack

- **Runtime**: Node.js 20+ (ES Modules)
- **Framework**: Express.js
- **Database**: SQLite via Prisma ORM
- **Auth**: JWT (access + refresh tokens) + bcrypt
- **Email**: Nodemailer (Ethereal in dev)
- **Scheduler**: node-cron
- **Security**: Helmet, CORS, rate limiting, bot protection
- **Logging**: Winston + Morgan

## Project Structure

```
subscription-management-api/
├── config/
│   ├── index.js          # App configuration
│   └── database.js       # Database connection
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   └── subscriptionController.js
├── lib/
│   └── prisma.js         # Prisma client
├── middlewares/
│   ├── auth.js           # JWT authentication
│   ├── errorHandler.js   # Global error handler
│   ├── rateLimiter.js    # Rate limiting
│   └── botProtection.js  # Bot detection
├── prisma/
│   └── schema.prisma     # Database schema
├── public/
│   └── index.html        # Frontend dashboard
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   └── subscriptionRoutes.js
├── services/
│   ├── authService.js
│   ├── subscriptionService.js
│   └── schedulerService.js
├── templates/emails/
│   └── reminder.js       # Email template
├── utils/
│   ├── AppError.js       # Custom error class
│   ├── asyncHandler.js   # Async error wrapper
│   ├── email.js          # Email sender
│   ├── logger.js         # Winston logger
│   └── token.js          # JWT helpers
├── app.js                # Express app setup
├── server.js             # Entry point
├── scheduler.js          # Cron jobs
├── package.json
├── prisma/schema.prisma
├── Dockerfile
├── docker-compose.yml
└── ecosystem.config.cjs  # PM2 config
```

## Run Locally

### Prerequisites

- Node.js 20+
- npm

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Generate Prisma client and create database
npx prisma generate
npx prisma db push

# 3. Start development server
npm run dev
```

Server runs at **http://localhost:5000**

- Dashboard: http://localhost:5000
- Health check: http://localhost:5000/health

### Production (PM2)

```bash
# Install PM2 globally
npm install -g pm2

# Start with PM2
npm run pm2:start

# Stop
npm run pm2:stop
```

---

## Run with Docker

### Using Docker Compose (recommended)

```bash
# Build and start
docker-compose up --build

# Run in background
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

Server runs at **http://localhost:5000**

### Using Docker directly

```bash
# Build image
docker build -t subscription-api .

# Run container
docker run -d \
  -p 5000:5000 \
  -v db-data:/app/prisma \
  -e JWT_ACCESS_SECRET=your-secret \
  -e JWT_REFRESH_SECRET=your-secret \
  subscription-api
```

---

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/refresh | Refresh tokens |
| POST | /api/auth/logout | Logout |

### User (requires authentication)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/user/profile | Get profile |
| PUT | /api/user/profile | Update profile |

### Subscriptions (requires authentication)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/subscriptions | Create subscription |
| GET | /api/subscriptions | List subscriptions |
| GET | /api/subscriptions/:id | Get subscription |
| PUT | /api/subscriptions/:id | Update subscription |
| PATCH | /api/subscriptions/:id/cancel | Cancel subscription |

### Query Parameters (GET /api/subscriptions)

| Parameter | Default | Description |
|-----------|---------|-------------|
| page | 1 | Page number |
| limit | 10 | Items per page |
| status | - | Filter: active, expired, cancelled |

---

## Examples

### Register

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"12345678","name":"John"}'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"12345678"}'
```

### Create Subscription

```bash
curl -X POST http://localhost:5000/api/subscriptions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{"planName":"Pro","price":29.99,"billingCycle":"monthly"}'
```

### List Subscriptions

```bash
curl http://localhost:5000/api/subscriptions?page=1&limit=10&status=active \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 5000 | Server port |
| NODE_ENV | development | Environment mode |
| DATABASE_URL | file:./prisma/dev.db | SQLite database path |
| JWT_ACCESS_SECRET | dev-secret | Access token secret |
| JWT_REFRESH_SECRET | dev-secret | Refresh token secret |
| JWT_ACCESS_EXPIRY | 15m | Access token lifetime |
| JWT_REFRESH_EXPIRY | 7d | Refresh token lifetime |
| SMTP_HOST | smtp.ethereal.email | SMTP server |
| SMTP_PORT | 587 | SMTP port |
| SMTP_USER | - | SMTP username |
| SMTP_PASS | - | SMTP password |
| SMTP_FROM | noreply@subscriptions.io | Sender email |
| RATE_LIMIT_WINDOW_MS | 900000 | Rate limit window (ms) |
| RATE_LIMIT_MAX | 1000 | Max requests per window |
| CLIENT_URL | http://localhost:3000 | Frontend URL for CORS |

---

## Switch to PostgreSQL

1. Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. Update `.env`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/mydb
```

3. Run:
```bash
npx prisma db push
```

---

## License

MIT
