import React from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Formik } from "formik";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import Userform from "./Userform";
import UserButton from "./UserButton";
import api from "../api/api";

export default function LoginForm() {
  const navigation = useNavigation<any>();

  const initialValues = {
    username: "",
    password: "",
  };

  const validateForm = (values: typeof initialValues) => {
    const errors: any = {};

    if (!values.username) errors.username = "Username required";
    if (!values.password) errors.password = "Password required";

    return errors;
  };

  const submitForm = async (
    values: typeof initialValues,
    { setSubmitting }: any
  ) => {
    try {
      const response = await api.post("hr/login/", {
        username: values.username,
        password: values.password,
      });

      const { access, refresh, user, message } = response.data;

      
      await AsyncStorage.setItem("access_token", access);
      await AsyncStorage.setItem("refresh_token", refresh);
      await AsyncStorage.setItem("user", JSON.stringify(user));

      Alert.alert("Success", message || "Login successful");

     
      if (user?.user_type === "Employee" && user?.superuser === false) {
  navigation.reset({
    index: 0,
    routes: [{ name: "EmployeeMain" }], 
  });
  } else {
  navigation.reset({
    index: 0,
    routes: [{ name: "AdminMain" }], 
  });
}
    } catch (error: any) {

      let message = "Something went wrong";
      Alert.alert("Error", message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validate={validateForm}
      onSubmit={submitForm}
    >
      {({
        handleChange,
        handleBlur,
        handleSubmit,
        errors,
        values,
        touched,
        isSubmitting,
      }: any) => (
        <>
          <View style={styles.login}>
            <Userform
              placeholder="Enter username"
              value={values.username}
              onBlur={handleBlur("username")}
              onChangeText={handleChange("username")}
              error={errors.username}
              touched={touched.username}
            />

            <Userform
              placeholder="Enter password"
              value={values.password}
              onBlur={handleBlur("password")}
              onChangeText={handleChange("password")}
              error={errors.password}
              touched={touched.password}
              secureTextEntry={true}
            />
          </View>

          <UserButton
            label={isSubmitting ? "Signing In..." : "Sign In"}
            onPress={handleSubmit as any}
          />
        </>
      )}
    </Formik>
  );
}

const styles = StyleSheet.create({
  login: {
    paddingTop: 20,
  },
});
