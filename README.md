# Vehicle Rental Management System

A backend REST API for managing vehicle rentals, customers, bookings, payments, and rental operations.

## Project Overview

The Vehicle Rental Management System helps customers browse vehicles, make bookings, manage payments, and view their rentals. Administrators can manage vehicles, users, bookings, payments, and rental operations.

This project is developed as a backend-focused application using Node.js, Express.js, and MongoDB.

## Technologies Used

- **Node.js** – JavaScript runtime.
- **Express.js** – Backend web framework.
- **MongoDB Atlas** – Cloud database.
- **Mongoose** – MongoDB object data modeling.
- **JWT (JSON Web Token)** – Authentication and authorization.
- **bcryptjs** – Password hashing.
- **Postman** – API development and testing.
- **dotenv** – Environment variable management.

## Main Features

### 1. Authentication
- Customer registration and login.
- Admin login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Role-based access control.

### 2. Vehicle Management
- View all available vehicles.
- View vehicle details.
- Add new vehicles.
- Update vehicle information.
- Delete vehicles.
- Admin-only vehicle management operations.

### 3. Booking Management
- Customers can create bookings.
- Customers can view their booking history.
- Customers can cancel their own bookings.
- Admins can view all bookings.
- Admins can update booking status.
- Booking date and availability validation.

### 4. Payment Management
- Customers can make payments for eligible bookings.
- Customers can view payment history.
- Admins can view and manage payments.
- Admins can update payment status.
- Refund status management.

**Note:** Payment processing in this project is simulated. It is not connected to a real payment gateway.

### 5. Rental Management
- Admins can start rentals for eligible bookings.
- Admins can view rental records.
- Admins can complete rentals.
- Late fees are calculated when applicable.
- Customers can view their rental history.

### 6. User Management
- View and manage user records.
- View user profiles.
- Update user information.
- Role-based access restrictions.

Refer to the API documentation for the exact available endpoints and permissions.

## Project Structure

```text
Vehicle-Rental-Management-System/
│
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── scripts/
│   │
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── Documentation/
│   ├── API_Documentation.md
│   ├── AuthenticationFlow.md
│   ├── DatabaseDesign.md
│   ├── ProjectOverview.md
│   ├── Testing.md
│   └── postman/
│       └── Vehicle-Rental-Management-System.postman_collection.json
│
├── .gitignore
├── package.json
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- MongoDB Atlas account
- Postman

### Step 1: Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

```bash
cd Vehicle-Rental-Management-System
```

### Step 2: Install backend dependencies

```bash
cd Backend
npm install
```

### Step 3: Configure environment variables

Create a `.env` file inside the `Backend` folder using `.env.example` as a reference.

Configure the required values:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret

ADMIN_NAME=Your Admin Name
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Use the exact variable names expected by your application. Never upload your actual `.env` file or credentials to GitHub.

### Step 4: Start the development server

```bash
npm run dev
```

Expected terminal output:

```text
MongoDB Connected Successfully!
Database Name: VehicleRentalDB
Server running on port 5000
```

### Step 5: Verify the server

Open the following URL in your browser:

```text
http://localhost:5000
```

Expected response:

```json
{
  "success": true,
  "message": "Vehicle Rental Management System API is running"
}
```

## API Base URL

```text
http://localhost:5000/api
```

| Module | Base path |
|---|---|
| Authentication | `/auth` |
| Vehicle Management | `/vehicles` |
| Booking Management | `/bookings` |
| Payment Management | `/payments` |
| Rental Management | `/rentals` |
| User Management | `/users` |

For exact request methods, endpoint paths, request bodies, and responses, see `Documentation/API_Documentation.md`.

## Authentication and Authorization

The application uses JWT authentication.

1. A user logs in with their credentials.
2. The backend verifies the password.
3. A JWT token is generated.
4. The client sends the token in the Authorization header.
5. Middleware verifies the token and checks the user's role.
6. Access is granted or denied according to permissions.

Example Authorization header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

The system supports customer and admin roles.

## Database Models

The project uses MongoDB with Mongoose models for:

- User
- Vehicle
- Booking
- Payment
- Rental

See `Documentation/DatabaseDesign.md` for the database design.

## API Testing

The APIs were tested using Postman.

The exported Postman collection is available at:

```text
Documentation/postman/Vehicle-Rental-Management-System.postman_collection.json
```

Import this collection into Postman to explore and test the API requests.

See `Documentation/Testing.md` for testing details.

## Documentation

| File | Description |
|---|---|
| `ProjectOverview.md` | Project introduction and objectives |
| `API_Documentation.md` | API endpoints and request details |
| `AuthenticationFlow.md` | Authentication and authorization flow |
| `DatabaseDesign.md` | Database models and structure |
| `Testing.md` | API testing information |

## Future Enhancements

- Develop a responsive frontend.
- Integrate a real payment gateway.
- Add vehicle image uploads.
- Add email and booking notifications.
- Deploy the backend to a cloud hosting platform.
- Add automated unit and integration tests.

## Author

**Project:** Vehicle Rental Management System  
**Focus:** Backend Development  
**Technology:** Node.js, Express.js, MongoDB

