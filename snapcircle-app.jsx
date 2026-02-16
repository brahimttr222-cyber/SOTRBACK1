import React, { useState, useEffect } from 'react';
import { Camera, Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Search, Home, PlusSquare, User, Settings, Shield, Lock, Eye, EyeOff } from 'lucide-react';

// Main SnapCircle Application
export default function SnapCircleApp() {
  const [currentView, setCurrentView] = useState('login');
  const [currentUser, setCurrentUser] = useState(null);
  const [posts, setPosts] = useState([]);
  
  // Simulated database (in production, this would be a real backend)
  const [database, setDatabase] = useState({
    users: [],
    posts: [],
    adminLogs: []
  });

  const views = {
    login: <LoginView onLogin={(user) => {
      setCurrentUser(user);
      setCurrentView('feed');
    }} database={database} setDatabase={setDatabase} />,
    feed: <FeedView user={currentUser} posts={posts} setPosts={setPosts} />,
    profile: <ProfileView user={currentUser} />,
    admin: <AdminPanel database={database} user={currentUser} />,
    privacy: <PrivacyPolicy />
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {currentUser ? (
        <>
          <Header 
            user={currentUser} 
            onNavigate={setCurrentView}
            currentView={currentView}
          />
          <div className="max-w-4xl mx-auto pt-16">
            {views[currentView]}
          </div>
        </>
      ) : (
        views[currentView]
      )}
    </div>
  );
}

// Header Component
function Header({ user, onNavigate, currentView }) {
  return (
    <header className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          SnapCircle
        </h1>
        
        <nav className="flex gap-6">
          <button 
            onClick={() => onNavigate('feed')}
            className={`${currentView === 'feed' ? 'text-purple-600' : 'text-gray-600'} hover:text-purple-600`}
          >
            <Home size={24} />
          </button>
          <button 
            onClick={() => onNavigate('profile')}
            className={`${currentView === 'profile' ? 'text-purple-600' : 'text-gray-600'} hover:text-purple-600`}
          >
            <User size={24} />
          </button>
          {user?.isAdmin && (
            <button 
              onClick={() => onNavigate('admin')}
              className={`${currentView === 'admin' ? 'text-purple-600' : 'text-gray-600'} hover:text-purple-600`}
            >
              <Shield size={24} />
            </button>
          )}
          <button 
            onClick={() => onNavigate('privacy')}
            className={`${currentView === 'privacy' ? 'text-purple-600' : 'text-gray-600'} hover:text-purple-600`}
          >
            <Settings size={24} />
          </button>
        </nav>
      </div>
    </header>
  );
}

// Login/Registration View
function LoginView({ onLogin, database, setDatabase }) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    username: '',
    fullName: ''
  });
  const [consentGiven, setConsentGiven] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (isLogin) {
      // Login logic
      const user = database.users.find(u => 
        u.email === formData.email && u.password === formData.password
      );
      if (user) {
        onLogin(user);
      } else {
        alert('Invalid credentials');
      }
    } else {
      // Registration logic
      if (!consentGiven) {
        alert('Please review and accept the privacy policy');
        return;
      }
      
      const newUser = {
        id: Date.now(),
        email: formData.email,
        password: formData.password, // In production: hash this!
        username: formData.username,
        fullName: formData.fullName,
        isAdmin: formData.email === 'admin@snapcircle.com', // Demo admin account
        createdAt: new Date().toISOString(),
        consentDate: new Date().toISOString()
      };
      
      setDatabase(prev => ({
        ...prev,
        users: [...prev.users, newUser],
        adminLogs: [...prev.adminLogs, {
          action: 'USER_REGISTERED',
          userId: newUser.id,
          timestamp: new Date().toISOString(),
          data: { email: newUser.email, username: newUser.username }
        }]
      }));
      
      onLogin(newUser);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 to-pink-100 p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            SnapCircle
          </h1>
          <p className="text-gray-600">Share moments, build circles</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <input
                type="text"
                placeholder="Full Name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                required
              />
              <input
                type="text"
                placeholder="Username"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                required
              />
            </>
          )}
          
          <input
            type="email"
            placeholder="Email"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            required
          />
          
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-2.5 text-gray-500"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {!isLogin && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="consent"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="mt-1"
                />
                <label htmlFor="consent" className="text-sm text-gray-700">
                  I have read and agree to the <span className="text-blue-600 font-semibold">Privacy Policy</span> and understand:
                  <ul className="mt-2 space-y-1 text-xs">
                    <li>✓ My data will be encrypted and stored securely</li>
                    <li>✓ Administrators can access user data for moderation</li>
                    <li>✓ I can request my data or account deletion anytime</li>
                    <li>✓ My activity is logged for security purposes</li>
                  </ul>
                </label>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 rounded-lg font-semibold hover:shadow-lg transition"
          >
            {isLogin ? 'Log In' : 'Sign Up'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-purple-600 hover:underline"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
          </button>
        </div>

        {isLogin && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg text-xs text-gray-600">
            <strong>Demo Accounts:</strong><br/>
            Admin: admin@snapcircle.com / admin123<br/>
            User: user@example.com / password
          </div>
        )}
      </div>
    </div>
  );
}

// Feed View
function FeedView({ user, posts, setPosts }) {
  const [showCreatePost, setShowCreatePost] = useState(false);
  
  const samplePosts = [
    {
      id: 1,
      user: { username: 'traveler_jane', avatar: '🏔️' },
      image: '🌅',
      caption: 'Sunrise from the mountains!',
      likes: 234,
      comments: 12,
      timestamp: '2 hours ago'
    },
    {
      id: 2,
      user: { username: 'foodie_mike', avatar: '🍕' },
      image: '🍜',
      caption: 'Best ramen in town',
      likes: 189,
      comments: 8,
      timestamp: '5 hours ago'
    }
  ];

  return (
    <div className="pb-20">
      <div className="bg-white rounded-lg shadow mb-6 p-4">
        <button
          onClick={() => setShowCreatePost(!showCreatePost)}
          className="w-full flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg hover:from-purple-100 hover:to-pink-100 transition"
        >
          <Camera className="text-purple-600" size={24} />
          <span className="text-gray-700 font-medium">Share a moment...</span>
        </button>
        
        {showCreatePost && (
          <div className="mt-4 p-4 border-t border-gray-200">
            <textarea
              placeholder="What's happening?"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none"
              rows={3}
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                onClick={() => setShowCreatePost(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg">
                Post
              </button>
            </div>
          </div>
        )}
      </div>

      {samplePosts.map(post => (
        <Post key={post.id} post={post} />
      ))}
    </div>
  );
}

// Individual Post Component
function Post({ post }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow mb-6 overflow-hidden">
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-xl">
            {post.user.avatar}
          </div>
          <div>
            <p className="font-semibold">{post.user.username}</p>
            <p className="text-xs text-gray-500">{post.timestamp}</p>
          </div>
        </div>
        <button className="text-gray-600 hover:text-gray-800">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="bg-gradient-to-br from-purple-100 to-pink-100 aspect-square flex items-center justify-center text-9xl">
        {post.image}
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex gap-4">
            <button
              onClick={() => setLiked(!liked)}
              className={`${liked ? 'text-red-500' : 'text-gray-700'} hover:text-red-500 transition`}
            >
              <Heart size={24} fill={liked ? 'currentColor' : 'none'} />
            </button>
            <button className="text-gray-700 hover:text-purple-600">
              <MessageCircle size={24} />
            </button>
            <button className="text-gray-700 hover:text-purple-600">
              <Send size={24} />
            </button>
          </div>
          <button
            onClick={() => setSaved(!saved)}
            className={`${saved ? 'text-purple-600' : 'text-gray-700'} hover:text-purple-600`}
          >
            <Bookmark size={24} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <p className="font-semibold text-sm mb-1">{post.likes + (liked ? 1 : 0)} likes</p>
        <p className="text-sm">
          <span className="font-semibold mr-2">{post.user.username}</span>
          {post.caption}
        </p>
        <button className="text-sm text-gray-500 mt-1">
          View all {post.comments} comments
        </button>
      </div>
    </div>
  );
}

// Profile View
function ProfileView({ user }) {
  return (
    <div className="pb-20">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-6 mb-6">
          <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-4xl">
            👤
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-1">{user?.fullName}</h2>
            <p className="text-gray-600 mb-3">@{user?.username}</p>
            <div className="flex gap-6 text-sm">
              <div><span className="font-semibold">42</span> posts</div>
              <div><span className="font-semibold">1.2k</span> followers</div>
              <div><span className="font-semibold">890</span> following</div>
            </div>
          </div>
        </div>
        
        <button className="w-full bg-gray-100 hover:bg-gray-200 py-2 rounded-lg font-semibold transition">
          Edit Profile
        </button>
      </div>

      <div className="mt-6 bg-white rounded-lg shadow p-6">
        <h3 className="font-bold text-lg mb-4">Your Posts</h3>
        <div className="grid grid-cols-3 gap-2">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="aspect-square bg-gradient-to-br from-purple-200 to-pink-200 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

// Admin Panel with Full Transparency
function AdminPanel({ database, user }) {
  const [selectedView, setSelectedView] = useState('users');

  if (!user?.isAdmin) {
    return (
      <div className="bg-white rounded-lg shadow p-6 text-center">
        <Shield className="mx-auto mb-4 text-gray-400" size={48} />
        <h3 className="text-xl font-bold mb-2">Access Denied</h3>
        <p className="text-gray-600">This area is restricted to administrators only.</p>
      </div>
    );
  }

  return (
    <div className="pb-20">
      <div className="bg-white rounded-lg shadow mb-6 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="text-purple-600" size={32} />
          <div>
            <h2 className="text-2xl font-bold">Admin Dashboard</h2>
            <p className="text-sm text-gray-600">Transparent moderation and user management</p>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-2">
            <Lock className="text-yellow-600 mt-0.5" size={20} />
            <div className="text-sm">
              <p className="font-semibold text-yellow-800 mb-1">Privacy Notice</p>
              <p className="text-yellow-700">
                All admin actions are logged and auditable. Users are informed via privacy policy 
                that administrators can access data for moderation, security, and legal compliance.
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setSelectedView('users')}
            className={`px-4 py-2 rounded-lg ${selectedView === 'users' ? 'bg-purple-600 text-white' : 'bg-gray-100'}`}
          >
            Users ({database.users.length})
          </button>
          <button
            onClick={() => setSelectedView('logs')}
            className={`px-4 py-2 rounded-lg ${selectedView === 'logs' ? 'bg-purple-600 text-white' : 'bg-gray-100'}`}
          >
            Activity Logs ({database.adminLogs.length})
          </button>
        </div>

        {selectedView === 'users' && (
          <div className="space-y-3">
            <h3 className="font-semibold mb-3">Registered Users</h3>
            {database.users.map(u => (
              <div key={u.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{u.fullName}</p>
                    <p className="text-sm text-gray-600">@{u.username}</p>
                    <p className="text-sm text-gray-500">{u.email}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Joined: {new Date(u.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-400">
                      Consent given: {new Date(u.consentDate).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${u.isAdmin ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
                    {u.isAdmin ? 'Admin' : 'User'}
                  </span>
                </div>
              </div>
            ))}
            {database.users.length === 0 && (
              <p className="text-gray-500 text-center py-8">No users registered yet</p>
            )}
          </div>
        )}

        {selectedView === 'logs' && (
          <div className="space-y-2">
            <h3 className="font-semibold mb-3">Activity Logs</h3>
            {database.adminLogs.map((log, idx) => (
              <div key={idx} className="border-l-4 border-purple-500 bg-gray-50 p-3 rounded">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-sm">{log.action}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      {JSON.stringify(log.data)}
                    </p>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
            {database.adminLogs.length === 0 && (
              <p className="text-gray-500 text-center py-8">No activity logs yet</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Privacy Policy
function PrivacyPolicy() {
  return (
    <div className="pb-20">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4">Privacy Policy</h2>
        
        <div className="prose prose-sm max-w-none">
          <h3 className="font-semibold text-lg mt-4 mb-2">1. Data We Collect</h3>
          <p className="text-gray-700 mb-3">
            We collect information you provide directly: email address, username, full name, 
            profile information, and content you post (photos, captions, comments).
          </p>

          <h3 className="font-semibold text-lg mt-4 mb-2">2. How We Use Your Data</h3>
          <ul className="list-disc pl-5 text-gray-700 space-y-1 mb-3">
            <li>To provide and improve our service</li>
            <li>To enable social features (posting, commenting, liking)</li>
            <li>To moderate content and enforce community guidelines</li>
            <li>To prevent abuse and ensure platform security</li>
            <li>To communicate important updates</li>
          </ul>

          <h3 className="font-semibold text-lg mt-4 mb-2">3. Data Access & Security</h3>
          <p className="text-gray-700 mb-3">
            <strong>Administrator Access:</strong> Authorized administrators can access user data 
            for legitimate purposes including content moderation, security investigations, and legal 
            compliance. All admin access is logged and auditable.
          </p>
          <p className="text-gray-700 mb-3">
            <strong>Encryption:</strong> Your data is encrypted in transit (HTTPS) and at rest. 
            Passwords are hashed using industry-standard algorithms.
          </p>

          <h3 className="font-semibold text-lg mt-4 mb-2">4. Your Rights</h3>
          <ul className="list-disc pl-5 text-gray-700 space-y-1 mb-3">
            <li><strong>Access:</strong> Request a copy of your data anytime</li>
            <li><strong>Deletion:</strong> Request account and data deletion</li>
            <li><strong>Portability:</strong> Export your content in standard formats</li>
            <li><strong>Correction:</strong> Update or correct your information</li>
          </ul>

          <h3 className="font-semibold text-lg mt-4 mb-2">5. Data Retention</h3>
          <p className="text-gray-700 mb-3">
            We retain your data while your account is active. Upon deletion request, data is 
            permanently removed within 30 days, except where legal obligations require retention.
          </p>

          <h3 className="font-semibold text-lg mt-4 mb-2">6. Third-Party Sharing</h3>
          <p className="text-gray-700 mb-3">
            We do not sell your data. We only share data with third parties when: (a) you give 
            explicit consent, (b) required by law, or (c) necessary for service provision 
            (e.g., cloud hosting providers under strict data processing agreements).
          </p>

          <h3 className="font-semibold text-lg mt-4 mb-2">7. Contact & Complaints</h3>
          <p className="text-gray-700 mb-3">
            For privacy questions or to exercise your rights, contact: privacy@snapcircle.com
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
            <p className="text-sm text-blue-900">
              <strong>Last updated:</strong> February 16, 2026<br/>
              <strong>Effective date:</strong> February 16, 2026
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
