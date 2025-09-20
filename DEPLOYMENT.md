# Deployment Guide

## Production Deployment

### Frontend Deployment (Vercel)

1. **Connect Repository**
   ```bash
   cd frontend
   vercel
   ```

2. **Environment Variables**
   - `REACT_APP_API_URL`: Your backend URL
   - `REACT_APP_SOCKET_URL`: Your backend URL for Socket.IO

3. **Build Settings**
   - Build Command: `npm run build`
   - Output Directory: `dist`

### Backend Deployment (Render)

1. **Create New Web Service**
   - Connect your repository
   - Select `backend` folder
   - Build Command: `npm install`
   - Start Command: `npm start`

2. **Environment Variables**
   ```env
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/alumni_association
   JWT_SECRET=your_super_secure_production_secret
   JWT_REFRESH_SECRET=your_refresh_token_secret
   FRONTEND_URL=https://your-frontend-domain.vercel.app
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   ```

### Database Setup (MongoDB Atlas)

1. **Create Cluster**
   - Sign up at MongoDB Atlas
   - Create a new cluster
   - Configure network access (allow your deployment IPs)

2. **Database User**
   - Create database user with read/write permissions
   - Note username and password for connection string

3. **Connection**
   - Get connection string
   - Replace in MONGODB_URI environment variable

## Alternative Deployment Options

### Heroku
```bash
# Backend
cd backend
heroku create alumni-backend
git push heroku main

# Frontend  
cd frontend
heroku create alumni-frontend
git push heroku main
```

### Railway
```bash
# Connect GitHub repository
# Configure environment variables
# Deploy with automatic builds
```

### DigitalOcean App Platform
```bash
# Create new app
# Connect repository
# Configure components (frontend + backend)
# Set environment variables
```

## SSL and Security

### Production Checklist
- [ ] HTTPS enabled
- [ ] Environment variables secured
- [ ] Database connection encrypted
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Error logging configured
- [ ] Backup strategy implemented

## Monitoring

### Recommended Tools
- **Frontend**: Vercel Analytics, Google Analytics
- **Backend**: Render Metrics, LogRocket
- **Database**: MongoDB Atlas Monitoring
- **Uptime**: UptimeRobot, Pingdom

## Performance Optimization

### Frontend
- Enable gzip compression
- Optimize images
- Minify CSS/JS
- Use CDN for assets

### Backend
- Enable compression middleware
- Optimize database queries
- Use caching (Redis)
- Implement rate limiting

## Backup Strategy

### Database Backups
- MongoDB Atlas: Automatic backups enabled
- Self-hosted: Regular mongodump schedules

### File Backups
- Use cloud storage (AWS S3, Cloudinary)
- Regular backup of uploads directory
