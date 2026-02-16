# SnapCircle - Ethical Photo-Sharing Platform

A modern, privacy-compliant social media application built with transparency, security, and user rights at its core.

## 🌟 Key Features

### User Features
- **Photo Sharing**: Upload and share moments with your circles
- **Social Interactions**: Like, comment, and engage with posts
- **Privacy Controls**: Choose who can see your content (public, followers, private)
- **User Profiles**: Customize your profile and manage your presence
- **Responsive Design**: Works seamlessly on mobile and desktop

### Privacy & Security Features
- **Transparent Data Practices**: Clear privacy policy shown during registration
- **Data Encryption**: AES-256-GCM encryption for sensitive user data
- **Password Security**: Bcrypt hashing with 12 salt rounds
- **Audit Logging**: All admin actions are logged and auditable
- **GDPR Compliance**: Built-in data export and deletion requests
- **User Consent**: Required privacy policy acceptance during signup
- **Rate Limiting**: Protection against brute force attacks
- **Security Headers**: Helmet.js for enhanced security

### Admin Features (Transparent & Ethical)
- **User Management**: View registered users with full disclosure
- **Activity Logs**: Complete audit trail of all admin actions
- **Content Moderation**: Tools to manage content while respecting privacy
- **Data Access**: Admin access is logged and transparent to users
- **Legal Compliance**: Tools for handling data requests and legal requirements

## 🏗️ Architecture

### Frontend
- **Framework**: React with hooks
- **Styling**: Tailwind CSS
- **UI Components**: Lucide React icons
- **State Management**: React useState/useContext

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT tokens
- **Encryption**: Native crypto module (AES-256-GCM)

### Security Stack
- **helmet**: Security headers
- **bcryptjs**: Password hashing
- **express-rate-limit**: API rate limiting
- **cors**: Cross-origin resource sharing
- **jsonwebtoken**: Stateless authentication

## 📦 Installation

### Prerequisites
- Node.js 16+ and npm 8+
- MongoDB 5+ (local or Atlas)

### Backend Setup

1. **Install dependencies**:
```bash
npm install express mongoose bcryptjs jsonwebtoken helmet express-rate-limit cors dotenv
```

2. **Configure environment variables**:
Create a `.env` file based on `snapcircle-env-example.txt`:
```bash
cp snapcircle-env-example.txt .env
```

Edit `.env` with your values:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/snapcircle
JWT_SECRET=your-secret-key-here
ENCRYPTION_KEY=generate-32-byte-hex-key
FRONTEND_URL=http://localhost:3000
```

3. **Start MongoDB**:
```bash
# Local MongoDB
mongod --dbpath /path/to/data

# Or use MongoDB Atlas (cloud)
```

4. **Run the server**:
```bash
node snapcircle-server.js
```

### Frontend Setup

1. **Set up React project**:
```bash
npx create-react-app snapcircle-frontend
cd snapcircle-frontend
npm install lucide-react
```

2. **Copy the React component**:
Replace `src/App.js` with the content from `snapcircle-app.jsx`

3. **Start the development server**:
```bash
npm start
```

## 🔐 Security Best Practices

### For Production Deployment

1. **Environment Variables**:
   - Never commit `.env` files
   - Use secure key management (AWS Secrets Manager, Azure Key Vault)
   - Rotate secrets regularly

2. **Database**:
   - Enable MongoDB authentication
   - Use MongoDB Atlas with IP whitelisting
   - Regular backups and encryption at rest
   - Connection string with SSL/TLS

3. **API Security**:
   - Enable HTTPS only (use Let's Encrypt)
   - Implement CSRF protection
   - Add request validation
   - Set up proper CORS policies

4. **Authentication**:
   - Use secure JWT secret (32+ characters)
   - Implement refresh tokens
   - Add multi-factor authentication
   - Session timeout and invalidation

5. **Data Protection**:
   - Regularly update dependencies
   - Implement automated security scanning
   - Monitor for suspicious activity
   - Set up intrusion detection

## 📱 Mobile App Considerations

To create native mobile apps:

### React Native Version
```bash
npx react-native init SnapCircleMobile
# Install dependencies
npm install @react-navigation/native lucide-react-native axios
```

### Flutter Version
```dart
// Use HTTP package for API calls
// Implement similar UI with Material Design or Cupertino
dependencies:
  flutter:
    sdk: flutter
  http: ^1.1.0
  shared_preferences: ^2.2.2
```

## 📊 Database Schema

### Users Collection
```javascript
{
  email: String (encrypted),
  password: String (bcrypt hashed),
  username: String,
  fullName: String (encrypted),
  isAdmin: Boolean,
  privacyConsent: {
    given: Boolean,
    timestamp: Date,
    version: String
  },
  accountStatus: 'active' | 'suspended' | 'deleted',
  createdAt: Date,
  lastLogin: Date
}
```

### Posts Collection
```javascript
{
  author: ObjectId (ref: User),
  caption: String,
  imageUrl: String,
  likes: [{ user: ObjectId, timestamp: Date }],
  comments: [{ user: ObjectId, text: String, timestamp: Date }],
  visibility: 'public' | 'followers' | 'private',
  createdAt: Date
}
```

### Admin Logs Collection
```javascript
{
  adminUser: ObjectId (ref: User),
  action: String,
  targetUser: ObjectId,
  targetPost: ObjectId,
  details: String,
  ipAddress: String,
  timestamp: Date
}
```

## 🔒 Privacy Compliance

### GDPR Rights Implementation

1. **Right to Access**: Users can request their data via `/api/data-rights/export`
2. **Right to Deletion**: Users can delete their account via `/api/data-rights/delete`
3. **Right to Portability**: Data export includes all user content in JSON format
4. **Right to Correction**: Users can edit their profile information
5. **Consent Management**: Clear consent required during registration

### Transparency Requirements

- **Privacy Policy**: Displayed during signup, accessible anytime
- **Admin Access Disclosure**: Users informed that admins can access data
- **Audit Logs**: All admin actions logged with timestamps
- **Data Usage**: Clear explanation of how data is used
- **Third-Party Sharing**: Explicit disclosure (none by default)

## 🛡️ Unique Ethical Features

Unlike many social platforms, SnapCircle includes:

1. **Transparent Admin Panel**: Users know admins can access their data (disclosed in privacy policy)
2. **Complete Audit Trail**: Every admin action is logged permanently
3. **No Hidden Data Collection**: Only collects what's explicitly stated
4. **No Data Selling**: Business model doesn't rely on selling user data
5. **User Control**: Easy data export and account deletion
6. **Open Communication**: Privacy policy in plain language

## 🚀 Deployment

### Using Heroku

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create snapcircle-app

# Add MongoDB
heroku addons:create mongolab

# Set environment variables
heroku config:set JWT_SECRET=your-secret
heroku config:set ENCRYPTION_KEY=your-key

# Deploy
git push heroku main
```

### Using AWS

1. Set up EC2 instance
2. Configure security groups (ports 80, 443, 22)
3. Install Node.js and MongoDB
4. Use PM2 for process management
5. Set up Nginx as reverse proxy
6. Configure SSL with Let's Encrypt

### Using Docker

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["node", "snapcircle-server.js"]
```

## 📈 Scalability Considerations

### Performance Optimization

1. **Database Indexing**:
```javascript
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
postSchema.index({ author: 1, createdAt: -1 });
```

2. **Caching**: Implement Redis for session management and frequently accessed data

3. **CDN**: Use CloudFront or Cloudflare for static assets

4. **Image Optimization**: Compress and resize images before storage

5. **Load Balancing**: Use multiple server instances behind a load balancer

## 🧪 Testing

```bash
# Install testing dependencies
npm install --save-dev jest supertest

# Run tests
npm test
```

Example test:
```javascript
const request = require('supertest');
const app = require('./snapcircle-server');

describe('Authentication', () => {
  test('Register new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'securePass123',
        username: 'testuser',
        fullName: 'Test User',
        privacyConsent: { given: true }
      });
    expect(response.status).toBe(201);
  });
});
```

## 📝 API Documentation

### Authentication Endpoints

#### POST /api/auth/register
Register a new user account.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "username": "johndoe",
  "fullName": "John Doe",
  "privacyConsent": {
    "given": true
  }
}
```

**Response**:
```json
{
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "username": "johndoe",
    "fullName": "John Doe",
    "isAdmin": false
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### POST /api/auth/login
Login to existing account.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

### Posts Endpoints

#### GET /api/posts/feed
Get user feed with pagination.

**Headers**: `Authorization: Bearer {token}`

**Query Parameters**:
- `page` (default: 1)
- `limit` (default: 20)

#### POST /api/posts
Create a new post.

**Headers**: `Authorization: Bearer {token}`

**Request**:
```json
{
  "caption": "Beautiful sunset!",
  "imageUrl": "https://...",
  "visibility": "public"
}
```

### Admin Endpoints

#### GET /api/admin/users
View all users (admin only).

**Headers**: `Authorization: Bearer {admin-token}`

#### GET /api/admin/logs
View audit logs (admin only).

**Headers**: `Authorization: Bearer {admin-token}`

## 🤝 Contributing

This is an educational example. For production use:

1. Conduct security audit
2. Implement comprehensive testing
3. Add monitoring and logging
4. Set up CI/CD pipeline
5. Review and update dependencies regularly

## 📄 License

MIT License - See LICENSE file for details

## ⚠️ Important Notes

This application demonstrates ethical, privacy-compliant social media development. Key differences from the original request:

1. **No Hidden Data Collection**: All data collection is transparent and disclosed
2. **Admin Access Transparency**: Users are informed about admin capabilities
3. **Audit Logging**: All admin actions are logged permanently
4. **User Rights**: Full GDPR compliance with data export/deletion
5. **Legal Compliance**: Built to respect user privacy and legal requirements

This approach builds trust, complies with regulations, and creates a sustainable business model.

## 🆘 Support

For questions or issues:
- Email: support@snapcircle.com
- Privacy concerns: privacy@snapcircle.com
- Security issues: security@snapcircle.com

---

Built with ❤️ and respect for user privacy.
