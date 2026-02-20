import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
  Pressable,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { Formik } from 'formik';
import { Dropdown } from 'react-native-element-dropdown';
import Userform from '../components/Userform';
import UserButton from '../components/UserButton';
import api from '../api/api';
import Header from '../components/Header';

export default function UpdateProfile() {
  const navigation = useNavigation<any>();

  const [userData, setUserData] = useState<any>(null);
  const [dept, setDept] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

 
  useEffect(() => {
    api
      .get('hr/all/department/')
      .then(res => setDept(res.data))
      .catch(() => Alert.alert('Error fetching departments'));
  }, []);

 
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get('user/my/profile/');
        setUserData(res.data);
      } catch (error) {
        Alert.alert('Error', 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  if (loading || !userData) {
    return (
      <View style={styles.loading}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const initialValues = {
    first_name: userData.first_name ?? '',
    last_name: userData.last_name ?? '',
    email: userData.email ?? '',
    department: userData.employee?.department ?? '',
    designation: userData.employee?.designation ?? '',
    phone: userData.employee?.phone ?? '',
  };

  const validateForm = (values: typeof initialValues) => {
    const errors: any = {};
    if (!values.first_name) errors.first_name = 'First name required';
    if (!values.last_name) errors.last_name = 'Last name required';
    if (!values.email) errors.email = 'Email required';
    if (!values.department) errors.department = 'Department required';
    if (!values.designation) errors.designation = 'Designation required';
    if (!values.phone) errors.phone = 'Phone required';
    return errors;
  };

  const submitForm = async (values: typeof initialValues) => {
    try {
      await api.patch('user/my/profile/', {
        first_name: values.first_name,
        last_name: values.last_name,
        email: values.email,
        department: values.department,
        designation: values.designation,
        phone: values.phone,
      });
      Alert.alert('Success', 'Profile updated successfully');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#f5f5f5' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={{ flex: 1 }}>

          <Header heading='Update Profile'/>
        

          <ScrollView
            contentContainerStyle={styles.formContainer}
            keyboardShouldPersistTaps="handled"
          >
            <Formik
              initialValues={initialValues}
              enableReinitialize={true}
              validate={validateForm}
              onSubmit={submitForm}
            >
              {({
                handleChange,
                handleSubmit,
                values,
                setFieldValue,
                errors,
                touched,
              }) => (
                <View>
                  <Userform
                    placeholder="Enter first name"
                    value={values.first_name}
                    onChangeText={handleChange('first_name')}
                    error={errors.first_name}
                    touched={touched.first_name}
                  />

                  <Userform
                    placeholder="Enter last name"
                    value={values.last_name}
                    onChangeText={handleChange('last_name')}
                    error={errors.last_name}
                    touched={touched.last_name}
                  />

                  <Userform
                    placeholder="Enter email"
                    value={values.email}
                    onChangeText={handleChange('email')}
                    error={errors.email}
                    touched={touched.email}
                  />

                  <Dropdown
                    data={dept}
                    labelField="name"
                    valueField="id"
                    placeholder="Select department"
                    value={values.department}
                    onChange={item => setFieldValue('department', item.id)}
                    style={[
                      styles.input,
                      touched.department && errors.department
                        ? styles.inputError
                        : null,
                    ]}
                    placeholderStyle={{ color: '#b4afaf' }}
                  />

                  <Userform
                    placeholder="Enter designation"
                    value={values.designation}
                    onChangeText={handleChange('designation')}
                    error={errors.designation}
                    touched={touched.designation}
                  />

                  <Userform
                    placeholder="Enter contact number with +91"
                    value={values.phone}
                    onChangeText={handleChange('phone')}
                    error={errors.phone}
                    touched={touched.phone}
                  />

                  <UserButton label="Update" onPress={handleSubmit} />
                </View>
              )}
            </Formik>
          </ScrollView>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  
  formContainer: {
    paddingTop: 30,
    paddingBottom: 40,
  },
  input: {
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
    marginHorizontal:10
  },
  inputError: {
    borderColor: 'red',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
