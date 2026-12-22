# Vehicle Rental Management System – Database Design

## 1. Introduction

The Vehicle Rental Management System uses MongoDB Atlas as its database and Mongoose as its Object Data Modeling (ODM) library.

MongoDB stores information in collections, and each collection contains documents.

The application uses five main models:

1. User
2. Vehicle
3. Booking
4. Payment
5. Rental

## 2. Database Name

**Database Name:** `VehicleRentalDB`

**Database Type:** MongoDB Atlas

## 3. Collections and Models

### 3.1 User Collection

The User collection stores customer and administrator information.

| Field | Data Type | Description |
|---|---|---|
| name | String | User's name |
| email | String | User's email address |
| password | String | Hashed password |
| phone | String | Contact number |
| role | String | admin or customer |
| createdAt | Date | Record creation time |
| updatedAt | Date | Last update time |

**Important:** Passwords are stored as hashes using bcryptjs, not as plain text.

### 3.2 Vehicle Collection

The Vehicle collection stores vehicle details.

| Field | Data Type | Description |
|---|---|---|
| vehicleName | String | Vehicle name |
| vehicleType | String | car, bike, suv, or van |
| registrationNumber | String | Unique registration number |
| brand | String | Vehicle brand |
| model | String | Vehicle model |
| manufacturingYear | Number | Manufacturing year |
| fuelType | String | Fuel category |
| transmission | String | manual or automatic |
| seatingCapacity | Number | Number of seats |
| pricePerDay | Number | Daily rental price |
| status | String | available, booked, or maintenance |
| description | String | Vehicle description |
| imageUrl | String | Vehicle image URL |
| createdAt | Date | Record creation time |
| updatedAt | Date | Last update time |

### 3.3 Booking Collection

The Booking collection stores customer vehicle booking information.

| Field | Data Type | Description |
|---|---|---|
| customer | ObjectId | Reference to User |
| vehicle | ObjectId | Reference to Vehicle |
| pickupDate | Date | Booking pickup date |
| returnDate | Date | Expected return date |
| numberOfDays | Number | Booking duration |
| pricePerDay | Number | Daily rental price |
| totalAmount | Number | Total booking amount |
| status | String | Booking status |
| createdAt | Date | Record creation time |
| updatedAt | Date | Last update time |

Booking statuses include pending, confirmed, cancelled, and completed.

### 3.4 Payment Collection

The Payment collection stores payment transaction information.

Payment records are associated with bookings and customers.

The payment module supports:
- Customer payment creation.
- Customer payment history.
- Payment detail retrieval.
- Admin payment management.
- Payment status updates.
- Refund processing.

The application currently uses simulated payment processing and does not connect to a real payment gateway.

Refer to the Payment model for the exact payment field definitions.

### 3.5 Rental Collection

The Rental collection stores information about active and completed rentals.

| Field | Data Type | Description |
|---|---|---|
| booking | ObjectId | Reference to Booking |
| customer | ObjectId | Reference to User |
| vehicle | ObjectId | Reference to Vehicle |
| actualPickupDate | Date | Actual pickup date |
| expectedReturnDate | Date | Expected return date |
| actualReturnDate | Date | Actual return date |
| rentalAmount | Number | Base rental amount |
| lateFee | Number | Additional late fee |
| totalAmount | Number | Final rental amount |
| status | String | ongoing or completed |
| createdAt | Date | Record creation time |
| updatedAt | Date | Last update time |

## 4. Relationships Between Collections

The database uses MongoDB ObjectId references to connect related documents.

- One User can have multiple Bookings.
- One Vehicle can have multiple Booking records over time.
- A Booking references one Customer and one Vehicle.
- A Payment is associated with a Booking.
- A Rental references a Booking, Customer, and Vehicle.

## 5. Database Relationships Diagram

```text
             USER
              |
              | customer
              |
            BOOKING
           /       \
          /         \
      VEHICLE      PAYMENT
          |
          |
        RENTAL
          |
          |
         USER
```

The relationships are implemented using Mongoose ObjectId references.

## 6. Data Validation

The application uses Mongoose schema validation to maintain data consistency.

Examples:

- Required fields prevent incomplete records.
- Email fields are validated.
- User roles are restricted to admin and customer.
- Vehicle types are restricted to supported categories.
- Vehicle registration numbers are unique.
- Numeric fields have appropriate minimum values.
- Booking and rental statuses use predefined values.

## 7. Security

- User passwords are hashed using bcryptjs.
- Authentication uses JWT tokens.
- Protected API routes verify user identity.
- Role-based authorization controls access.
- Customers can access their own booking, payment, and rental records.

## 8. Conclusion

The database design uses separate collections for users, vehicles, bookings, payments, and rentals.

Mongoose references connect related records, while schema validation helps maintain data consistency and reliability.