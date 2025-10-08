import mongoose from 'mongoose';

const cardSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true
  },
  question: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  lastReviewed: {
    type: Date,
    default: null
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  nextReview: {
    type: Date,
    default: null
  }
});

const flashcardSchema = new mongoose.Schema({
  fileId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File',
    required: true
  },
  cards: [cardSchema],
  totalCards: {
    type: Number,
    default: function() {
      return this.cards.length;
    }
  }
}, {
  timestamps: true
});

const Flashcard = mongoose.model('Flashcard', flashcardSchema);
export default Flashcard;
