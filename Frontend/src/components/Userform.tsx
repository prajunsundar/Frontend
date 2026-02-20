import { View, TextInput, Text, StyleSheet } from "react-native";

export default function Userform({
  value,
  placeholder,
  onChangeText,
  secureTextEntry,
  onBlur,
  error,
  touched,
}: any) {
  return (
    <View style={styles.container}>
      <TextInput
        style={[
          styles.input,
          touched && error ? styles.inputError : null,
        ]}
        onBlur={onBlur}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        placeholderTextColor="#b4afaf"
      />
      {touched && error && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginVertical: 10,
    alignItems:"center"
  },
  input: {
    width: "95%",
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#000",
    borderRadius: 50,
    paddingVertical: 18,
    paddingHorizontal: 25,
    fontSize: 16,
    color: "#000",
    fontWeight: "500",
    elevation: 2,
  },
  inputError: {
    borderColor: "red",
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 5,
    marginLeft: 10,
  },
});
