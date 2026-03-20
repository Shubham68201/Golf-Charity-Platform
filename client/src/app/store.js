import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import subscriptionReducer from '../features/subscription/subscriptionSlice';
import scoresReducer from '../features/scores/scoresSlice';
import charityReducer from '../features/charity/charitySlice';
import drawReducer from '../features/draw/drawSlice';
import winnersReducer from '../features/winners/winnerSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    subscription: subscriptionReducer,
    scores: scoresReducer,
    charity: charityReducer,
    draw: drawReducer,
    winners: winnersReducer,
  },
});

export default store;
