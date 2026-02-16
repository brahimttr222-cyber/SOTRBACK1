// Database Setup and Seed Script for SnapCircle
// Run this to initialize the database with sample data

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// Configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/snapcircle';

// Encryption setup (same as server)
class EncryptionService {
  constructor() {
    this.algorithm = 'aes-256-gcm';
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
}

const encryption = new EncryptionService();

// Schemas
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  emailEncrypted: {
    encrypted: String,
    iv: String,
    authTag: String
  },
  password: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  fullName: String,
  fullNameEncrypted: {
    encrypted: String,
    iv: String,
    authTag: String
  },
  profilePicture: String,
  bio: String,
  isAdmin: { type: Boolean, default: false },
  privacyConsent: {
    given: { type: Boolean, required: true },
    timestamp: { type: Date, required: true },
    ipAddress: String,
    version: String
  },
  accountStatus: {
    type: String,
    enum: ['active', 'suspended', 'deleted'],
    default: 'active'
  },
  createdAt: { type: Date, default: Date.now },
  lastLogin: Date
});

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  caption: String,
  imageUrl: { type: String, required: true },
  likes: [{ user: mongoose.Schema.Types.ObjectId, timestamp: Date }],
  comments: [{ 
    user: mongoose.Schema.Types.ObjectId, 
    text: String, 
    timestamp: Date 
  }],
  visibility: { 
    type: String, 
    enum: ['public', 'followers', 'private'],
    default: 'public' 
  },
  createdAt: { type: Date, default: Date.now }
});

const adminLogSchema = new mongoose.Schema({
  adminUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  targetUser: mongoose.Schema.Types.ObjectId,
  details: String,
  ipAddress: String,
  timestamp: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Post = mongoose.model('Post', postSchema);
const AdminLog = mongoose.model('AdminLog', adminLogSchema);

// Setup function
async function setupDatabase() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB');

    // Clear existing data (WARNING: This deletes everything!)
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Post.deleteMany({});
    await AdminLog.deleteMany({});
    console.log('✅ Database cleared');

    // Create admin user
    console.log('👤 Creating admin user...');
    const adminPassword = await bcrypt.hash('admin123', 12);
    const admin = await User.create({
      email: 'admin@snapcircle.com',
      emailEncrypted: encryption.encrypt('admin@snapcircle.com'),
      password: adminPassword,
      username: 'admin',
      fullName: 'Admin User',
      fullNameEncrypted: encryption.encrypt('Admin User'),
      isAdmin: true,
      privacyConsent: {
        given: true,
        timestamp: new Date(),
        version: '1.0'
      },
      bio: 'Platform Administrator',
      createdAt: new Date()
    });
    console.log('✅ Admin user created: admin@snapcircle.com / admin123');

    // Create sample users
    console.log('👥 Creating sample users...');
    const userPassword = await bcrypt.hash('password123', 12);
    
    const users = await User.create([
      {
        email: 'alice@example.com',
        emailEncrypted: encryption.encrypt('alice@example.com'),
        password: userPassword,
        username: 'alice_wonderland',
        fullName: 'Alice Wonder',
        fullNameEncrypted: encryption.encrypt('Alice Wonder'),
        isAdmin: false,
        privacyConsent: {
          given: true,
          timestamp: new Date(),
          version: '1.0'
        },
        bio: 'Adventure seeker 🌍 Photography enthusiast 📸',
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30 days ago
      },
      {
        email: 'bob@example.com',
        emailEncrypted: encryption.encrypt('bob@example.com'),
        password: userPassword,
        username: 'bob_builder',
        fullName: 'Bob Builder',
        fullNameEncrypted: encryption.encrypt('Bob Builder'),
        isAdmin: false,
        privacyConsent: {
          given: true,
          timestamp: new Date(),
          version: '1.0'
        },
        bio: 'Developer | Coffee lover ☕ | Tech enthusiast',
        createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000)
      },
      {
        email: 'carol@example.com',
        emailEncrypted: encryption.encrypt('carol@example.com'),
        password: userPassword,
        username: 'carol_creative',
        fullName: 'Carol Creative',
        fullNameEncrypted: encryption.encrypt('Carol Creative'),
        isAdmin: false,
        privacyConsent: {
          given: true,
          timestamp: new Date(),
          version: '1.0'
        },
        bio: 'Artist 🎨 Designer | Making the world colorful',
        createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000)
      }
    ]);
    console.log(`✅ Created ${users.length} sample users (password: password123)`);

    // Create sample posts
    console.log('📸 Creating sample posts...');
    const posts = await Post.create([
      {
        author: users[0]._id,
        caption: 'Amazing sunset at the beach! 🌅 #nature #photography',
        imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4',
        likes: [
          { user: users[1]._id, timestamp: new Date() },
          { user: users[2]._id, timestamp: new Date() }
        ],
        comments: [
          {
            user: users[1]._id,
            text: 'Stunning view! 😍',
            timestamp: new Date()
          }
        ],
        visibility: 'public',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        author: users[1]._id,
        caption: 'New project launch! 🚀 Excited to share this with you all.',
        imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085',
        likes: [
          { user: users[0]._id, timestamp: new Date() }
        ],
        comments: [],
        visibility: 'public',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        author: users[2]._id,
        caption: 'Fresh artwork completed today! What do you think? 🎨',
        imageUrl: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262',
        likes: [
          { user: users[0]._id, timestamp: new Date() },
          { user: users[1]._id, timestamp: new Date() },
          { user: admin._id, timestamp: new Date() }
        ],
        comments: [
          {
            user: users[0]._id,
            text: 'Love the colors! 💜',
            timestamp: new Date()
          },
          {
            user: users[1]._id,
            text: 'This is amazing work!',
            timestamp: new Date()
          }
        ],
        visibility: 'public',
        createdAt: new Date()
      }
    ]);
    console.log(`✅ Created ${posts.length} sample posts`);

    // Create sample admin logs
    console.log('📋 Creating admin activity logs...');
    await AdminLog.create([
      {
        adminUser: admin._id,
        action: 'LOGIN',
        details: 'Admin logged in',
        ipAddress: '127.0.0.1',
        timestamp: new Date()
      },
      {
        adminUser: admin._id,
        action: 'USER_VIEW',
        details: 'Viewed user list',
        ipAddress: '127.0.0.1',
        timestamp: new Date()
      }
    ]);
    console.log('✅ Created admin activity logs');

    // Create indexes for performance
    console.log('🔍 Creating database indexes...');
    await User.createIndexes();
    await Post.createIndexes();
    console.log('✅ Indexes created');

    // Summary
    console.log('\n📊 Database Setup Complete!\n');
    console.log('='.repeat(60));
    console.log('Admin Account:');
    console.log('  Email: admin@snapcircle.com');
    console.log('  Password: admin123');
    console.log('');
    console.log('Sample User Accounts (all use password: password123):');
    console.log('  - alice@example.com (@alice_wonderland)');
    console.log('  - bob@example.com (@bob_builder)');
    console.log('  - carol@example.com (@carol_creative)');
    console.log('');
    console.log(`Total Users: ${(await User.countDocuments())}`);
    console.log(`Total Posts: ${(await Post.countDocuments())}`);
    console.log(`Total Admin Logs: ${(await AdminLog.countDocuments())}`);
    console.log('='.repeat(60));
    console.log('\n✨ You can now start the server with: node snapcircle-server.js\n');

  } catch (error) {
    console.error('❌ Error setting up database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run setup
setupDatabase();
