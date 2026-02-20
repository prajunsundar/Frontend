import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, Pressable, Alert } from "react-native";
import api from "../api/api";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

export default function Dashboard() {
  const navigation = useNavigation<any>();

  const [overview, setOverview] = useState<{ Pending: number; Approved: number; Rejected: number }>({
    Pending: 0,
    Approved: 0,
    Rejected: 0,
  });

  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const handleLogout = async () => {
    try {
      const [accessToken, refreshToken] = await Promise.all([
        AsyncStorage.getItem('access_token'),
        AsyncStorage.getItem('refresh_token')
      ]);

      if (refreshToken) {
        await api.post(
          'hr/logout/',
          { refresh: refreshToken },
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
      }
    } catch (error) {
      Alert.alert('Something went wrong');
    } finally {
      const keys = ['access_token', 'refresh_token', 'user'];
      await AsyncStorage.multiRemove(keys);
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }
  };

  const userLogout = () => {
    Alert.alert('Confirm Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: handleLogout },
    ]);
  };

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        try {
          setLoading(true);
          const res = await api.get("hr/leaves/overviews/");
          setOverview(res.data.overview);
          setLeaves(res.data.leaves);
        } catch (error) {
          Alert.alert("Something went wrong");
        } finally {
          setLoading(false);
        }
      };

      fetchData();
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  const statusColors: any = {
    Pending: "#f0ad4e",
    Approved: "#5cb85c",
    Rejected: "#d9534f",
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#f2f2f2" }}>
      <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
        <Text style={styles.heading}>Admin Dashboard</Text>
        <Pressable style={styles.logoutButton} onPress={userLogout}>
          <MaterialIcons name="logout" size={20} color="#ffffff" />
        </Pressable>
      </View>

      <View style={styles.overviewContainer}>
        {Object.entries(overview).map(([status, count]) => (
          <View key={status} style={[styles.card, { backgroundColor: statusColors[status] }]}>
            <Text style={styles.cardCount}>{count}</Text>
            <Text style={styles.cardText}>{status}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },

  heading: {
    fontSize: 32,
    fontWeight: "bold",
    marginTop: 50,
    marginLeft: 20,
    marginBottom: 20,
    color: "#000",
  },

  overviewContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 30,
    paddingHorizontal: 10,
  },

  card: {
    width: "30%",
    borderRadius: 15,
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },

  cardCount: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
  },

  cardText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
    marginTop: 5,
  },

  logoutButton: {
    backgroundColor: "#fd0000",
    padding: 14,
    borderRadius: 30,
    marginTop: 50,
    marginLeft: 20,
    marginBottom: 20,
  }
});