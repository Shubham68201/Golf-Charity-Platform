import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchDraws = createAsyncThunk(
  'draw/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/draws');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchLatestDraw = createAsyncThunk(
  'draw/fetchLatest',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/draws/latest');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const drawSlice = createSlice({
  name: 'draw',
  initialState: {
    draws: [],
    latest: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch All
      .addCase(fetchDraws.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDraws.fulfilled, (state, action) => {
        state.loading = false;
        state.draws = action.payload;
      })
      .addCase(fetchDraws.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Latest
      .addCase(fetchLatestDraw.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLatestDraw.fulfilled, (state, action) => {
        state.loading = false;
        state.latest = action.payload;
      })
      .addCase(fetchLatestDraw.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default drawSlice.reducer;
