// SnapCircle Backend Server - Node.js + Express + MongoDB
// This demonstrates a secure, privacy-compliant backend architecture

const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const crypto = require('crypto');

const app = express();

// ============================================================================
// SECURITY MIDDLEWARE
// ============================================================================

// Helmet for security headers
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting to prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Body parser
app.use(express.json({ limit: '10mb' }));

// ============================================================================
// ENCRYPTION UTILITIES
// ============================================================================

class EncryptionService {
  constructor() {
    this.algorithm = 'aes-256-gcm';
    // In production, load from environment variable or secure key management service
    this.key = process.env.ENCRYPTION_KEY || crypto.randomBytes(32);
  }

  encrypt(text) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex')
    };
  }

  decrypt(encrypted, iv, authTag) {
    const decipher = crypto.createDecipheriv(
      this.algorithm,
      this.key,
      Buffer.from(iv, 'hex')
    );
    
    decipher.setAuthTag(Buffer.from(authTag, 'hex'));
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}

const encryption = new EncryptionService();

// ============================================================================
// DATABASE SCHEMAS
// ============================================================================

// User Schema with encryption for sensitive fields
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  emailEncrypted: {
    encrypted: String,
    iv: String,
    authTag: String
  },
  password: {
    type: String,
    required: true
  },
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  fullName: String,
  fullNameEncrypted: {
    encrypted: String,
    iv: String,
    authTag: String
  },
  profilePicture: String,
  bio: String,
  isAdmin: {
    type: Boolean,
    default: false
  },
  privacyConsent: {
    given: {
      type: Boolean,
      required: true
    },
    timestamp: {
      type: Date,
      required: true
    },
    ipAddress: String,
    version: String // Privacy policy version
  },
  accountStatus: {
    type: String,
    enum: ['active', 'suspended', 'deleted'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: Date
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    
    // Encrypt sensitive fields
    if (this.email) {
      this.emailEncrypted = encryption.encrypt(this.email);
    }
    if (this.fullName) {
      this.fullNameEncrypted = encryption.encrypt(this.fullName);
    }
    
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Post Schema
const postSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  caption: String,
  imageUrl: {
    type: String,
    required: true
  },
  imageMetadata: {
    width: Number,
    height: Number,
    format: String,
    size: Number
  },
  likes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    text: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  visibility: {
    type: String,
    enum: ['public', 'followers', 'private'],
    default: 'public'
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Admin Activity Log Schema - Complete transparency
const adminLogSchema = new mongoose.Schema({
  adminUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: [
      'USER_VIEW',
      'USER_EDIT',
      'USER_SUSPEND',
      'USER_DELETE',
      'POST_VIEW',
      'POST_DELETE',
      'DATA_EXPORT',
      'LOGIN',
      'SETTINGS_CHANGE'
    ]
  },
  targetUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  targetPost: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post'
  },
  details: String,
  ipAddress: String,
  userAgent: String,
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Data Request Schema - GDPR compliance
const dataRequestSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  requestType: {
    type: String,
    enum: ['access', 'deletion', 'portability', 'correction'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'rejected'],
    default: 'pending'
  },
  requestDetails: String,
  responseDetails: String,
  completedAt: Date
}, {
  timestamps: true
});

const User = mongoose.model('User', userSchema);
const Post = mongoose.model('Post', postSchema);
const AdminLog = mongoose.model('AdminLog', adminLogSchema);
const DataRequest = mongoose.model('DataRequest', dataRequestSchema);

// ============================================================================
// AUTHENTICATION MIDDLEWARE
// ============================================================================

const authenticateToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findById(decoded.userId);
    
    if (!user || user.accountStatus !== 'active') {
      return res.status(401).json({ error: 'Invalid or inactive account' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user.isAdmin) {
    // Log unauthorized access attempt
    AdminLog.create({
      adminUser: req.user._id,
      action: 'UNAUTHORIZED_ACCESS_ATTEMPT',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });
    
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// ============================================================================
// API ROUTES - AUTHENTICATION
// ============================================================================

// User Registration
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, username, fullName, privacyConsent } = req.body;

    // Validate required fields
    if (!email || !password || !username || !fullName) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Validate privacy consent
    if (!privacyConsent?.given) {
      return res.status(400).json({ 
        error: 'Privacy policy consent is required' 
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });

    if (existingUser) {
      return res.status(400).json({ 
        error: 'Email or username already registered' 
      });
    }

    // Create new user
    const user = new User({
      email,
      password,
      username,
      fullName,
      privacyConsent: {
        given: true,
        timestamp: new Date(),
        ipAddress: req.ip,
        version: '1.0'
      }
    });

    await user.save();

    // Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    // Log registration
    await AdminLog.create({
      adminUser: user._id,
      action: 'USER_REGISTERED',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.status(201).json({
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        fullName: user.fullName,
        isAdmin: user.isAdmin
      },
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, accountStatus: 'active' });
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await user.comparePassword(password);
    
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    // Log login
    await AdminLog.create({
      adminUser: user._id,
      action: 'LOGIN',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.json({
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        fullName: user.fullName,
        isAdmin: user.isAdmin
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// ============================================================================
// API ROUTES - POSTS
// ============================================================================

// Get feed
app.get('/api/posts/feed', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const posts = await Post.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('author', 'username profilePicture')
      .populate('comments.user', 'username profilePicture');

    const total = await Post.countDocuments({ isDeleted: false });

    res.json({
      posts,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    console.error('Feed error:', error);
    res.status(500).json({ error: 'Failed to load feed' });
  }
});

// Create post
app.post('/api/posts', authenticateToken, async (req, res) => {
  try {
    const { caption, imageUrl, imageMetadata, visibility } = req.body;

    const post = new Post({
      author: req.user._id,
      caption,
      imageUrl,
      imageMetadata,
      visibility: visibility || 'public'
    });

    await post.save();

    const populatedPost = await Post.findById(post._id)
      .populate('author', 'username profilePicture');

    res.status(201).json(populatedPost);
  } catch (error) {
    console.error('Post creation error:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// Like post
app.post('/api/posts/:postId/like', authenticateToken, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const existingLike = post.likes.find(
      like => like.user.toString() === req.user._id.toString()
    );

    if (existingLike) {
      // Unlike
      post.likes = post.likes.filter(
        like => like.user.toString() !== req.user._id.toString()
      );
    } else {
      // Like
      post.likes.push({ user: req.user._id });
    }

    await post.save();
    res.json({ likes: post.likes.length });
  } catch (error) {
    console.error('Like error:', error);
    res.status(500).json({ error: 'Failed to like post' });
  }
});

// ============================================================================
// API ROUTES - ADMIN PANEL (WITH TRANSPARENCY)
// ============================================================================

// Get all users (admin only)
app.get('/api/admin/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Log admin access
    await AdminLog.create({
      adminUser: req.user._id,
      action: 'USER_VIEW',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: 'Viewed all users list'
    });

    const users = await User.find()
      .select('-password -emailEncrypted -fullNameEncrypted')
      .sort({ createdAt: -1 });

    res.json({ users });
  } catch (error) {
    console.error('Admin users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get admin activity logs (admin only)
app.get('/api/admin/logs', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const logs = await AdminLog.find()
      .sort({ timestamp: -1 })
      .limit(100)
      .populate('adminUser', 'username email')
      .populate('targetUser', 'username email');

    res.json({ logs });
  } catch (error) {
    console.error('Admin logs error:', error);
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
});

// Suspend user (admin only)
app.post('/api/admin/users/:userId/suspend', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.accountStatus = 'suspended';
    await user.save();

    // Log action
    await AdminLog.create({
      adminUser: req.user._id,
      action: 'USER_SUSPEND',
      targetUser: user._id,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: req.body.reason || 'No reason provided'
    });

    res.json({ message: 'User suspended successfully' });
  } catch (error) {
    console.error('Suspend error:', error);
    res.status(500).json({ error: 'Failed to suspend user' });
  }
});

// ============================================================================
// API ROUTES - DATA RIGHTS (GDPR COMPLIANCE)
// ============================================================================

// Request data export
app.post('/api/data-rights/export', authenticateToken, async (req, res) => {
  try {
    const dataRequest = new DataRequest({
      user: req.user._id,
      requestType: 'access',
      status: 'pending'
    });

    await dataRequest.save();

    res.json({ 
      message: 'Data export request received. You will receive an email within 30 days.',
      requestId: dataRequest._id
    });
  } catch (error) {
    console.error('Data export error:', error);
    res.status(500).json({ error: 'Failed to process request' });
  }
});

// Request account deletion
app.post('/api/data-rights/delete', authenticateToken, async (req, res) => {
  try {
    const dataRequest = new DataRequest({
      user: req.user._id,
      requestType: 'deletion',
      status: 'pending',
      requestDetails: req.body.reason
    });

    await dataRequest.save();

    res.json({ 
      message: 'Account deletion request received. Your account will be deleted within 30 days.',
      requestId: dataRequest._id
    });
  } catch (error) {
    console.error('Deletion request error:', error);
    res.status(500).json({ error: 'Failed to process request' });
  }
});

// ============================================================================
// DATABASE CONNECTION & SERVER START
// ============================================================================

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/snapcircle';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
  });

module.exports = app;
