import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { List, Switch, Divider } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SettingsScreen = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [locationTracking, setLocationTracking] = useState(false);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    // Add theme switching logic here
  };

  const toggleOfflineMode = () => {
    setOfflineMode(!offlineMode);
    // Add offline mode logic here
  };

  const toggleLocationTracking = () => {
    setLocationTracking(!locationTracking);
    // Add location tracking logic here
  };

  return (
    <View style={styles.container}>
      <List.Section>
        <List.Subheader>App Settings</List.Subheader>
        <List.Item
          title="Dark Mode"
          right={() => (
            <Switch value={darkMode} onValueChange={toggleDarkMode} />
          )}
        />
        <Divider />
        <List.Item
          title="Offline Mode"
          description="Save POIs locally for offline access"
          right={() => (
            <Switch value={offlineMode} onValueChange={toggleOfflineMode} />
          )}
        />
        <Divider />
        <List.Item
          title="Background Location Tracking"
          description="Track location updates in background"
          right={() => (
            <Switch value={locationTracking} onValueChange={toggleLocationTracking} />
          )}
        />
      </List.Section>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default SettingsScreen;