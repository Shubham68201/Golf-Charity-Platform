import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchCharities = createAsyncThunk(
  'charity/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/charities');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const selectCharity = createAsyncThunk(
  'charity/select',
  async (charityId, { rejectWithValue }) => {
    try {
      const response = await api.post('/charities/select', { charityId });
      return response.data.charity;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const unselectCharity = createAsyncThunk(
  'charity/unselect',
  async (_, { rejectWithValue }) => {
    try {
      await api.delete('/charities/select');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const updatePercentage = createAsyncThunk(
  'charity/updatePercentage',
  async (percentage, { rejectWithValue }) => {
    try {
      const response = await api.put('/charities/percentage', { percentage });
      return response.data.charityPercentage;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const charitySlice = createSlice({
  name: 'charity',
  initialState: {
    list: [],
    loading: false,
    selecting: false,
    error: null,
    selectError: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch all
      .addCase(fetchCharities.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCharities.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchCharities.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Select
      .addCase(selectCharity.pending, (state) => {
        state.selecting = true;
        state.selectError = null;
      })
      .addCase(selectCharity.fulfilled, (state) => {
        state.selecting = false;
      })
      .addCase(selectCharity.rejected, (state, action) => {
        state.selecting = false;
        state.selectError = action.payload;
      })

      // Unselect
      .addCase(unselectCharity.pending, (state) => {
        state.selecting = true;
        state.selectError = null;
      })
      .addCase(unselectCharity.fulfilled, (state) => {
        state.selecting = false;
      })
      .addCase(unselectCharity.rejected, (state, action) => {
        state.selecting = false;
        state.selectError = action.payload;
      })

      // Update percentage
      // eslint-disable-next-line no-unused-vars
      .addCase(updatePercentage.fulfilled, (state) => {
        // Percentage lives on auth user, handled via fetchMe in component
      });
  },
});

export default charitySlice.reducer;