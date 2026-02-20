import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Dashboard from '../screen/Dashboard';
import UserLeave from '../screen/UserLeave';
import Home from '../screen/Home';
import Profile from '../screen/Profile';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdminLeaves from '../screen/AdminLeaves';
import Announcement from '../screen/Announcement';

const Tab = createBottomTabNavigator();

export default function AdminTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#000',
        tabBarInactiveTintColor: '#777',
        tabBarIcon: ({ color, size }) => {
          let iconName: string = '';

          if (route.name === 'Dashboard') iconName = 'dashboard';
          if (route.name === 'Leave') iconName = 'event';
          if (route.name === 'Announcement') iconName = 'campaign';
          if (route.name === 'Employees') iconName = 'people';

          return <MaterialIcons name={iconName} color={color} size={size} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={Dashboard} />
      <Tab.Screen name="Leave" component={AdminLeaves} />
      <Tab.Screen name="Announcement" component={Announcement} /> 
    </Tab.Navigator>
  );
}
