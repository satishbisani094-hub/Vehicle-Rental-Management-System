# Vehicle Rental Management System – Authentication Flow

## 1. Introduction

Authentication is an important part of the Vehicle Rental Management System. It verifies the identity of users before allowing them to access protected API endpoints.

The application uses:
- Node.js
- Express.js
- MongoDB
- Mongoose
- bcryptjs
- JSON Web Token (JWT)

The system supports two roles:
1. Admin
2. Customer

## 2. User Registration

Customers can create an account using the registration API.

### Registration Process

1. Customer sends name, email, password, and other required details.
2. Backend validates the input.
3. Backend checks whether the email already exists.
4. Password is hashed using bcryptjs.
5. User information is saved in MongoDB.
6. The registered customer account is returned without exposing the password.

### Password Hashing

Passwords are not stored as plain text.

The bcryptjs library converts the original password into a secure hash before storing it in the database.

## 3. User Login

Customers and administrators use the login API to authenticate.

### Login Process

1. User enters email and password.
2. Backend searches for the user in MongoDB.
3. Backend retrieves the stored password hash.
4. bcryptjs compares the entered password with the stored hash.
5. If the password is correct, the backend generates a JWT token.
6. The login response provides the authentication token and user information.

If the credentials are incorrect, the backend returns an authentication error.

## 4. JWT Authentication

JWT stands for JSON Web Token.

It is used to verify the identity of an authenticated user when accessing protected routes.

### JWT Process

1. User logs in successfully.
2. Backend generates a token using the configured JWT secret.
3. Client receives the token.
4. Client sends the token with future protected API requests.
5. Authentication middleware verifies the token.
6. If valid, the request continues.
7. If invalid or expired, access is rejected.

### Authorization Header

The token is sent using the following format:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## 5. Authentication Middleware

The `protect` middleware checks whether a valid JWT token is provided.

Its responsibilities include:

- Reading the Authorization header.
- Extracting the Bearer token.
- Verifying the JWT token.
- Identifying the authenticated user.
- Allowing access to the protected controller if verification succeeds.
- Rejecting invalid or expired tokens.

## 6. Role-Based Authorization

The application uses role-based authorization to control access.

The `authorizeRoles` middleware checks the role of the authenticated user.

### Admin Permissions

- Add, update, and delete vehicles.
- View and manage all bookings.
- Manage payment records and refunds.
- Manage rental operations.
- Access permitted user-management operations.

### Customer Permissions

- Register and log in.
- View vehicles.
- Create bookings.
- View personal booking history.
- Cancel eligible personal bookings.
- Make payments for eligible bookings.
- View personal payment and rental history.

## 7. Authentication and Authorization Difference

**Authentication:** Verifies who the user is.

Example: Checking whether the user has entered the correct email and password.

**Authorization:** Determines what the authenticated user is allowed to access.

Example: Only an admin can access an admin-protected vehicle management operation.

## 8. Security Features

- Password hashing with bcryptjs.
- JWT-based authentication.
- Protected routes using middleware.
- Role-based access restrictions.
- Customer ownership checks for personal records.
- Environment variables for sensitive configuration.

## 9. Authentication Flow Diagram

```text
             USER
               |
               v
          LOGIN REQUEST
               |
               v
       FIND USER IN DATABASE
               |
               v
       VERIFY PASSWORD HASH
               |
          +----+----+
          |         |
       Invalid    Valid
          |         |
          v         v
        ERROR    GENERATE JWT
                    |
                    v
               SEND TOKEN
                    |
                    v
             PROTECTED API
                    |
                    v
             PROTECT MIDDLEWARE
                    |
                    v
              VERIFY TOKEN
                    |
               +----+----+
               |         |
             Invalid    Valid
               |         |
               v         v
             REJECT    CHECK ROLE
                         |
                    +----+----+
                    |         |
                  Allowed   Denied
                    |         |
                    v         v
                 ACCESS    REJECT
```

## 10. Conclusion

The authentication system protects the Vehicle Rental Management System by verifying user credentials, generating JWT tokens, and controlling access through role-based authorization.

It helps ensure that customers and administrators can access only the operations permitted for their roles.