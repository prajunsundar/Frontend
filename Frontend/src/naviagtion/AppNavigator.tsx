import React, { useEffect, useState } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Login from "../screen/Login";
import UpdateProfile from "../screen/UpdateProfile";
import NewLeave from "../components/NewLeave";
import EmployeeTabNavigator from "./EmployeeTabNavigator";
import AdminTabNavigator from "./AdminTabNavigator";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NewAnnouncement from "../components/NewAnnouncement";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await AsyncStorage.getItem("user");
        if (userData) {
          setUser(JSON.parse(userData));
        }
      }finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  if (loading) return null;


    const initialRoute = !user
  ? "Login"
  : user.user_type === "Employee" && !user.superuser
  ? "EmployeeMain"
  : "AdminMain";
  return (
  <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={Login} />
    <Stack.Screen name="EmployeeMain" component={EmployeeTabNavigator} />
    <Stack.Screen name="AdminMain" component={AdminTabNavigator} />
    <Stack.Screen name="NewLeave" component={NewLeave} />
    <Stack.Screen name="UpdateProfile" component={UpdateProfile} />
    <Stack.Screen name="NewAnnouncement" component={NewAnnouncement} />
  </Stack.Navigator>



  );
}
