import mongoose from 'mongoose';

const winnerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  draw: { type: mongoose.Schema.Types.ObjectId, ref: 'Draw', required: true },
  matchCount: { type: Number, enum: [3, 4, 5], required: true },
  matchedNumbers: [Number],
  prizeAmount: { type: Number, required: true },
  proofImageUrl: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 'paid'],
    default: 'pending',
  },
  createdAt: { type: Date, default: Date.now },
});

const Winner = mongoose.model('Winner', winnerSchema);
export default Winner;
