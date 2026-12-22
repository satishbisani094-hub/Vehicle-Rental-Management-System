# Vehicle Rental Management System – Project Overview

## 1. Introduction

The Vehicle Rental Management System is a backend application developed to manage vehicle rental operations. It provides functionality for customers and administrators to manage vehicles, bookings, payments, rentals, and user information.

The application provides REST APIs that allow different operations to be performed securely through HTTP requests.

## 2. Objectives

- Develop a backend system for vehicle rental management.
- Provide secure customer registration and login.
- Implement admin and customer role-based access.
- Manage vehicle information and availability.
- Allow customers to book vehicles.
- Manage payment records and refunds.
- Track rental operations.
- Store application data in MongoDB.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| JavaScript | Programming language |
| Node.js | Runtime environment |
| Express.js | Backend framework |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modeling |
| bcryptjs | Password hashing |
| JSON Web Token | Authentication |
| Postman | API testing |

## 4. Main Modules

### Authentication
Handles customer registration, login, password verification, JWT generation, and role-based authorization.

### Vehicle Management
Allows users to view vehicle information. Administrators can add, update, and delete vehicles.

### Booking Management
Allows customers to create bookings, view their booking history, and cancel eligible bookings. Administrators can manage booking records and statuses.

### Payment Management
Maintains payment records, payment statuses, transaction IDs, and refund information. Payment operations are simulated.

### Rental Management
Allows administrators to start and complete rentals and manage rental records. Customers can view their rental history.

### User Management
Provides user profile and administrative user-management operations according to the implemented permissions.

## 5. User Roles

**Admin**
- Manage vehicles.
- View and manage bookings.
- Manage payment records and refunds.
- Start and complete rentals.
- Manage user records.

**Customer**
- Register and log in.
- View vehicles.
- Create bookings.
- View and cancel eligible bookings.
- Make payments for eligible bookings.
- View payment and rental history.

## 6. Database

The application uses MongoDB Atlas with Mongoose models.

Main models:
- User
- Vehicle
- Booking
- Payment
- Rental

## 7. Security

- Passwords are hashed using bcryptjs.
- JWT tokens are used for authentication.
- Protected routes require valid authentication.
- Role-based middleware restricts admin operations.
- Customers can access their own protected records.

## 8. API Testing

Postman is used to test the backend API requests, including authentication, vehicle management, booking management, payment management, rental management, and user management.

The exported Postman collection is stored in the `postman` folder inside the Documentation directory.

## 9. Future Enhancements

- Develop a frontend application.
- Integrate a real payment gateway.
- Add vehicle image upload functionality.
- Add email notifications.
- Deploy the application to a cloud platform.
- Implement automated testing.

## 10. Conclusion

The Vehicle Rental Management System provides a structured backend solution for managing vehicle rental activities. It demonstrates REST API development, database operations, authentication, authorization, and modular backend architecture using JavaScript technologies.