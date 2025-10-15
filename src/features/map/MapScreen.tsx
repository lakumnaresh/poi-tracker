import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Text, Alert, Platform, PermissionsAndroid } from 'react-native';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import { FAB, Portal, Dialog, TextInput, Button } from 'react-native-paper';
import Geolocation from '@react-native-community/geolocation';
import { useDispatch, useSelector } from 'react-redux';
import { Location, PointOfInterest, Region } from '../../shared/types';
import { addPOI, findNearbyPOIs } from '../poi/poiSlice';
import { AppDispatch, RootState } from '../../shared/store';

const MapScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const pois = useSelector((state: RootState) => state.poi.items);
  const nearbyPois = useSelector((state: RootState) => state.poi.nearbyPOIs);

  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [poiName, setPoiName] = useState('');
  const [poiDescription, setPoiDescription] = useState('');
  const [searchRadius, setSearchRadius] = useState(5); // 5km default radius

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async (): Promise<void> => {
    try {
      if (Platform.OS === 'ios') {
        Geolocation.setRNConfiguration({
          skipPermissionRequests: false,
          authorizationLevel: 'whenInUse',
        });
        Geolocation.requestAuthorization();
        getCurrentPosition();
      } else if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to your location.',
            buttonPositive: 'OK',
          },
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          getCurrentPosition();
        } else {
          Alert.alert('Permission Denied', 'Location permission is required.');
        }
      }
    } catch (err) {
      console.warn(err);
    }
  };

  const getCurrentPosition = () => {
    Geolocation.getCurrentPosition(
      (position) => {
        console.log("-position: " + JSON.stringify(position));
        setCurrentLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => console.log(error),
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
      }
    );
  };



  const handleMapPress = (e: any) => {
    setSelectedLocation(e.nativeEvent.coordinate);
    setDialogVisible(true);
  };

  const handleAddPOI = () => {
    if (selectedLocation && poiName && poiDescription) {
      dispatch(addPOI({
        name: poiName,
        description: poiDescription,
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
      }));
      setDialogVisible(false);
      setPoiName('');
      setPoiDescription('');
      setSelectedLocation(null);
    }
  };

  const handleSearchNearby = () => {
    if (currentLocation) {
      dispatch(findNearbyPOIs({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        radius: searchRadius,
      }));
    }
  };

  return (
    <View style={styles.container}>
      {currentLocation ? (
        <MapView
          //provider={PROVIDER_GOOGLE}
          style={styles.map}
          //initialRegion={{ latitude: 17.4375, longitude: 78.4483, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
          initialRegion={{
            ...currentLocation,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }}
          onPress={handleMapPress}
        >
          {/* Current Location Marker */}
          <Marker
            coordinate={currentLocation}
            title="You are here"
            pinColor="blue"
          />

          {/* POI Markers */}
          {pois.map((poi) => (
            <Marker
              key={poi.id}
              coordinate={{
                latitude: poi.latitude,
                longitude: poi.longitude,
              }}
              title={poi.name}
              description={poi.description}
            />
          ))}

          {/* Nearby POIs */}
          {nearbyPois.map((poi) => (
            <Marker
              key={poi.id}
              coordinate={{
                latitude: poi.latitude,
                longitude: poi.longitude,
              }}
              title={poi.name}
              description={poi.description}
              pinColor="green"
            />
          ))}

          {/* Search Radius Circle */}
          {currentLocation && (
            <Circle
              center={currentLocation}
              radius={searchRadius * 1000}
              strokeWidth={1}
              strokeColor="rgba(33, 150, 243, 0.5)"
              fillColor="rgba(33, 150, 243, 0.1)"
            />
          )}
        </MapView>
      ) : (
        <View style={styles.centerContainer}>
          <Text style={styles.noAccessText}>No Location Access</Text>
          <Button onPress={requestLocationPermission}>Grant Permission</Button>
        </View>
      )}

      {/* Add POI Dialog */}
      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
          <Dialog.Title>Add New POI</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Name"
              value={poiName}
              onChangeText={setPoiName}
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Description"
              value={poiDescription}
              onChangeText={setPoiDescription}
              mode="outlined"
              multiline
              numberOfLines={3}
              style={styles.input}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleAddPOI}>Add</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* FAB for searching nearby POIs */}
      <FAB
        style={styles.fab}
        icon="magnify"
        onPress={handleSearchNearby}
        label="Find Nearby"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
    height: '100%',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  input: {
    marginBottom: 10,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noAccessText: {
    marginBottom: 10,
    color: 'black',
    fontSize: 18,
  },
});

export default MapScreen;