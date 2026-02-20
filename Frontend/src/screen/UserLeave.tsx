import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import api from '../api/api';
import AllLeaves from '../components/AllLeaves';

export default function UserLeave() {
  const navigation = useNavigation<any>();
  const [leave, setLeave] = useState([]);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const fetchLeave = async () => {
        try {
          setLoading(true);
          const res = await api.get('user/my/leave/');
          setLeave(res.data);
        } catch (error) {
          Alert.alert('Error', 'Failed to load your leaves');
        } finally {
          setLoading(false);
        }
      };
      fetchLeave();
    }, [])
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#f5f5f5" }}>

     
      <View style={styles.header}>
        <Text style={styles.heading}>My Leaves</Text>

        <Pressable
          style={styles.addButton}
          onPress={() => navigation.navigate('NewLeave')}
        >
          <MaterialIcons name="add" size={26} color="#fff" />
        </Pressable>
      </View>

     
      <AllLeaves leave={leave} />

    </View>
  );
}















const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: "#000",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  heading: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#fff",
  },

  addButton: {
    backgroundColor: "#333",
    padding: 10,
    borderRadius: 30,
  },
});
