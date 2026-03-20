import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchScores = createAsyncThunk(
  'scores/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/scores');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addScore = createAsyncThunk(
  'scores/add',
  async (scoreData, { rejectWithValue }) => {
    try {
      const response = await api.post('/scores', scoreData);
      return response.data; // Server returns updated scores array
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const editScore = createAsyncThunk(
  'scores/edit',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/scores/${id}`, data);
      return response.data; // Server returns updated scores array
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const scoresSlice = createSlice({
  name: 'scores',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchScores.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchScores.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchScores.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add
      .addCase(addScore.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addScore.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload; // Replace fully with updated array (handles max-5 limit)
      })
      .addCase(addScore.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Edit
      .addCase(editScore.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(editScore.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(editScore.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default scoresSlice.reducer;
