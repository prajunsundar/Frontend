import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  Image,
  Modal,
  Dimensions,
} from "react-native";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import api, { BASE_URL } from "../api/api";

export default function AdminLeave({ leave, refresh }: any) {
  const [modalVisible, setModalVisible] = useState(false);
  const [imageUri, setImageUri] = useState("");

  const { width, height } = Dimensions.get("window");

  const openImage = (uri: string) => {
    if (!uri) return;
    setImageUri(`${BASE_URL}${uri}`);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setImageUri("");
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await api.patch(`hr/change/leave/${id}/`, {
        leave_status: status,
      });

      Alert.alert("Success", `Leave ${status}`);
      refresh && refresh(); 
    } catch (error) {
      Alert.alert("Error", "Failed to update status");
    }
  };

  return (
    <>
      <FlatList
        data={leave}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 15 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            
            <View style={styles.rowBetween}>
              <Text style={styles.leaveType}>{item.leave_type}</Text>
              <Text
                style={[
                  styles.status,
                  item.leave_status === "Approved" && { color: "green" },
                  item.leave_status === "Rejected" && { color: "red" },
                ]}
              >
                {item.leave_status}
              </Text>
            </View>

            <Text style={styles.reason}>{item.reason}</Text>

            <View style={styles.dateRow}>
              <Text style={styles.dateText}>Start: {item.start_date}</Text>
              <Text style={styles.dateText}>End: {item.end_date}</Text>
            </View>

          
            {item.certificate && (
              <Pressable
                style={styles.eyeButton}
                onPress={() => openImage(item.certificate)}
              >
                <MaterialIcons name="visibility" size={18} color="#fff" />
                <Text style={styles.eyeText}>View</Text>
              </Pressable>
            )}

         
            {item.leave_status === "Pending" && (
              <View style={styles.buttonRow}>
                <Pressable
                  style={[styles.actionButton, { backgroundColor: "green" }]}
                  onPress={() => updateStatus(item.id, "Approved")}
                >
                  <Text style={styles.actionText}>Approve</Text>
                </Pressable>

                <Pressable
                  style={[styles.actionButton, { backgroundColor: "red" }]}
                  onPress={() => updateStatus(item.id, "Rejected")}
                >
                  <Text style={styles.actionText}>Reject</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 40, fontSize: 18 }}>
            No leave requests found
          </Text>
        }
      />

   
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { width: width - 40, height: height - 100 }]}>
            <Image
              source={{ uri: imageUri }}
              style={styles.fileViewer}
              resizeMode="contain"
            />
            <Pressable style={styles.closeButton} onPress={closeModal}>
              <Text style={{ color: "#fff", fontWeight: "bold" }}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 3,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  leaveType: {
    fontSize: 18,
    fontWeight: "bold",
  },
  status: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  reason: {
    marginVertical: 8,
    fontSize: 15,
    color: "#333",
  },
  dateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  dateText: {
    fontSize: 13,
    color: "#555",
  },
  eyeButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#000",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  eyeText: {
    color: "#fff",
    marginLeft: 6,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
  },
  actionButton: {
    flex: 1,
    padding: 10,
    borderRadius: 20,
    alignItems: "center",
    marginHorizontal: 5,
  },
  actionText: {
    color: "#fff",
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 10,
    alignItems: "center",
  },
  fileViewer: {
    width: "100%",
    flex: 1,
    borderRadius: 12,
  },
  closeButton: {
    backgroundColor: "#000",
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
    marginTop: 10,
    width: "50%",
  },
});