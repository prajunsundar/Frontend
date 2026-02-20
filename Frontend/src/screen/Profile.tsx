import { useFocusEffect, useNavigation } from '@react-navigation/native';
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  FlatList,
  ImageBackground,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useCallback, useEffect, useState } from 'react';
import api, { BASE_URL } from '../api/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibrary } from 'react-native-image-picker';

export default function Profile() {
  interface User {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    user_type:string;
    employee:{
        id: number,
        department: number,
        department_name:string,
        designation: string,
        phone: string,
        picture: string
    }
  }

  const navigation = useNavigation<any>();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [picture,setPicture]=useState<string|null>(null);



const pickImage = async () => {
  const result = await launchImageLibrary({
    mediaType: 'photo',
    quality: 0.7,
  });

  if (!result.didCancel && result.assets && result.assets.length > 0) {
    const selectedImage = result.assets[0];

    setPicture(selectedImage.uri || null);

    const formData = new FormData();

    formData.append('picture', {
      uri: selectedImage.uri,
      type: selectedImage.type || 'image/jpeg',
      name: selectedImage.fileName || 'profile.jpg',
    });

    try {
      await api.patch('user/my/profile/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      Alert.alert('Success', 'Profile picture updated');
    } catch (error) {
      Alert.alert('Error', 'Failed to update image');
    }
  }
};




  const imageSource =
  picture
    ? { uri: picture }
    : user?.employee?.picture
    ? { uri: `${BASE_URL}${user.employee.picture}` }
    : require("../assets/default-avatar.jpg");




    useFocusEffect(
  useCallback(() => {
   const fetchProfile = async () => {
      try {
        const res = await api.get('user/my/profile/');
        setUser(res.data);
      } catch (error) {
        Alert.alert('Error', 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [])
);



const handleLogout = async () => {
  try {
  
    const [accessToken, refreshToken] = await Promise.all([
      AsyncStorage.getItem('access_token'),
      AsyncStorage.getItem('refresh_token')
    ]);

    if (refreshToken) {
      
      await api.post('hr/logout/', 
        { refresh: refreshToken }, 
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
    }
  }finally {
   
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
    { 
      text: 'Logout', 
      style: 'destructive', 
      onPress: () => handleLogout() 
    },
  ]);
};


   

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#000000" />
      </View>
    );
  }



  
return (
  <View style={{ flex: 1, backgroundColor: "#f4f4f4" }}>

   
    <View style={styles.header} />

    
    <View style={styles.profileContainer}>
      <View style={styles.avatarWrapper}>
        <Image
          source={imageSource}
          style={styles.avatar}
        />

        <Pressable
          style={styles.editIcon}
          onPress={pickImage}
        >
          <MaterialIcons name="edit" size={18} color="#fff" />
        </Pressable>
      </View>

      <Text style={styles.name}>
        {user?.first_name} {user?.last_name}
      </Text>

      <Text style={styles.email}>
        {user?.email}
      </Text>
    </View>

    
    <View style={styles.card}>

      <View style={styles.row}>
        <Text style={styles.label}>Department</Text>
        <Text style={styles.value}>
          {user?.employee.department_name}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Designation</Text>
        <Text style={styles.value}>
          {user?.employee.designation}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Phone</Text>
        <Text style={styles.value}>
          {user?.employee.phone}
        </Text>
      </View>

      <Pressable
        style={styles.editButton}
        onPress={() => {
          if (user?.id) {
            navigation.navigate('UpdateProfile', {
              userId: user.id,
            });
          }
        }}
      >
        <Text style={styles.editText}>Edit Profile</Text>
      </Pressable>

    </View>


    <Pressable style={styles.logoutButton} onPress={userLogout}>
      <MaterialIcons name="logout" size={20} color="#fff" />
      <Text style={styles.logoutText}>Logout</Text>
    </Pressable>

  </View>
);

}

const styles = StyleSheet.create({

  header: {
    height: 180,
    backgroundColor: "#000",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },

  profileContainer: {
    alignItems: "center",
    marginTop: -60,
  },

  avatarWrapper: {
    position: "relative",
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: "#fff",
  },

  editIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#000",
    padding: 6,
    borderRadius: 20,
  },

  name: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 10,
  },

  email: {
    fontSize: 15,
    color: "#666",
    marginTop: 3,
  },

  card: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginTop: 30,
    borderRadius: 15,
    padding: 20,
    elevation: 4,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  label: {
    fontSize: 16,
    color: "#555",
  },

  value: {
    fontSize: 16,
    fontWeight: "600",
  },

  editButton: {
    backgroundColor: "#000",
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 10,
  },

  editText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },

  logoutButton: {
    flexDirection: "row",
    backgroundColor: "#d11a2a",
    marginHorizontal: 40,
    marginTop: 40,
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },

  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

});
