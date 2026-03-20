import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  title: String,
  date: Date,
  description: String,
});

const charitySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  imageUrl: { type: String, default: '' },
  website: { type: String, default: '' },
  isFeatured: { type: Boolean, default: false },
  events: [eventSchema],
  createdAt: { type: Date, default: Date.now },
});

const Charity = mongoose.model('Charity', charitySchema);
export default Charity;
