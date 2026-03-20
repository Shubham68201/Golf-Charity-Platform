import mongoose from 'mongoose';

const prizePoolSchema = new mongoose.Schema({
  total: { type: Number, default: 0 },
  fiveMatch: { type: Number, default: 0 },   // 40%
  fourMatch: { type: Number, default: 0 },   // 35%
  threeMatch: { type: Number, default: 0 },  // 25%
});

const drawSchema = new mongoose.Schema({
  month: { type: Number, required: true, min: 1, max: 12 },
  year: { type: Number, required: true },
  numbers: {
    type: [Number],
    validate: {
      validator: function (val) {
        return val.length === 5;
      },
      message: 'Draw must have exactly 5 numbers',
    },
  },
  type: { type: String, enum: ['random', 'algorithmic'], required: true },
  status: { type: String, enum: ['simulated', 'published'], default: 'simulated' },
  prizePool: { type: prizePoolSchema, default: () => ({}) },
  jackpotCarryover: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

// Compound index to prevent duplicate draws for the same month/year
drawSchema.index({ month: 1, year: 1 }, { unique: true });

const Draw = mongoose.model('Draw', drawSchema);
export default Draw;
