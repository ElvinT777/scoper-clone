import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
    select: false,
  },
  profile: {
    name: { type: String, default: '' },
    age: { type: String, default: '' },
    occupation: { type: String, default: '' },
    goals: { type: String, default: '' },
    challenges: { type: String, default: '' },
    values: { type: String, default: '' },
    isComplete: { type: Boolean, default: false },
  },
  insights: {
    personality_type: { type: String, default: '' },
    core_motivations: { type: mongoose.Schema.Types.Mixed, default: null },
    communication_style: { type: String, default: '' },
    strengths: { type: mongoose.Schema.Types.Mixed, default: null },
    growth_areas: { type: mongoose.Schema.Types.Mixed, default: null },
    coaching_approach: { type: String, default: '' },
    learned_patterns: { type: [String], default: [] },
    raw_insights: { type: String, default: '' },
    last_updated: { type: Date, default: null },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Hash password before saving
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.models.User || mongoose.model('User', UserSchema);
