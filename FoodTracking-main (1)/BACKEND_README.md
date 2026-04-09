# Food Waste Management App - Backend

A simple Node.js/Express backend for managing food donations.

## Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Create `.env` file** (copy from `.env.example`):
```bash
MONGODB_URI=mongodb://localhost:27017/food-tracking
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_change_this
NODE_ENV=development
```

3. **Start MongoDB** (if running locally):
```bash
mongod
```

4. **Run the server:**
```bash
npm start      # production
npm run dev    # development (with nodemon)
```

The server will run on `http://localhost:5000`

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Donations
- `POST /api/donations` - Add donation (requires auth)
- `GET /api/donations` - Get all donations
- `GET /api/donations/my` - Get my donations (requires auth)

### Requests
- `POST /api/requests` - Request a donation (requires auth)
- `GET /api/requests` - Get all requests (requires auth)

### Admin
- `GET /api/admin/users` - List all users (admin only)

---

## Example Usage

### 1. Register
```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "user1@domain.com",
  "password": "password123",
  "role": "donor"
}
```

### 2. Login
```json
POST /api/auth/login
{
  "email": "user1@domain.com",
  "password": "password123"
}
Response: { "token": "jwt_token_here", "user": {...} }
```

### 3. Create Donation
```json
POST /api/donations
Headers: Authorization: Bearer <token>
{
  "title": "Pizza",
  "quantity": "2 boxes",
  "expiry": "2024-01-15",
  "location": "Downtown"
}
```

### 4. Get All Donations
```
GET /api/donations
```

### 5. Create Request
```json
POST /api/requests
Headers: Authorization: Bearer <token>
{
  "donationId": "donation_id_here"
}
```

---

## Roles

- **admin** - Can view all users
- **donor** - Can create donations
- **recipient** - Can request donations

---

## Project Structure

```
.
├── server.js              # Main server file
├── package.json           # Dependencies
├── .env.example           # Environment variables template
├── models/
│   ├── User.js           # User schema
│   ├── Donation.js       # Donation schema
│   └── Request.js        # Request schema
├── routes/
│   ├── auth.js           # Authentication routes
│   ├── donations.js      # Donation routes
│   ├── requests.js       # Request routes
│   └── admin.js          # Admin routes
└── middleware/
    └── auth.js           # JWT authentication middleware
```

---

## Technology Stack

- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **dotenv** - Environment variables
