import { useNavigation } from "@react-navigation/native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

export default function Header({heading}:any){
    const navigation=useNavigation<any>();
    return(

        <View style={styles.header}>
            <Pressable onPress={() => navigation.goBack()}>
              <MaterialIcons name="arrow-back" size={26} color="#fff" />
            </Pressable>
            <Text style={styles.headerTitle}>{heading}</Text>
            <View style={{ width: 26 }} />
          </View>

    );
}

const styles=StyleSheet.create({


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

  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },

});