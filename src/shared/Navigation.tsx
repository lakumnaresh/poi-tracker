import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MapScreen from '../features/map/MapScreen';
import POIListScreen from '../features/poi/POIListScreen';
import SettingsScreen from '../features/settings/SettingsScreen';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';

const Tab = createBottomTabNavigator();

// Pre-define icon components to avoid recreating during render
const MapIcon = ({ color, size }: {color: string, size: number}) => (
  <MaterialIcons name="map" color={color} size={size} />
);

const POIIcon = ({ color, size }: {color: string, size: number}) => (
  <MaterialIcons name="location-on" color={color} size={size} />
);

const SettingsIcon = ({ color, size }: {color: string, size: number}) => (
  <MaterialIcons name="settings" color={color} size={size} />
);

export default function Navigation() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#2196F3',
          tabBarInactiveTintColor: 'gray',
          headerShown: true,
        }}
      >
        <Tab.Screen
          name="Map"
          component={MapScreen}
          options={{
            tabBarIcon: MapIcon,
          }}
        />
        <Tab.Screen
          name="POIs"
          component={POIListScreen}
          options={{
            tabBarIcon: POIIcon,
          }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            tabBarIcon: SettingsIcon,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}