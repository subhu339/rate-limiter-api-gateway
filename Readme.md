# Rate Limiter + API Gateway

A rate limiter that blocks users who exceed X requests per minute.

## File Structure

```
rate-limiter/
├── src/
│   ├── server.js        ← entry point, wires everything
│   ├── rateLimiter.js   ← the core logic (traffic cop)
│   ├── redisClient.js   ← Redis connection
│   └── routes.js        ← your actual API endpoints
├── tests/
│   └── test.js          ← fires 8 requests to test the limiter
├── .env                 ← config (limit, window, port)
├── docker-compose.yml   ← starts Redis + app together
├── Dockerfile
└── package.json
```

## How to Run

### Option A — With Docker (easiest)
```bash
docker-compose up
```
That's it. Redis + app both start.

### Option B — Without Docker
```bash
# 1. Install Redis on your machine (or have it running)
# 2. Install dependencies
npm install

# 3. Start server
npm start
```

## Test It

```bash
# In a separate terminal, run the test script
node tests/test.js
```

You should see:
```
✅ Request 1: Status 200 | Remaining: 4
✅ Request 2: Status 200 | Remaining: 3
✅ Request 3: Status 200 | Remaining: 2
✅ Request 4: Status 200 | Remaining: 1
✅ Request 5: Status 200 | Remaining: 0
🚫 Request 6: Status 429 | Remaining: 0
   → Limit is 5 requests per 60s. Try again in 54s.
🚫 Request 7: Status 429 | Remaining: 0
🚫 Request 8: Status 429 | Remaining: 0
```

## API Endpoints

| Endpoint | Rate Limited? | Description |
|----------|---------------|-------------|
| GET /health | No | Check if server is up |
| GET /api/products | Yes | Get product list |
| GET /api/user/:id | Yes | Get user by ID |

## Config (.env)

| Variable | Default | Meaning |
|----------|---------|---------|
| RATE_LIMIT_MAX | 5 | Max requests allowed |
| RATE_LIMIT_WINDOW_SEC | 60 | Per how many seconds |
| PORT | 3000 | Server port |
| REDIS_URL | redis://localhost:6379 | Redis connection |

## How the Rate Limiter Works (Algorithm)

```
Request comes in
       ↓
Check Redis: does key "rate_limit:<IP>" exist?
       ↓
  NO → set count = 1, start 60s timer → ALLOW
       ↓
  YES → count < limit? → ALLOW + increment count
      → count >= limit? → BLOCK with 429
```