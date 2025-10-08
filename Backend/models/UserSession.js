import mongoose from 'mongoose';

const userSessionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    unique: true,
    required: true
  },
  lastActivity: {
    type: Date,
    default: Date.now
  },
  ipAddress: {
    type: String,
    default: ''
  },
  userAgent: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Auto-delete sessions after 24 hours of inactivity
userSessionSchema.index({ lastActivity: 1 }, { expireAfterSeconds: 86400 });

const UserSession = mongoose.model('UserSession', userSessionSchema);
export default UserSession;
