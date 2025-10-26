# 🚀 Pet Adoption Platform - Render Deployment Guide

## Prerequisites
- GitHub account
- Render account (free tier available)
- MongoDB Atlas account (for production database)

## Step 1: Prepare Your Code

### 1.1 Initialize Git Repository
```bash
git init
git add .
git commit -m "Initial commit: Pet Adoption Platform"
```

### 1.2 Push to GitHub
```bash
# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/pet-adoption-platform.git
git branch -M main
git push -u origin main
```

## Step 2: Set Up MongoDB Atlas (Production Database)

### 2.1 Create MongoDB Atlas Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster (free tier)

### 2.2 Configure Database Access
1. Go to "Database Access" → "Add New Database User"
2. Create a user with read/write permissions
3. Note down the username and password

### 2.3 Configure Network Access
1. Go to "Network Access" → "Add IP Address"
2. Add `0.0.0.0/0` to allow access from anywhere (for Render)

### 2.4 Get Connection String
1. Go to "Clusters" → "Connect" → "Connect your application"
2. Copy the connection string
3. Replace `<password>` with your database user password
4. Replace `<dbname>` with `pet-adoption`

Example: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/pet-adoption?retryWrites=true&w=majority`

## Step 3: Deploy Backend to Render

### 3.1 Create Web Service
1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click "New" → "Web Service"
3. Connect your GitHub repository

### 3.2 Configure Backend Service
- **Name**: `pet-adoption-backend`
- **Environment**: `Node`
- **Build Command**: `cd backend && npm install`
- **Start Command**: `cd backend && npm start`
- **Plan**: Free

### 3.3 Set Environment Variables
Add these environment variables in Render:
- `NODE_ENV`: `production`
- `PORT`: `10000` (Render's default port)
- `MONGODB_URI`: Your MongoDB Atlas connection string
- `JWT_SECRET`: Generate a random secret key

### 3.4 Deploy
Click "Create Web Service" and wait for deployment.

## Step 4: Deploy Frontend to Render

### 4.1 Create Static Site
1. In Render Dashboard, click "New" → "Static Site"
2. Connect your GitHub repository

### 4.2 Configure Frontend Service
- **Name**: `pet-adoption-frontend`
- **Build Command**: `cd frontend && npm install && npm run build`
- **Publish Directory**: `frontend/dist/pet-adoption-app`
- **Plan**: Free

### 4.3 Set Environment Variables
Add this environment variable:
- `REACT_APP_API_URL`: `https://pet-adoption-backend.onrender.com`

### 4.4 Deploy
Click "Create Static Site" and wait for deployment.

## Step 5: Update Frontend API URLs

After backend deployment, update the frontend services with the actual backend URL:

1. Go to your backend service in Render
2. Copy the URL (e.g., `https://pet-adoption-backend.onrender.com`)
3. Update the `getBaseUrl()` method in your frontend services

## Step 6: Test Your Deployment

### 6.1 Test Backend
Visit: `https://pet-adoption-backend.onrender.com`
Should return: `{"message": "Pet Adoption Platform API"}`

### 6.2 Test Frontend
Visit your frontend URL and test:
- User registration/login
- Pet browsing
- Pet creation (when logged in)
- Adoption applications

## Step 7: Configure Custom Domain (Optional)

### 7.1 Backend Custom Domain
1. Go to your backend service
2. Click "Settings" → "Custom Domains"
3. Add your domain (e.g., `api.yourdomain.com`)

### 7.2 Frontend Custom Domain
1. Go to your frontend service
2. Click "Settings" → "Custom Domains"
3. Add your domain (e.g., `yourdomain.com`)

## Troubleshooting

### Common Issues:

1. **Build Failures**
   - Check build logs in Render dashboard
   - Ensure all dependencies are in package.json
   - Verify build commands are correct

2. **Database Connection Issues**
   - Verify MongoDB Atlas connection string
   - Check network access settings
   - Ensure database user has correct permissions

3. **CORS Issues**
   - Backend CORS is configured for all origins
   - If issues persist, check frontend URL in CORS settings

4. **Environment Variables**
   - Double-check all environment variables are set
   - Ensure JWT_SECRET is set for production

### Performance Tips:

1. **Enable Gzip Compression** (already configured in backend)
2. **Use CDN** for static assets (Render provides this automatically)
3. **Optimize Images** before uploading
4. **Monitor Performance** using Render's built-in metrics

## Cost Breakdown (Free Tier)

- **Render Web Service**: Free (with limitations)
- **Render Static Site**: Free
- **MongoDB Atlas**: Free (512MB storage)
- **Total**: $0/month

## Scaling Considerations

When you're ready to scale:
1. Upgrade to Render's paid plans for better performance
2. Consider MongoDB Atlas paid plans for more storage
3. Add Redis for session management
4. Implement CDN for better global performance

## Support

- Render Documentation: https://render.com/docs
- MongoDB Atlas Documentation: https://docs.atlas.mongodb.com/
- Angular Deployment Guide: https://angular.io/guide/deployment
