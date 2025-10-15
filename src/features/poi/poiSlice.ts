import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PointOfInterest, GeoQueryParams } from '../../shared/types';

const API_URL = 'http://10.0.2.2:3000/api';

interface POIState {
  items: PointOfInterest[];
  loading: boolean;
  error: string | null;
  nearbyPOIs: PointOfInterest[];
}

const initialState: POIState = {
  items: [],
  loading: false,
  error: null,
  nearbyPOIs: [],
};

export const fetchPOIs = createAsyncThunk(
  'poi/fetchPOIs',
  async (_, { rejectWithValue }) => {
    try {
      console.log("-Fetching POIs");
      const response = await axios.get(`${API_URL}/pois`);
      //console.log("Fetched POIs: ", response.data);
      return response.data;
    } catch (error) {
      console.error("Error fetching POIs: ", error);
      return rejectWithValue('Failed to fetch POIs');
    }
  }
);

export const addPOI = createAsyncThunk(
  'poi/addPOI',
  async (poi: Omit<PointOfInterest, 'id' | 'createdAt' | 'updatedAt'>, { rejectWithValue }) => {
    try {
      console.log("-Adding POI: " + JSON.stringify(poi));
      const response = await axios.post(`${API_URL}/pois`, poi);
      return response.data;
    } catch (error) {
      return rejectWithValue('Failed to add POI');
    }
  }
);

export const updatePOI = createAsyncThunk(
  'poi/updatePOI',
  async (poi: PointOfInterest, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${API_URL}/pois/${poi.id}`, poi);
      return response.data;
    } catch (error) {
      return rejectWithValue('Failed to update POI');
    }
  }
);

export const deletePOI = createAsyncThunk(
  'poi/deletePOI',
  async (id: string, { rejectWithValue }) => {
    try {
      await axios.delete(`${API_URL}/pois/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue('Failed to delete POI');
    }
  }
);

export const findNearbyPOIs = createAsyncThunk(
  'poi/findNearbyPOIs',
  async (params: GeoQueryParams, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/pois/nearby`, { params });
      return response.data;
    } catch (error) {
      return rejectWithValue('Failed to find nearby POIs');
    }
  }
);

const poiSlice = createSlice({
  name: 'poi',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPOIs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPOIs.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchPOIs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(addPOI.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updatePOI.fulfilled, (state, action) => {
        const index = state.items.findIndex((poi) => poi.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(deletePOI.fulfilled, (state, action) => {
        state.items = state.items.filter((poi) => poi.id !== action.payload);
      })
      .addCase(findNearbyPOIs.fulfilled, (state, action) => {
        state.nearbyPOIs = action.payload;
      });
  },
});

export default poiSlice.reducer;