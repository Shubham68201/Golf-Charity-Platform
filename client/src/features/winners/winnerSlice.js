import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchMyWinnings = createAsyncThunk(
  'winners/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/winners/me');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const uploadWinnerProof = createAsyncThunk(
  'winners/uploadProof',
  async ({ winnerId, file }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('proof', file);
      const response = await api.post(`/winners/${winnerId}/upload-proof`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return { winnerId, proofImageUrl: response.data.proofImageUrl };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const winnerSlice = createSlice({
  name: 'winners',
  initialState: {
    items: [],
    loading: false,
    uploading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch my winnings
      .addCase(fetchMyWinnings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyWinnings.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMyWinnings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Upload proof
      .addCase(uploadWinnerProof.pending, (state) => {
        state.uploading = true;
      })
      .addCase(uploadWinnerProof.fulfilled, (state, action) => {
        state.uploading = false;
        // Update the proof URL on the winner in state so UI reflects instantly
        const winner = state.items.find(w => w._id === action.payload.winnerId);
        if (winner) {
          winner.proofImageUrl = action.payload.proofImageUrl;
          winner.status = 'pending'; // awaiting admin verification
        }
      })
      .addCase(uploadWinnerProof.rejected, (state) => {
        state.uploading = false;
      });
  },
});

export default winnerSlice.reducer;