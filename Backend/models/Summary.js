import mongoose from 'mongoose';

const summarySchema = new mongoose.Schema({
  fileId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  summaryType: {
    type: String,
    enum: ['brief', 'standard', 'detailed'],
    default: 'standard'
  }
}, {
  timestamps: true
});

const Summary = mongoose.model('Summary', summarySchema);
export default Summary;
