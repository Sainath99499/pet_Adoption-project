# Pet Adoption Platform

A full-stack web application for pet adoption built with Angular frontend, Node.js/Express.js backend, and MongoDB database.

## Features

- **Pet Management**: Browse, search, and filter available pets
- **User Authentication**: Register, login, and manage user profiles
- **Adoption Process**: Apply for pet adoption with application tracking
- **Responsive Design**: Modern UI with Bootstrap and FontAwesome icons
- **Image Upload**: Support for multiple pet images
- **Admin Features**: Manage pets and adoption applications

## Tech Stack

### Frontend
- **Angular 18+** - Modern web framework
- **Bootstrap 5** - CSS framework for responsive design
- **FontAwesome** - Icons and graphics
- **TypeScript** - Type-safe JavaScript

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **Multer** - File upload handling
- **bcryptjs** - Password hashing

## Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** (v8 or higher)
- **MongoDB** (v4.4 or higher)
- **Angular CLI** (v18 or higher)

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd pet_Adoption
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env file with your MongoDB connection string and JWT secret

# Start MongoDB (if not already running)
# On Windows: net start MongoDB
# On macOS: brew services start mongodb-community
# On Linux: sudo systemctl start mongod

# Start the backend server
npm run dev
```

The backend will be running on `http://localhost:5000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# Start the development server
ng serve
```

The frontend will be running on `http://localhost:4200`

## Environment Variables

Create a `.env` file in the backend directory with the following variables:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/pet-adoption
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile

### Pets
- `GET /api/pets` - Get all pets with filtering
- `GET /api/pets/:id` - Get single pet
- `POST /api/pets` - Create new pet (authenticated)
- `PUT /api/pets/:id` - Update pet (owner/admin only)
- `DELETE /api/pets/:id` - Delete pet (owner/admin only)
- `GET /api/pets/user/:userId` - Get pets by user

### Adoptions
- `POST /api/adoptions` - Apply for adoption
- `GET /api/adoptions/shelter` - Get shelter adoptions
- `GET /api/adoptions/user` - Get user adoptions
- `GET /api/adoptions/:id` - Get single adoption
- `PUT /api/adoptions/:id/status` - Update adoption status
- `PUT /api/adoptions/:id/home-visit` - Schedule home visit
- `PUT /api/adoptions/:id/home-visit/complete` - Complete home visit

## Project Structure

```
pet_Adoption/
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── middleware/      # Authentication middleware
│   ├── uploads/         # File uploads directory
│   ├── index.js         # Main server file
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/  # Angular components
│   │   │   ├── services/     # API services
│   │   │   ├── app.routes.ts # Routing configuration
│   │   │   └── app.config.ts # App configuration
│   │   └── styles.css       # Global styles
│   └── package.json
└── README.md
```

## Usage

### For Pet Seekers
1. Register an account or login
2. Browse available pets using filters
3. View pet details
4. Apply for adoption
5. Track your adoption applications

### For Pet Shelters/Rescuers
1. Register an account
2. Add pets for adoption
3. Manage your pet listings
4. Review adoption applications
5. Schedule home visits
6. Complete adoptions

## Development

### Backend Development
```bash
cd backend
npm run dev  # Starts with nodemon for auto-restart
```

### Frontend Development
```bash
cd frontend
ng serve    # Starts Angular dev server with hot reload
```

### Building for Production

#### Backend
```bash
cd backend
npm start
```

#### Frontend
```bash
cd frontend
ng build --configuration production
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues or have questions, please:
1. Check the existing issues
2. Create a new issue with detailed description
3. Contact the development team

## Future Enhancements

- [ ] Email notifications for adoption status changes
- [ ] Advanced search with geolocation
- [ ] Pet health records management
- [ ] Mobile app development
- [ ] Payment integration for adoption fees
- [ ] Social sharing features
- [ ] Pet recommendation system
- [ ] Multi-language support
