import mongoose from 'mongoose';

const ConversationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  scenario: {
    type: String,
    required: true,
  },
  response: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    default: 'general',
  },
  sentiment: {
    type: String,
    enum: ['positive', 'neutral', 'negative', 'mixed'],
    default: 'neutral',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for efficient queries
ConversationSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.models.Conversation || mongoose.model('Conversation', ConversationSchema);
