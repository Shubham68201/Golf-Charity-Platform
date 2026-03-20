import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const scoreSchema = new mongoose.Schema({
  value: { type: Number, min: 1, max: 45, required: true },
  date: { type: Date, default: Date.now },
});

const subscriptionSchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['active', 'inactive', 'lapsed'],
    default: 'inactive',
  },
  plan: { type: String, enum: ['monthly', 'yearly'] },
  startDate: Date,
  endDate: Date,
  razorpayOrderId: String,
  razorpayPaymentId: String,
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, unique: true, required: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  subscription: { type: subscriptionSchema, default: () => ({}) },
  scores: {
    type: [scoreSchema],
    validate: {
      validator: function (val) {
        return val.length <= 5;
      },
      message: 'Scores array cannot exceed 5 entries',
    },
  },
  charity: { type: mongoose.Schema.Types.ObjectId, ref: 'Charity' },
  charityPercentage: { type: Number, default: 10, min: 10, max: 100 },
  createdAt: { type: Date, default: Date.now },
});

// Hash password before saving
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

const User = mongoose.model('User', userSchema);
export default User;
