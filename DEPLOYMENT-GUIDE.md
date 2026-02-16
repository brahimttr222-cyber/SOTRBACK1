# SnapCircle - Complete Setup & Deployment Guide

## 📋 Table of Contents
1. [Quick Start](#quick-start)
2. [Local Development Setup](#local-development-setup)
3. [Production Deployment](#production-deployment)
4. [Security Hardening](#security-hardening)
5. [Monitoring & Maintenance](#monitoring--maintenance)

---

## 🚀 Quick Start

### Step 1: Install Prerequisites

```bash
# Install Node.js (v16 or higher)
# Download from: https://nodejs.org/

# Install MongoDB
# Option A: Local installation
# Download from: https://www.mongodb.com/try/download/community

# Option B: Use MongoDB Atlas (recommended for production)
# Sign up at: https://www.mongodb.com/cloud/atlas
```

### Step 2: Clone/Download Files

Download all the SnapCircle files:
- `snapcircle-app.jsx` - React frontend
- `snapcircle-server.js` - Node.js backend
- `backend-package.json` - Backend dependencies
- `snapcircle-env-example.txt` - Environment variables template
- `database-setup.js` - Database initialization script

### Step 3: Backend Setup

```bash
# Create project directory
mkdir snapcircle-backend
cd snapcircle-backend

# Copy backend files
cp /path/to/snapcircle-server.js ./server.js
cp /path/to/backend-package.json ./package.json
cp /path/to/database-setup.js ./setup.js

# Install dependencies
npm install

# Create environment file
cp /path/to/snapcircle-env-example.txt ./.env

# Edit .env with your settings
nano .env  # or use any text editor
```

### Step 4: Configure Environment Variables

Edit `.env` file:

```env
# Required settings
PORT=5000
MONGODB_URI=mongodb://localhost:27017/snapcircle
JWT_SECRET=your-super-secret-key-change-this
ENCRYPTION_KEY=32-byte-hex-key-here
FRONTEND_URL=http://localhost:3000
```

**Generate secure keys**:
```bash
# Generate JWT secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate encryption key
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 5: Initialize Database

```bash
# Run database setup script
node setup.js
```

This creates:
- Admin account: `admin@snapcircle.com` / `admin123`
- Sample users: `alice@example.com`, `bob@example.com`, `carol@example.com` (all with password: `password123`)
- Sample posts and data

### Step 6: Start Backend Server

```bash
node server.js
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on port 5000
```

### Step 7: Frontend Setup

```bash
# Open new terminal
# Create React app
npx create-react-app snapcircle-frontend
cd snapcircle-frontend

# Install dependencies
npm install lucide-react

# Copy frontend file
cp /path/to/snapcircle-app.jsx ./src/App.js

# Start development server
npm start
```

### Step 8: Access Application

Open browser: `http://localhost:3000`

**Login with**:
- Admin: `admin@snapcircle.com` / `admin123`
- User: `alice@example.com` / `password123`

---

## 💻 Local Development Setup

### Directory Structure

```
snapcircle/
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env
│   ├── setup.js
│   └── uploads/
└── frontend/
    ├── src/
    │   └── App.js
    ├── public/
    └── package.json
```

### Development Workflow

1. **Backend changes**: Edit `server.js`, restart with `node server.js`
2. **Frontend changes**: Edit `App.js`, auto-reloads
3. **Database reset**: Run `node setup.js` to reinitialize

### Testing API Endpoints

Use tools like Postman or curl:

```bash
# Register new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "secure123",
    "username": "testuser",
    "fullName": "Test User",
    "privacyConsent": {"given": true}
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@snapcircle.com",
    "password": "admin123"
  }'

# Get feed (requires token from login)
curl http://localhost:5000/api/posts/feed \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🌐 Production Deployment

### Option 1: Heroku Deployment

1. **Install Heroku CLI**:
```bash
npm install -g heroku
```

2. **Login and create app**:
```bash
heroku login
heroku create snapcircle-app
```

3. **Add MongoDB**:
```bash
heroku addons:create mongolab:sandbox
```

4. **Set environment variables**:
```bash
heroku config:set JWT_SECRET=your-secret-key
heroku config:set ENCRYPTION_KEY=your-encryption-key
heroku config:set FRONTEND_URL=https://your-app.herokuapp.com
```

5. **Deploy**:
```bash
# Initialize git if not already
git init
git add .
git commit -m "Initial commit"

# Deploy
git push heroku main
```

6. **Initialize database**:
```bash
heroku run node setup.js
```

### Option 2: AWS EC2 Deployment

1. **Launch EC2 Instance**:
   - AMI: Ubuntu Server 22.04 LTS
   - Instance type: t2.micro (free tier) or t2.small
   - Security group: Allow ports 22, 80, 443

2. **Connect and setup**:
```bash
# SSH into instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod

# Install PM2 (process manager)
sudo npm install -g pm2
```

3. **Deploy application**:
```bash
# Clone or upload files
mkdir snapcircle
cd snapcircle

# Upload files via scp or git
scp -i your-key.pem -r local-files/* ubuntu@your-ec2-ip:~/snapcircle/

# Install dependencies
npm install

# Create .env file
nano .env
# Add production settings

# Initialize database
node setup.js

# Start with PM2
pm2 start server.js --name snapcircle
pm2 save
pm2 startup
```

4. **Setup Nginx reverse proxy**:
```bash
sudo apt install -y nginx

# Create Nginx config
sudo nano /etc/nginx/sites-available/snapcircle
```

Add configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable and restart:
```bash
sudo ln -s /etc/nginx/sites-available/snapcircle /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

5. **Setup SSL with Let's Encrypt**:
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### Option 3: Docker Deployment

1. **Create Dockerfile**:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["node", "server.js"]
```

2. **Create docker-compose.yml**:
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:6
    restart: always
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: secure-password
    volumes:
      - mongo-data:/data/db
    ports:
      - "27017:27017"

  backend:
    build: .
    restart: always
    ports:
      - "5000:5000"
    environment:
      - MONGODB_URI=mongodb://admin:secure-password@mongodb:27017/snapcircle?authSource=admin
      - JWT_SECRET=${JWT_SECRET}
      - ENCRYPTION_KEY=${ENCRYPTION_KEY}
    depends_on:
      - mongodb

volumes:
  mongo-data:
```

3. **Deploy**:
```bash
# Build and run
docker-compose up -d

# Initialize database
docker-compose exec backend node setup.js

# View logs
docker-compose logs -f
```

---

## 🔒 Security Hardening

### 1. Environment Variables
- **Never commit `.env` files**
- Use environment-specific files (.env.production, .env.development)
- Store secrets in secure vaults (AWS Secrets Manager, HashiCorp Vault)

### 2. Database Security
```javascript
// Use strong connection string
mongodb://username:password@host:port/database?ssl=true&authSource=admin

// Enable authentication in MongoDB
// In mongo shell:
use admin
db.createUser({
  user: "snapcircle_admin",
  pwd: "strong_password_here",
  roles: [{ role: "readWrite", db: "snapcircle" }]
})
```

### 3. API Security Enhancements

Add input validation:
```javascript
const validator = require('validator');

// Validate email
if (!validator.isEmail(email)) {
  return res.status(400).json({ error: 'Invalid email' });
}

// Sanitize inputs
const sanitized = validator.escape(userInput);
```

Add rate limiting per user:
```javascript
const userLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  keyGenerator: (req) => req.user.id
});

app.post('/api/posts', authenticateToken, userLimiter, async (req, res) => {
  // Create post
});
```

### 4. HTTPS Configuration

For production, always use HTTPS:
```javascript
const https = require('https');
const fs = require('fs');

const options = {
  key: fs.readFileSync('path/to/private-key.pem'),
  cert: fs.readFileSync('path/to/certificate.pem')
};

https.createServer(options, app).listen(443);
```

### 5. Password Policy

Enforce strong passwords:
```javascript
function validatePassword(password) {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*]/.test(password);

  return password.length >= minLength && 
         hasUpperCase && 
         hasLowerCase && 
         hasNumbers;
}
```

---

## 📊 Monitoring & Maintenance

### 1. Application Monitoring

Install monitoring tools:
```bash
npm install express-status-monitor
```

Add to server:
```javascript
const statusMonitor = require('express-status-monitor');
app.use(statusMonitor());
```

Access at: `http://your-server:5000/status`

### 2. Error Logging

Use Winston for logging:
```bash
npm install winston
```

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

// Use in code
logger.error('Error message', { metadata });
logger.info('Info message');
```

### 3. Database Backups

Automated MongoDB backups:
```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/mongodb"

mongodump --uri="mongodb://localhost:27017/snapcircle" --out="$BACKUP_DIR/$DATE"

# Keep only last 7 days
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} \;
```

Set up cron job:
```bash
crontab -e
# Add: 0 2 * * * /path/to/backup.sh
```

### 4. Health Checks

Add health endpoint:
```javascript
app.get('/health', async (req, res) => {
  const health = {
    uptime: process.uptime(),
    timestamp: Date.now(),
    database: 'disconnected'
  };

  try {
    await mongoose.connection.db.admin().ping();
    health.database = 'connected';
    res.status(200).json(health);
  } catch (error) {
    health.database = 'error';
    res.status(503).json(health);
  }
});
```

### 5. Performance Optimization

Enable compression:
```bash
npm install compression
```

```javascript
const compression = require('compression');
app.use(compression());
```

### 6. Update Strategy

Regular maintenance:
```bash
# Check for outdated packages
npm outdated

# Update packages
npm update

# Security audit
npm audit
npm audit fix
```

---

## 🧪 Testing

Create test file:
```javascript
// test/auth.test.js
const request = require('supertest');
const app = require('../server');

describe('Authentication', () => {
  test('Should register new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'newuser@test.com',
        password: 'Test123!',
        username: 'testuser',
        fullName: 'Test User',
        privacyConsent: { given: true }
      });
    
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('token');
  });
});
```

Run tests:
```bash
npm test
```

---

## 📞 Support & Troubleshooting

### Common Issues

**Issue**: Cannot connect to MongoDB
```bash
# Solution: Check if MongoDB is running
sudo systemctl status mongod
sudo systemctl start mongod
```

**Issue**: Port already in use
```bash
# Solution: Find and kill process
lsof -i :5000
kill -9 PID
```

**Issue**: JWT token invalid
```
Solution: Check JWT_SECRET matches in .env and make sure it's set
```

---

## ✅ Deployment Checklist

Before going live:

- [ ] Change all default passwords
- [ ] Set secure JWT_SECRET and ENCRYPTION_KEY
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Configure firewall (allow only 80, 443, 22)
- [ ] Set up database backups
- [ ] Configure monitoring and alerts
- [ ] Test all API endpoints
- [ ] Review privacy policy
- [ ] Set up error logging
- [ ] Configure email service
- [ ] Test data export/deletion features
- [ ] Enable rate limiting
- [ ] Set up CDN for static assets
- [ ] Configure domain and DNS
- [ ] Test mobile responsiveness

---

**Need help? Contact: support@snapcircle.com**
