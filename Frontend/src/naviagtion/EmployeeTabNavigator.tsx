import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Home from '../screen/Home';
import UserLeave from '../screen/UserLeave';
import Profile from '../screen/Profile';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const Tab = createBottomTabNavigator();

export default function EmployeeTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#000',
        tabBarInactiveTintColor: '#777',
        tabBarIcon: ({ color, size }) => {
          let iconName: string = '';

          if (route.name === 'Home') iconName = 'home';
          if (route.name === 'Leave') iconName = 'event';
          if (route.name === 'Profile') iconName = 'person';

          return <MaterialIcons name={iconName} color={color} size={size} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Leave" component={UserLeave} />
      <Tab.Screen name="Profile" component={Profile} />
    </Tab.Navigator>
  );
}
