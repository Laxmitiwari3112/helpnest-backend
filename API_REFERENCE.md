# HelpNest API Reference Guide

## Table of Contents
1. [Response Format](#response-format)
2. [Pagination](#pagination)
3. [Filtering & Sorting](#filtering--sorting)
4. [Error Handling](#error-handling)
5. [Request IDs](#request-ids)

---

## Response Format

### Success Response (200)
```json
{
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Resource retrieved successfully",
  "data": {...}
}
```

### Paginated List Response (200)
```json
{
  "data": [
    { "id": "1", "name": "Service 1" },
    { "id": "2", "name": "Service 2" }
  ],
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
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Error description",
  "errors": ["field error 1", "field error 2"]
}
```

---

## Pagination

### Query Parameters
- `page` - Page number (default: 1, min: 1)
- `limit` - Items per page (default: 10, max: 100)

### Examples

#### Get First Page of Services
```bash
GET /api/services?page=1&limit=10
```

Response:
```json
{
  "data": [...10 services...],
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

#### Get Page 3 with Custom Limit
```bash
GET /api/services?page=3&limit=20
```

Response:
```json
{
  "data": [...20 services...],
  "pagination": {
    "total": 150,
    "page": 3,
    "limit": 20,
    "pages": 8,
    "hasNext": true,
    "hasPrev": true
  }
}
```

#### Check if More Pages Available
```bash
if (response.pagination.hasNext) {
  // Fetch next page
  nextPage = response.pagination.page + 1;
}
```

---

## Filtering & Sorting

### Service Filtering

#### Filter by Category
```bash
GET /api/services?category=cleaning
```

Supported categories:
- cleaning
- plumbing
- electrical
- carpentry
- tutoring
- fitness
- design
- writing
- photography
- other

#### Filter by Price Range
```bash
# Only services >= $50
GET /api/services?minPrice=50

# Only services <= $200
GET /api/services?maxPrice=200

# Price range $50-$200
GET /api/services?minPrice=50&maxPrice=200
```

#### Combine Filters with Pagination
```bash
GET /api/services?category=cleaning&minPrice=50&maxPrice=200&page=1&limit=20
```

### Service Sorting

#### Sort Options
- `newest` - Sort by creation date (newest first) - **Default**
- `oldest` - Sort by creation date (oldest first)
- `priceHigh` - Sort by price (highest first)
- `priceLow` - Sort by price (lowest first)
- `rating` - Sort by rating (highest first)
- `popular` - Sort by review count (most reviewed first)

#### Examples
```bash
# Get newest services
GET /api/services?sortBy=newest

# Get cheapest services
GET /api/services?sortBy=priceLow

# Get highest rated services
GET /api/services?sortBy=rating

# Get most popular services
GET /api/services?sortBy=popular
```

#### Complex Query
```bash
# Cleaning services, $50-$200, sorted by price (lowest), page 2
GET /api/services?category=cleaning&minPrice=50&maxPrice=200&sortBy=priceLow&page=2&limit=15
```

### Booking Filtering

#### Filter by Status
```bash
# Get pending bookings
GET /api/bookings/user?status=pending

# Get confirmed bookings
GET /api/bookings/user?status=confirmed

# Get completed bookings
GET /api/bookings/user?status=completed
```

Supported statuses:
- pending
- confirmed
- completed
- cancelled

#### With Pagination
```bash
GET /api/bookings/user?status=completed&page=1&limit=20
```

---

## Error Handling

### HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | Resource retrieved |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid input or slot taken |
| 401 | Unauthorized | Invalid token |
| 403 | Forbidden | No access permission |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate email |
| 500 | Server Error | Unexpected error |

### Error Response Examples

#### Validation Error (400)
```json
{
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Validation failed",
  "errors": [
    "Email must be valid",
    "Password must be at least 6 characters"
  ]
}
```

#### Booking Conflict (400)
```json
{
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Time slot already booked"
}
```

#### Not Found (404)
```json
{
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Service not found"
}
```

#### JWT Error (401)
```json
{
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Invalid or expired token"
}
```

---

## Request IDs

### What is a Request ID?

A **Request ID** is a unique identifier (UUID) for every API request. It helps track requests through logs and responses.

### In Responses

Every API response includes a request ID:
```json
{
  "requestId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Success"
}
```

### In Response Headers

The request ID is also returned in the `X-Request-ID` header:
```
X-Request-ID: 550e8400-e29b-41d4-a716-446655440000
```

### In Logs

All server logs include the request ID:
```
2024-05-01 14:35:22:450 info: [550e8400-e29b-41d4-a716-446655440000] POST /api/services - 201 - 45ms
2024-05-01 14:35:23:120 error: [550e8400-e29b-41d4-a716-446655440000] Database error occurred
```

### Usage for Debugging

If something goes wrong:
1. Note the request ID from response
2. Check logs with that request ID
3. Share request ID with support team
4. Trace full request lifecycle in logs

Example:
```bash
# Get request ID from failed request
Request ID: 550e8400-e29b-41d4-a716-446655440000

# Search logs for this ID
grep "550e8400-e29b-41d4-a716-446655440000" logs/all.log
```

---

## Complete API Query Examples

### Example 1: Search Services
```bash
# Find affordable cleaning services, sorted by price
GET /api/services?category=cleaning&maxPrice=100&sortBy=priceLow&page=1&limit=20

Response:
{
  "data": [
    { "id": "1", "title": "Basic Cleaning", "price": 30, "rating": 4.5 },
    { "id": "2", "title": "House Cleaning", "price": 50, "rating": 4.8 },
    ...18 more items...
  ],
  "pagination": {
    "total": 45,
    "page": 1,
    "limit": 20,
    "pages": 3,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Example 2: Check Booking History
```bash
# Get customer's completed bookings
GET /api/bookings/user?status=completed&page=1&limit=10

Response:
{
  "message": "User bookings retrieved successfully",
  "data": [...10 completed bookings...],
  "pagination": {
    "total": 23,
    "page": 1,
    "limit": 10,
    "pages": 3,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Example 3: Get Service Reviews
```bash
# Get reviews for a service, sorted by newest
GET /api/reviews/service_id_123?page=1&limit=5

Response:
{
  "message": "Service reviews retrieved successfully",
  "data": [
    {
      "id": "review1",
      "rating": 5,
      "comment": "Excellent service!",
      "user": { "name": "John Doe" },
      "createdAt": "2024-05-01T14:35:22Z"
    },
    ...4 more reviews...
  ],
  "pagination": {
    "total": 42,
    "page": 1,
    "limit": 5,
    "pages": 9,
    "hasNext": true,
    "hasPrev": false
  }
}
```

---

## Best Practices

### 1. Always Handle Request IDs
```javascript
// Store request ID for error reporting
const response = await fetch('/api/services');
const data = await response.json();
if (!response.ok) {
  console.error('Request ID:', data.requestId);
  console.error('Error:', data.message);
}
```

### 2. Implement Pagination
```javascript
// Load items in batches instead of all at once
const page1 = await fetch('/api/services?page=1&limit=20');
const data1 = await page1.json();

if (data1.pagination.hasNext) {
  const page2 = await fetch(`/api/services?page=2&limit=20`);
  // ...
}
```

### 3. Use Filters for Better UX
```javascript
// Filter before pagination to reduce data transfer
const query = `?category=cleaning&minPrice=50&maxPrice=200&sortBy=rating&page=1&limit=10`;
const response = await fetch(`/api/services${query}`);
```

### 4. Handle Errors Gracefully
```javascript
try {
  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    console.error(`Error [${data.requestId}]: ${data.message}`);
    if (data.errors) {
      data.errors.forEach(error => console.error(`  - ${error}`));
    }
  }
} catch (error) {
  console.error('Network error:', error);
}
```

---
