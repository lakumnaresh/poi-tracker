import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PointOfInterest, GeoQueryParams } from '../shared/types';

const API_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

export const fetchPOIs = async () => {
  try {
    const cachedData = await AsyncStorage.getItem('pois');
    if (cachedData) {
      return JSON.parse(cachedData);
    }

    const response = await api.get('/pois');
    await AsyncStorage.setItem('pois', JSON.stringify(response.data));
    return response.data;
  } catch (error) {
    console.error('Error fetching POIs:', error);
    throw error;
  }
};

export const createPOI = async (poi: Omit<PointOfInterest, 'id' | 'createdAt' | 'updatedAt'>) => {
  try {
    const response = await api.post('/pois', poi);
    const pois = await fetchPOIs();
    await AsyncStorage.setItem('pois', JSON.stringify([...pois, response.data]));
    return response.data;
  } catch (error) {
    console.error('Error creating POI:', error);
    throw error;
  }
};

export const updatePOI = async (poi: PointOfInterest) => {
  try {
    const response = await api.put(`/pois/${poi.id}`, poi);
    const pois = await fetchPOIs();
    const updatedPois = pois.map((p: PointOfInterest) =>
      p.id === poi.id ? response.data : p
    );
    await AsyncStorage.setItem('pois', JSON.stringify(updatedPois));
    return response.data;
  } catch (error) {
    console.error('Error updating POI:', error);
    throw error;
  }
};

export const deletePOI = async (id: string) => {
  try {
    await api.delete(`/pois/${id}`);
    const pois = await fetchPOIs();
    const filteredPois = pois.filter((p: PointOfInterest) => p.id !== id);
    await AsyncStorage.setItem('pois', JSON.stringify(filteredPois));
  } catch (error) {
    console.error('Error deleting POI:', error);
    throw error;
  }
};

export const findNearbyPOIs = async (params: GeoQueryParams) => {
  try {
    const response = await api.get('/pois/nearby', { params });
    return response.data;
  } catch (error) {
    console.error('Error finding nearby POIs:', error);
    throw error;
  }
};