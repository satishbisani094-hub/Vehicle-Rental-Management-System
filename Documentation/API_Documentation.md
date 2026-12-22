# Vehicle Rental Management System – API Documentation

## 1. Introduction

This document describes the REST APIs developed for the Vehicle Rental Management System.

The backend is built using Node.js, Express.js, and MongoDB Atlas.

## 2. Base URL

During local development:

```text
http://localhost:5000
```

API base path:

```text
http://localhost:5000/api
```

## 3. Authentication

Protected APIs require a valid JWT token.

Add the following header in Postman:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

The system supports two roles:

- Admin
- Customer

Public APIs do not require a token. Protected APIs require authentication and may also require a specific role.

## 4. Authentication APIs

Base path:

```text
/api/auth
```

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a customer |
| POST | `/api/auth/login` | Login for an account |

### Customer Registration

**Method:** POST

**URL:** `/api/auth/register`

Example request:

```json
{
  "name": "Test Customer",
  "email": "customer@example.com",
  "password": "Customer@123",
  "phone": "9876543210"
}
```

### Login

**Method:** POST

**URL:** `/api/auth/login`

Example request:

```json
{
  "email": "customer@example.com",
  "password": "Customer@123"
}
```

A successful login returns authentication information, including a JWT token.

## 5. Vehicle Management APIs

Base path:

```text
/api/vehicles
```

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/vehicles` | Public | Get all vehicles |
| GET | `/api/vehicles/:id` | Public | Get vehicle by ID |
| POST | `/api/vehicles` | Admin | Add a vehicle |
| PUT | `/api/vehicles/:id` | Admin | Update a vehicle |
| DELETE | `/api/vehicles/:id` | Admin | Delete a vehicle |

### Add Vehicle

**Method:** POST

**URL:** `/api/vehicles`

Example request:

```json
{
  "vehicleName": "Swift",
  "vehicleType": "car",
  "registrationNumber": "TS09AB1234",
  "brand": "Maruti Suzuki",
  "model": "Swift",
  "manufacturingYear": 2024,
  "fuelType": "petrol",
  "transmission": "manual",
  "seatingCapacity": 5,
  "pricePerDay": 1500,
  "status": "available",
  "description": "Comfortable family car"
}
```

## 6. Booking Management APIs

Base path:

```text
/api/bookings
```

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/bookings` | Customer | Create a booking |
| GET | `/api/bookings/my-bookings` | Customer | View own bookings |
| PUT | `/api/bookings/:id/cancel` | Customer | Cancel own booking |
| GET | `/api/bookings` | Admin | View all bookings |
| PUT | `/api/bookings/:id/status` | Admin | Update booking status |

### Create Booking

**Method:** POST

**URL:** `/api/bookings`

Example request:

```json
{
  "vehicleId": "VEHICLE_OBJECT_ID",
  "pickupDate": "2027-01-10",
  "returnDate": "2027-01-13"
}
```

The backend calculates the booking duration and total amount.

### Update Booking Status

**Method:** PUT

**URL:** `/api/bookings/BOOKING_ID/status`

Example request:

```json
{
  "status": "confirmed"
}
```

## 7. Payment Management APIs

Base path:

```text
/api/payments
```

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/payments` | Customer | Make a payment |
| GET | `/api/payments/my-payments` | Customer | View own payment history |
| GET | `/api/payments/my-payments/:id` | Customer | View own payment by ID |
| GET | `/api/payments` | Admin | View all payments |
| GET | `/api/payments/:id` | Admin | View payment by ID |
| PUT | `/api/payments/:id/status` | Admin | Update payment status |
| PUT | `/api/payments/:id/refund` | Admin | Process refund |

### Make Payment

**Method:** POST

**URL:** `/api/payments`

Example request:

```json
{
  "bookingId": "BOOKING_OBJECT_ID",
  "paymentMethod": "UPI"
}
```

A payment can be made only for an eligible confirmed booking belonging to the customer.

**Note:** Payment processing and refunds are simulated in this project. No real bank or payment gateway transaction takes place.

## 8. Rental Management APIs

Base path:

```text
/api/rentals
```

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/rentals/start/:bookingId` | Admin | Start a rental |
| GET | `/api/rentals` | Admin | View all rentals |
| GET | `/api/rentals/:id` | Admin | View rental by ID |
| PUT | `/api/rentals/:id/complete` | Admin | Complete a rental |
| GET | `/api/rentals/my-rentals` | Customer | View own rentals |

### Start Rental

**Method:** POST

**URL:** `/api/rentals/start/BOOKING_ID`

The backend checks booking confirmation and successful payment before starting the rental.

### Complete Rental

**Method:** PUT

**URL:** `/api/rentals/RENTAL_ID/complete`

Example request:

```json
{
  "actualReturnDate": "2027-01-13"
}
```

The backend calculates any applicable late fee and updates the rental status.

## 9. User Management APIs

Base path:

```text
/api/users
```

The User Management module provides customer profile operations and administrator user-management operations.

### Customer APIs

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/users/profile` | Customer | View own profile |
| PUT | `/api/users/profile` | Customer | Update own profile |

### Admin APIs

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/users` | Admin | View all users |
| GET | `/api/users/:id` | Admin | View user by ID |
| PUT | `/api/users/:id` | Admin | Update user by ID |
| DELETE | `/api/users/:id` | Admin | Delete user by ID |

### 9.1 View Own Profile

**Method:** GET

**URL:**

```text
/api/users/profile
```

**Access:** Customer

Returns the profile information of the authenticated customer.

### 9.2 Update Own Profile

**Method:** PUT

**URL:**

```text
/api/users/profile
```

**Access:** Customer

Updates the authenticated customer's profile information.

Example request:

```json
{
  "name": "Updated Customer",
  "phone": "9876543210"
}
```

### 9.3 View All Users

**Method:** GET

**URL:**

```text
/api/users
```

**Access:** Admin

Returns the list of registered users.

### 9.4 View User by ID

**Method:** GET

**URL:**

```text
/api/users/USER_ID
```

**Access:** Admin

Returns the details of a particular user.

### 9.5 Update User by ID

**Method:** PUT

**URL:**

```text
/api/users/USER_ID
```

**Access:** Admin

Updates the information of a selected user.

### 9.6 Delete User by ID

**Method:** DELETE

**URL:**

```text
/api/users/USER_ID
```

**Access:** Admin

Deletes a selected user record.

### User Management Security

- Customer routes require customer authentication.
- Admin routes require administrator authentication.
- The `protect` middleware verifies the JWT token.
- The `authorizeRoles` middleware checks the user's role.


## 10. HTTP Status Codes

Common HTTP status codes used by REST APIs include:

| Status code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Bad request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict |
| 500 | Internal server error |

The actual status returned depends on the API operation and its validation.

## 11. Postman Testing

The backend APIs are tested using Postman.

The exported collection is available at:

```text
Documentation/postman/Vehicle-Rental-Management-System.postman_collection.json
```

The collection contains six modules:

1. Authentication
2. Vehicle Management
3. Booking Management
4. Payment Management
5. Rental Management
6. User Management

## 12. Conclusion

The Vehicle Rental Management System provides REST APIs for managing the main vehicle rental operations.

The APIs use JWT authentication, role-based authorization, and MongoDB database operations to support secure backend functionality.