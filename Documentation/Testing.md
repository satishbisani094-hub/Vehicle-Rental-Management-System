# Vehicle Rental Management System – Testing Documentation

## 1. Introduction

Testing is performed to verify that the Vehicle Rental Management System backend APIs work correctly.

Postman is used to send HTTP requests and inspect API responses.

The application uses MongoDB Atlas to store and retrieve application data.

## 2. Testing Environment

| Component | Details |
|---|---|
| Operating System | Windows |
| Runtime | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB Atlas |
| Database Name | VehicleRentalDB |
| API Testing Tool | Postman |
| Local Server | localhost:5000 |

## 3. Testing Modules

The Postman collection contains six main testing modules.

### 3.1 Authentication Testing

Tests performed:

- Customer registration.
- Customer login.
- Admin login.
- Duplicate email validation.
- Password verification.
- JWT token generation.
- Protected route authentication.
- Role-based authorization.

Expected result:

Only authenticated users with the appropriate roles should access protected endpoints.

### 3.2 Vehicle Management Testing

Tests performed:

- Get all vehicles.
- Get vehicle by ID.
- Add a vehicle.
- Update vehicle details.
- Delete a vehicle.
- Verify admin-only access for vehicle modifications.

Expected result:

Vehicle information should be created, retrieved, updated, and deleted according to the user's permissions.

### 3.3 Booking Management Testing

Tests performed:

- Create a booking.
- View customer booking history.
- View all bookings as admin.
- Update booking status.
- Cancel an eligible booking.
- Verify customer booking ownership.
- Validate booking dates and vehicle availability.

Expected result:

Bookings should be created with calculated duration and total amount. Invalid dates and conflicting active bookings should be rejected.

### 3.4 Payment Management Testing

Tests performed:

- Customer makes a payment.
- Customer views payment history.
- Customer views payment by ID.
- Admin views all payments.
- Admin views payment by ID.
- Admin updates payment status.
- Admin processes a refund.

Expected result:

Payment records and their statuses should be managed correctly.

Note: Payment processing and refunds are simulated and are not connected to a real payment gateway.

### 3.5 Rental Management Testing

Tests performed:

- Admin starts a rental.
- Admin views all rentals.
- Admin views rental by ID.
- Admin completes a rental.
- Customer views their rental history.

Expected result:

Eligible bookings should be converted into rentals. Completing a rental should update its status and calculate applicable late fees.

### 3.6 User Management Testing

Tests performed:

- Customer views own profile.
- Customer updates own profile.
- Admin views all users.
- Admin views user by ID.
- Admin updates user information.
- Admin deletes a user.

Expected result:

Users should be able to access permitted profile operations, while administrator operations should be restricted to admin accounts.

## 4. Postman Collection Structure

The exported Postman collection contains six folders:

```text
Vehicle Rental Management System
│
├── 01 - Authentication
├── 02 - Vehicle Management
├── 03 - Booking Management
├── 04 - Payment Management
├── 05 - Rental Management
└── 06 - User Management
```

The collection contains 33 requests and 7 variables.

## 5. Authentication Testing

For protected API testing, the JWT token is provided through the Authorization header.

Example:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Separate customer and admin tokens are used to test role-based access.

## 6. Validation and Error Testing

The backend includes validation and error handling for cases such as:

- Missing required fields.
- Invalid email addresses.
- Incorrect login credentials.
- Duplicate user registration.
- Invalid or expired JWT tokens.
- Unauthorized access.
- Forbidden role access.
- Invalid MongoDB document IDs.
- Missing records.
- Invalid booking dates.
- Vehicle booking conflicts.
- Ineligible payment and rental operations.

## 7. Testing Results

The following modules have been tested using the Postman collection:

| Module | Testing status |
|---|---|
| Authentication | Completed |
| Vehicle Management | Completed |
| Booking Management | Completed |
| Payment Management | Completed |
| Rental Management | Completed |
| User Management | Completed |

## 8. Testing Tool

**Postman**

Postman is used to test REST APIs by sending HTTP requests such as GET, POST, PUT, and DELETE.

It helps verify:

- API responses.
- HTTP status codes.
- Request validation.
- Authentication.
- Authorization.
- Database operations.

## 9. Postman Collection Location

The exported collection is available at:

```text
Documentation/postman/Vehicle-Rental-Management-System.postman_collection.json
```

The collection can be imported into Postman to run the API requests.

## 10. Conclusion

The Vehicle Rental Management System backend has been tested across its six major modules using Postman.

The tests cover the main application operations, authentication, role-based authorization, data validation, and error handling.

The testing process helps verify that the implemented backend functionality works as expected.