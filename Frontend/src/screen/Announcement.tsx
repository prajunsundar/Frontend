import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import api from "../api/api";

export default function Announcement() {
  const navigation = useNavigation<any>();
  const [announcement, setAnnouncement] = useState<any[]>([]);
  const [filter, setFilter] = useState<"ALL" | "DEPARTMENT">("ALL");

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  useFocusEffect(
    useCallback(() => {
      const fetchAnnouncements = async () => {
        try {
          const res = await api.get("hr/all/announcement/");
          setAnnouncement(res.data);
        } catch (error) {
          Alert.alert("Error", "Failed to load announcements");
        }
      };
      fetchAnnouncements();
    }, [])
  );

  const filteredAnnouncements = announcement.filter((item: any) => {
    if (filter === "ALL") return true;
    if (filter === "DEPARTMENT") return item.departments?.length > 0;
    return true;
  });

  return (
    <View style={styles.container}>
    
      <View style={styles.header}>
        <Text style={styles.heading}>Announcements</Text>

        <Pressable
          style={styles.addButton}
          onPress={() => navigation.navigate("NewAnnouncement")}
        >
          <MaterialIcons name="add" size={26} color="#fff" />
        </Pressable>
      </View>

      
      <View style={styles.filterWrapper}>
        <Pressable
          style={[
            styles.filterButton,
            filter === "ALL" && styles.activeButton,
          ]}
          onPress={() => setFilter("ALL")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "ALL" && styles.activeText,
            ]}
          >
            All
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.filterButton,
            filter === "DEPARTMENT" && styles.activeButton,
          ]}
          onPress={() => setFilter("DEPARTMENT")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "DEPARTMENT" && styles.activeText,
            ]}
          >
            Department
          </Text>
        </Pressable>
      </View>

    
      <FlatList
        data={filteredAnnouncements}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.title}</Text>

            <Text style={styles.description}>
              {item.description}
            </Text>

            <View style={styles.dateRow}>
              <MaterialIcons name="event" size={16} color="#777" />
              <Text style={styles.dateText}>
               {formatDate(item.created_at)}
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No announcements</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f6f8",
  },

 
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 25,
    backgroundColor: "#000",
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  heading: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },

  addButton: {
    backgroundColor: "#333",
    padding: 10,
    borderRadius: 30,
  },

 
  filterWrapper: {
    flexDirection: "row",
    backgroundColor: "#e0e0e0",
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 30,
    padding: 5,
  },

  filterButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 25,
  },

  activeButton: {
    backgroundColor: "#000",
  },

  filterText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#555",
  },

  activeText: {
    color: "#fff",
    fontWeight: "bold",
  },

 
  card: {
    backgroundColor: "#fff",
    width: "90%",
    alignSelf: "center",
    borderRadius: 12,
    marginTop: 15,
    padding: 18,
    elevation: 3,
  },

  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },

  description: {
    fontSize: 14,
    color: "#444",
    marginBottom: 12,
  },

  dateRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  dateText: {
    marginLeft: 5,
    fontSize: 13,
    color: "#777",
  },

  emptyText: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 16,
    color: "#888",
  },
});