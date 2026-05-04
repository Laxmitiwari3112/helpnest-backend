# HelpNest Backend API

A production-ready service marketplace backend built with Node.js, Express.js, MongoDB, and Mongoose.

## Project Structure

```
helpnest-backend/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Service.js
│   │   ├── Booking.js
│   │   └── Review.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── serviceController.js
│   │   ├── bookingController.js
│   │   └── reviewController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── serviceRoutes.js
│   │   ├── bookingRoutes.js
│   │   └── reviewRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── errorHandler.js
│   ├── utils/
│   │   └── jwt.js
│   ├── app.js
│   └── server.js
├── package.json
├── .env.example
└── README.md
```

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and update with your MongoDB URI and JWT secret:
```bash
cp .env.example .env
```

### 3. Start the Server
```bash
npm run dev
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication Routes (`/api/auth`)

#### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "role": "customer" or "professional"
}

Response:
{
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  }
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword123"
}

Response:
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  }
}
```

### Services Routes (`/api/services`)

#### Create Service (Professional Only)
```
POST /api/services
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "House Cleaning",
  "description": "Professional house cleaning service",
  "category": "cleaning",
  "price": 50,
  "duration": 120,
  "images": ["url1", "url2"]
}

Response: Created service object
```

#### Get All Services
```
GET /api/services?category=cleaning&minPrice=30&maxPrice=100&page=1&limit=10

Response:
{
  "message": "Services retrieved successfully",
  "services": [...],
  "pagination": {
    "total": 50,
    "page": 1,
    "pages": 5
  }
}
```

#### Get Service by ID
```
GET /api/services/:id

Response:
{
  "message": "Service retrieved successfully",
  "service": {...}
}
```

#### Update Service (Professional Only)
```
PATCH /api/services/:id
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Updated Title",
  "price": 60
}
```

#### Delete Service (Professional Only)
```
DELETE /api/services/:id
Authorization: Bearer {token}
```

### Bookings Routes (`/api/bookings`)

#### Create Booking (Customer Only)
```
POST /api/bookings
Authorization: Bearer {token}
Content-Type: application/json

{
  "serviceId": "service_id",
  "date": "2025-05-15",
  "time": "14:30",
  "notes": "Please bring your own equipment"
}

Response: Created booking object
```

#### Get User Bookings (Customer Only)
```
GET /api/bookings/user?status=pending&page=1&limit=10
Authorization: Bearer {token}
```

#### Get Professional Bookings (Professional Only)
```
GET /api/bookings/professional?status=confirmed&page=1&limit=10
Authorization: Bearer {token}
```

#### Update Booking Status
```
PATCH /api/bookings/:id
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "confirmed",
  "cancelReason": "Reason if cancelled"
}

Valid status transitions:
- pending → confirmed, cancelled
- confirmed → completed, cancelled
- completed → (no transitions)
- cancelled → (no transitions)
```

### Reviews Routes (`/api/reviews`)

#### Create Review (Customer Only)
```
POST /api/reviews
Authorization: Bearer {token}
Content-Type: application/json

{
  "bookingId": "booking_id",
  "rating": 5,
  "comment": "Excellent service, highly recommended"
}
```

#### Get Service Reviews
```
GET /api/reviews/:serviceId?page=1&limit=10
```

#### Update Review (Customer Only)
```
PATCH /api/reviews/:id
Authorization: Bearer {token}
Content-Type: application/json

{
  "rating": 4,
  "comment": "Updated comment"
}
```

#### Delete Review (Customer Only)
```
DELETE /api/reviews/:id
Authorization: Bearer {token}
```

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer {jwt_token}
```

## Role-Based Access Control

- **Customer**: Can book services, create reviews, view their bookings
- **Professional**: Can create/manage services, view professional bookings, confirm/complete bookings

## Business Logic Rules

1. Only professionals can create services
2. Only customers can book services
3. Only customers can create and manage reviews
4. Reviews can only be created for completed bookings
5. Booking status follows a defined state machine
6. Service ratings are automatically calculated from reviews
7. Passwords are hashed with bcrypt and never returned in responses

## Error Handling

The API uses standard HTTP status codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `409`: Conflict
- `500`: Internal Server Error

## Key Features

✅ User authentication with JWT
✅ Role-based access control
✅ Password hashing with bcrypt
✅ MongoDB with Mongoose schemas
✅ Comprehensive error handling
✅ Request validation
✅ Pagination support
✅ Service categorization and filtering
✅ Booking status management
✅ Dynamic service rating system
✅ Review management with CRUD operations
✅ Clean architecture with separation of concerns
✅ Production-ready code quality

## Dependencies

- **express**: Web framework
- **mongoose**: MongoDB ODM
- **cors**: Cross-origin resource sharing
- **dotenv**: Environment variable management
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication

## Development

```bash
npm run dev
```

Uses nodemon for automatic restart on file changes.

## License

ISC
