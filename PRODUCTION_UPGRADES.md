# HelpNest Backend - Production-Level Upgrades

## Overview

This document outlines all production-level improvements implemented for the HelpNest backend to ensure enterprise-grade quality, security, scalability, and maintainability.

---

## 1. Constants Management

**File:** `src/constants/index.js`

Centralized constants to avoid hardcoding values:

```javascript
export const ROLES = {
  CUSTOMER: 'customer',
  PROFESSIONAL: 'professional',
};

export const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

export const API_LIMITS = {
  GLOBAL: { windowMs: 15 * 60 * 1000, max: 100 },
  AUTH: { windowMs: 15 * 60 * 1000, max: 5 },
};
```

**Benefits:**
- Single source of truth
- Easy to update values globally
- Type-safe references
- Reduces bugs from typos

---

## 2. Logging System

### Winston Logger
**File:** `src/config/logger.js`

Structured logging with Winston:
- Logs to console and files
- Separate error logs
- Timestamps for all entries
- Configurable log levels

### Request Tracking
**File:** `src/middleware/requestTracking.js`

Features:
- Unique request ID (UUID) for every request
- Request ID included in all responses via `X-Request-ID` header
- Request duration tracking
- Automatic logging of all requests

**Usage:**
```javascript
export const requestIdMiddleware = (req, res, next) => {
  req.id = uuidv4();
  res.setHeader('X-Request-ID', req.id);
  next();
};
```

**Response Examples:**
```json
{
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Server is running"
}
```

---

## 3. Enhanced Error Handling

**File:** `src/middleware/errorHandler.js`

Comprehensive error handling for:
- MongoDB duplicate key errors (code 11000)
- Mongoose validation errors
- Cast errors (invalid ID format)
- JWT authentication errors
- Token expiration errors
- All errors logged with request ID

**Error Response Format:**
```json
{
  "requestId": "request-id-here",
  "message": "Error message",
  "errors": ["field error 1", "field error 2"]
}
```

---

## 4. Soft Delete System

### User Model
Added `isActive` field (default: true)

```javascript
isActive: {
  type: Boolean,
  default: true,
}
```

### Service Model
Already has `isActive` field for soft deletion

**Usage:**
```javascript
// Get only active services
const filter = { isActive: true };
const services = await Service.find(filter);

// Soft delete (no hard delete)
await Service.findByIdAndUpdate(id, { isActive: false });
```

**Benefits:**
- Data preservation
- Easy restoration
- Historical tracking
- Compliance with regulations

---

## 5. Optimized Rating System

**Files:**
- `src/utils/ratingUtils.js` - Rating calculation utilities
- `src/controllers/reviewController.js` - Optimized review management

### Functions

#### `updateServiceRating(serviceId)`
Recalculates rating from all reviews (used on initial load or after updates)

#### `incrementServiceRating(serviceId, newRating)`
Adds new rating incrementally (used when creating review)
- Formula: `(oldTotal + newRating) / (count + 1)`
- O(1) operation instead of O(n)

#### `decrementServiceRating(serviceId, removedRating)`
Removes rating incrementally (used when deleting review)
- Formula: `(oldTotal - removedRating) / (count - 1)`
- O(1) operation

### Performance Benefits

**Before:** Recalculating all reviews on every change
```
Time: O(n) per operation
100 reviews = 100 calculations
1000 reviews = 1000 calculations
```

**After:** Incremental updates
```
Time: O(1) per operation
100 reviews = 1 calculation
1000 reviews = 1 calculation
```

---

## 6. Pagination & Filtering System

**File:** `src/utils/paginationUtils.js`

### Functions

#### `getPaginationParams(query)`
Extracts and validates page/limit from query

```javascript
const { page, limit, skip } = getPaginationParams(req.query);
// Returns: { page: 1, limit: 10, skip: 0 }
```

#### `getPaginatedResponse(data, total, page, limit)`
Formats pagination response

```json
{
  "data": [...],
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 10,
    "pages": 15,
    "hasNext": true,
    "hasPrev": false
  }
}
```

#### `buildFilterQuery(filters)`
Constructs MongoDB query from filter parameters

```javascript
const filter = buildFilterQuery({
  category: 'cleaning',
  minPrice: 50,
  maxPrice: 200,
  isActive: true
});
// Returns: { category: 'cleaning', price: { $gte: 50, $lte: 200 }, isActive: true }
```

#### `buildSortQuery(sortBy)`
Returns sorting options

Supported sorts:
- `newest` - By creation date (descending)
- `oldest` - By creation date (ascending)
- `priceHigh` - By price (descending)
- `priceLow` - By price (ascending)
- `rating` - By rating (descending)
- `popular` - By review count (descending)

### Usage Example

```javascript
export const getServices = async (req, res, next) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const sort = buildSortQuery(req.query.sortBy);

  const filter = buildFilterQuery({
    category: req.query.category,
    minPrice: req.query.minPrice,
    maxPrice: req.query.maxPrice,
    isActive: true,
  });

  const services = await Service.find(filter)
    .skip(skip)
    .limit(limit)
    .sort(sort);

  const total = await Service.countDocuments(filter);

  res.json(getPaginatedResponse(services, total, page, limit));
};
```

---

## 7. Security Enhancements

### Helmet Security Headers
**Added:** `src/app.js`

```javascript
app.use(helmet());
```

Protects against:
- XSS (Cross-Site Scripting)
- Clickjacking
- MIME type sniffing
- Strict-Transport-Security

### Rate Limiting
- Global: 100 requests per 15 minutes
- Auth endpoints: 5 requests per 15 minutes
- Per-IP tracking

### CORS Configuration
```javascript
app.use(cors());
```

### JWT Security
- Token stored in environment variables
- Signature verification on every request
- Automatic error on expiration

### Password Security
- Bcrypt hashing (10 salt rounds)
- Never returned in responses
- Selected with `.select('+password')` only when needed

---

## 8. Production Logging

### Morgan HTTP Logger
**Logs:** `METHOD URL STATUS DURATION`

```
GET /api/services 200 45ms
POST /api/auth/login 401 12ms
```

### Winston Application Logger
**Files:**
- `logs/error.log` - Errors only
- `logs/all.log` - All logs

**Example:**
```
2024-05-01 14:35:22:450 error: [550e8400-e29b-41d4-a716-446655440000] Error: Database connection failed
2024-05-01 14:35:23:120 info: [550e8400-e29b-41d4-a716-446655440001] Server started on port 5000
```

---

## 9. Request Validation

### Express-Validator Integration
Validation middleware for:
- **Auth:** name, email, password, role
- **Services:** title, description, category, price, duration
- **Bookings:** serviceId, date, time, notes
- **Reviews:** bookingId, rating, comment

**Validation Flow:**
```
Request → Validation Middleware → Error (400) OR Controller (200+)
```

---

## 10. Booking Conflict Prevention

Enhanced conflict detection:
```javascript
const existingBooking = await Booking.findOne({
  professionalId: service.professionalId,
  date: { $gte: startOfDay, $lt: endOfDay },
  time,
  status: { $ne: 'cancelled' },
});

if (existingBooking) {
  return res.status(400).json({ message: 'Time slot already booked' });
}
```

**Optimization:**
- Indexed fields: `professionalId`, `status`
- Ignores cancelled bookings
- Fast MongoDB query

---

## 11. Code Quality

### Modular Structure
```
src/
├── config/          → Database & Logger config
├── constants/       → Centralized constants
├── controllers/     → Business logic
├── middleware/      → Express middleware
├── models/          → Mongoose schemas
├── routes/          → API endpoints
└── utils/           → Helper functions
```

### Best Practices
- ✅ No hardcoded values
- ✅ No logic in routes
- ✅ Async/await with try/catch
- ✅ Error propagation via `next(error)`
- ✅ Reusable middleware
- ✅ No duplicate code

---

## 12. API Response Format

### Success Response (200)
```json
{
  "requestId": "uuid",
  "message": "Resource retrieved successfully",
  "data": {...}
}
```

### Paginated Response (200)
```json
{
  "data": [...],
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 10,
    "pages": 15,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Error Response (4xx/5xx)
```json
{
  "requestId": "uuid",
  "message": "Error description",
  "errors": ["field error 1"]
}
```

---

## 13. Environment Variables

### Required
```
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_secret
PORT=5000
NODE_ENV=development
RAZORPAY_KEY_ID=...
RAZORPAY_KEY_SECRET=...
LOG_LEVEL=info
```

---

## 14. Performance Improvements

| Metric | Improvement |
|--------|-------------|
| Rating updates | O(n) → O(1) |
| Service retrieval | Indexed queries |
| Request tracking | UUID per request |
| Error handling | Consolidated logs |
| Pagination | Limit: 10-100 items |
| Sorting | 6 preset options |

---

## 15. Monitoring & Debugging

### Request ID Tracking
Every request has unique ID for tracing:
```
Request ID: 550e8400-e29b-41d4-a716-446655440000
↓
app.js → middleware → controller → service
↓
Response includes X-Request-ID header
↓
All logs include request ID
```

### Health Check Endpoint
```
GET /api/health
Response: {
  "requestId": "...",
  "message": "Server is running",
  "timestamp": "2024-05-01T14:35:23.450Z"
}
```

---

## 16. Deployment Checklist

- ✅ Environment variables configured
- ✅ MongoDB connection tested
- ✅ Helmet security headers enabled
- ✅ CORS configured for frontend
- ✅ Rate limiting enabled
- ✅ Logging system active
- ✅ Error handling centralized
- ✅ Soft delete system in place
- ✅ Request IDs tracked
- ✅ Validation enforced
- ✅ Rating system optimized
- ✅ Pagination implemented

---

## Summary

The HelpNest backend is now production-ready with:
- **Enterprise-grade logging** - Winston + Morgan
- **Enhanced security** - Helmet, rate limiting, CORS
- **Optimized performance** - O(1) rating updates, indexed queries
- **Clean code** - Modular, no hardcoded values
- **Request tracking** - UUID for debugging
- **Comprehensive error handling** - Consistent responses
- **Scalable architecture** - Ready for growth

---
