import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  Image,
  Dimensions,
} from "react-native";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { BASE_URL } from "../api/api";

export default function AllLeaves({ leave }: any) {
  const [modalVisible, setModalVisible] = useState(false);
  const [fileUri, setFileUri] = useState("");

  const openFile = (uri: string) => {
    if (!uri) return;

    const ext = uri.split(".").pop()?.toLowerCase();

    if (!["png", "jpg", "jpeg"].includes(ext || "")) {
      Alert.alert("Unsupported file", "Only image files are supported.");
      return;
    }

    setFileUri(`${BASE_URL}${uri}`);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setFileUri("");
  };

  const { width, height } = Dimensions.get("window");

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
                style={styles.certificateButton}
                onPress={() => openFile(item.certificate)}
              >
                <MaterialIcons name="visibility" size={18} color="#fff" />
                <Text style={styles.certificateText}>View Certificate</Text>
              </Pressable>
            )}
          </View>
        )}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 40, fontSize: 18 }}>
            No leaves found
          </Text>
        }
      />

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { width: width - 40, height: height - 100 },
            ]}
          >
            <Image
              source={{ uri: fileUri }}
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
  certificateButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#000",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  certificateText: {
    color: "#fff",
    marginLeft: 6,
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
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