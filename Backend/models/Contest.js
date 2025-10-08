import mongoose from 'mongoose';

const mcqQuestionSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true
  },
  question: {
    type: String,
    required: true
  },
  options: [{
    type: String,
    required: true
  }],
  correctAnswer: {
    type: Number,
    required: true,
    min: 0,
    max: 3
  },
  points: {
    type: Number,
    default: 10
  },
  timeLimit: {
    type: Number,
    default: 30 // seconds
  }
});

const participantSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  username: {
    type: String,
    required: true
  },
  score: {
    type: Number,
    default: 0
  },
  answers: [{
    questionId: Number,
    selectedAnswer: Number,
    isCorrect: Boolean,
    timeSpent: Number,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  joinedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  },
  isCompleted: {
    type: Boolean,
    default: false
  }
});

const contestSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  creatorId: {
    type: String,
    required: true
  },
  creatorName: {
    type: String,
    required: true
  },
  contestCode: {
    type: String,
    unique: true
  },
  subject: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  questions: [mcqQuestionSchema],
  participants: [participantSchema],
  maxParticipants: {
    type: Number,
    default: 100
  },
  duration: {
    type: Number,
    required: true // in minutes
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['upcoming', 'active', 'completed'],
    default: 'upcoming'
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  prizes: {
    first: { type: String, default: "Winner Badge" },
    second: { type: String, default: "Runner-up Badge" },
    third: { type: String, default: "Third Place Badge" }
  }
}, {
  timestamps: true
});

// Generate a random contest code before validation
contestSchema.pre('validate', function(next) {
  if (!this.contestCode) {
    this.contestCode = Math.random().toString(36).substr(2, 8).toUpperCase();
  }
  next();
});

// Backup: Generate a random contest code before save if still missing
contestSchema.pre('save', function(next) {
  if (!this.contestCode) {
    this.contestCode = Math.random().toString(36).substr(2, 8).toUpperCase();
  }
  next();
});

// Update contest status based on current time
contestSchema.methods.updateStatus = function() {
  const now = new Date();
  if (now < this.startTime) {
    this.status = 'upcoming';
  } else if (now >= this.startTime && now <= this.endTime) {
    this.status = 'active';
  } else {
    this.status = 'completed';
  }
  return this.save();
};

// Get leaderboard for this contest
contestSchema.methods.getLeaderboard = function() {
  return this.participants
    .filter(p => p.isCompleted)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(a.completedAt) - new Date(b.completedAt);
    })
    .map((participant, index) => ({
      rank: index + 1,
      userId: participant.userId,
      username: participant.username,
      score: participant.score,
      completedAt: participant.completedAt
    }));
};

const Contest = mongoose.model('Contest', contestSchema);
export default Contest;
