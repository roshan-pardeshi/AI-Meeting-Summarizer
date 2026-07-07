const jwt = require('jsonwebtoken');
const admin = require('firebase-admin');
const User = require('../models/User');
require('dotenv').config();

// Initialize Firebase Admin if configuration is provided
let firebaseApp = null;
if (process.env.FIREBASE_PROJECT_ID) {
  try {
    firebaseApp = admin.initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID
    }, 'firebase-app');
    console.log('Firebase Admin SDK initialized successfully.');
  } catch (error) {
    console.warn('Firebase Admin SDK could not initialize (probably missing credentials or project ID):', error.message);
  }
}

/**
 * Middleware to authenticate requests using local JWT or Firebase ID Token
 */
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // 1. Try Firebase Auth first if enabled and the token looks like a Firebase token
      // Firebase tokens are usually much longer than standard custom JWTs
      if (firebaseApp && token.length > 500) {
        try {
          const decodedFirebaseToken = await admin.auth(firebaseApp).verifyIdToken(token);
          const { email, name, picture } = decodedFirebaseToken;

          // Find or create local database record for this Firebase user
          let user = await User.findOne({ where: { email } });
          if (!user) {
            user = await User.create({
              name: name || email.split('@')[0],
              email: email,
              profile_image: picture || null
            });
          }

          req.user = user;
          return next();
        } catch (firebaseError) {
          console.warn('Firebase token verification failed, trying standard JWT:', firebaseError.message);
          // Fall through to try custom JWT verification
        }
      }

      // 2. Try standard custom JWT verification
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkey123!');
      
      const user = await User.findByPk(decoded.id);
      if (!user) {
        return res.status(401).json({ success: false, message: 'User not found in database.' });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error('Authorization error:', error);
      return res.status(401).json({ success: false, message: 'Not authorized, token failed.' });
    }
  } else {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided.' });
  }
};

module.exports = { protect };
