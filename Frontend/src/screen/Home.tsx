import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import api from '../api/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Home() {
  const [announcement, setAnnouncement] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState<'ALL' | 'DEPARTMENT' | 'ME'>('ALL');
  const [user, setUser] = useState<{ fullname: string } | null>(null);

  const [badgeCount, setBadgeCount] = useState(0);
  const lastSeenIdRef = useRef<number | null>(null);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  useEffect(() => {
    const getUser = async () => {
      try {
        const userData = await AsyncStorage.getItem('user');
        if (userData) setUser(JSON.parse(userData));
      } catch (error) {
        Alert.alert('Error', 'Failed to load user');
      } finally {
        setLoading(false);
      }
    };
    getUser();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        try {
          const [announcementRes, notificationRes] = await Promise.all([
            api.get('user/all/announcement/'),
            api.get('user/my/notifications/'),
          ]);

          setAnnouncement(announcementRes.data);

          const newNotifications = notificationRes.data;
          setNotifications(newNotifications);

          if (lastSeenIdRef.current !== null) {
            const newOnes = newNotifications.filter(
              (item: any) => item.id > lastSeenIdRef.current!
            );
            setBadgeCount(newOnes.length);
          } else {
            setBadgeCount(newNotifications.length);
          }

        } catch (error) {
          Alert.alert('Error', 'Failed to load data');
        }
      };

      fetchData();
    }, [])
  );

  const firstName = user?.fullname.split(' ')[0] || '';

  const filteredAnnouncements = announcement.filter((item: any) => {
    if (filter === 'ALL') return true;
    if (filter === 'DEPARTMENT') return item.departments?.length > 0;
    if (filter === 'ME') return item.employees?.length > 0;
    return true;
  });

  return (
    <View style={{ flex: 1 }}>
      {loading || !user ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text>Loading...</Text>
        </View>
      ) : (
        <>
          <View style={styles.header}>
            <Text style={styles.heading}>Hi {firstName}</Text>

            <Pressable
              onPress={() => {
                setModalVisible(true);

                if (notifications.length > 0) {
                  const highestId = Math.max(
                    ...notifications.map((n) => n.id)
                  );
                  lastSeenIdRef.current = highestId;
                }

                setBadgeCount(0);
              }}
              style={styles.bell}
            >
              <MaterialIcons name="notifications" size={28} color="#f68802" />

              {badgeCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{badgeCount}</Text>
                </View>
              )}
            </Pressable>
          </View>

          <View style={styles.filterContainer}>
            {['ALL', 'DEPARTMENT', 'ME'].map((f) => (
              <Text
                key={f}
                onPress={() => setFilter(f as any)}
                style={[styles.filterText, filter === f && styles.activeFilter]}
              >
                {f === 'ALL'
                  ? 'All'
                  : f === 'DEPARTMENT'
                  ? 'Department'
                  : 'Only Me'}
              </Text>
            ))}
          </View>

          <FlatList
            data={filteredAnnouncements}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ paddingBottom: 20 }}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.title}>{item.title}</Text>
                <Text>{item.description}</Text>
                <Text>Date: {formatDate(item.created_at)}</Text>
              </View>
            )}
            ListEmptyComponent={
              <Text style={{ textAlign: 'center', marginTop: 20 }}>
                No announcements
              </Text>
            }
          />

          <Modal
            visible={modalVisible}
            transparent
            animationType="slide"
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Notifications</Text>

                <FlatList
                  data={notifications}
                  keyExtractor={(item) => item.id.toString()}
                  renderItem={({ item }) => (
                    <View style={styles.notificationItem}>
                      <Text style={styles.notificationTitle}>
                        {item.message}
                      </Text>
                      <Text style={{ fontSize: 12, color: '#555' }}>
                        {formatDate(item.created_at)}
                      </Text>
                    </View>
                  )}
                  ListEmptyComponent={
                    <Text style={{ textAlign: 'center', marginTop: 20 }}>
                      No notifications
                    </Text>
                  }
                />

                <Pressable
                  style={styles.closeButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={{ color: '#fff', fontWeight: 'bold' }}>
                    Close
                  </Text>
                </Pressable>
              </View>
            </View>
          </Modal>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    marginTop: 60,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  heading: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000',
  },
  bell: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    right: -6,
    top: -6,
    backgroundColor: 'red',
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 1,
    minWidth: 18,
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 15,
  },
  filterText: {
    fontSize: 16,
    color: 'gray',
  },
  activeFilter: {
    backgroundColor: '#000100',
    color: '#fff',
    fontWeight: 'bold',
    padding: 10,
    borderRadius: 15,
  },
  card: {
    backgroundColor: '#fff',
    width: '90%',
    alignSelf: 'center',
    elevation: 4,
    borderRadius: 8,
    marginVertical: 10,
    padding: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 15,
    maxHeight: '80%',
    padding: 15,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  notificationItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    borderRadius: 8,
    marginVertical: 5,
  },
  notificationTitle: {
    fontWeight: 'bold',
    marginBottom: 3,
  },
  closeButton: {
    backgroundColor: '#000',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    marginTop: 10,
  },
});