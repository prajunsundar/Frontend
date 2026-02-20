import { Formik } from 'formik';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { useCallback, useState } from 'react';
import { Dropdown } from 'react-native-element-dropdown';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import UserButton from './UserButton';
import Userform from './Userform';
import Header from './Header';
import api from '../api/api';

export default function NewAnnouncement() {
  const navigation = useNavigation<any>();

  const [departments, setDepartments] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  const audienceOptions = [
    { label: 'All Employees', value: 'ALL' },
    { label: 'Department', value: 'DEPARTMENT' },
    { label: 'Individual Employee', value: 'INDIVIDUAL' },
  ];

  const initialValues = {
    title: '',
    description: '',
    audience_type: '',
    departments: null,
    employees: null,
  };

  const validateForm = (values: typeof initialValues) => {
    const errors: any = {};

    if (!values.title) errors.title = 'Title required';
    if (!values.description) errors.description = 'Description required';
    if (!values.audience_type) errors.audience_type = 'Select audience type';

    if (values.audience_type === 'DEPARTMENT' && !values.departments) {
      errors.departments = 'Select department';
    }

    if (values.audience_type === 'INDIVIDUAL' && !values.employees) {
      errors.employees = 'Select employee';
    }

    return errors;
  };

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        try {
          const depRes = await api.get('hr/all/department/');
          const empRes = await api.get('hr/all/employee/');

          setDepartments(depRes.data);
          setEmployees(empRes.data);
        } catch (error) {
          Alert.alert('Error', 'Failed to load data');
        }
      };

      fetchData();
    }, []),
  );

  const submitForm = async (values: typeof initialValues) => {
    try {
      await api.post('hr/all/announcement/', {
        title: values.title,
        description: values.description,
        audience_type: values.audience_type,
        departments:
          values.audience_type === 'DEPARTMENT'
            ? [values.departments]
            : [],
        employees:
          values.audience_type === 'INDIVIDUAL'
            ? [values.employees]
            : [],
        is_for_all: values.audience_type === 'ALL',
      });

      Alert.alert('Success', 'Announcement created');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Something went wrong');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <Formik
          initialValues={initialValues}
          validate={validateForm}
          onSubmit={submitForm}
        >
          {({
            handleChange,
            handleSubmit,
            values,
            setFieldValue,
            setFieldTouched,
            errors,
            touched,
          }) => (
            <>
              <Header heading="New Announcement" />

              <ScrollView
                contentContainerStyle={{ padding: 20 }}
                keyboardShouldPersistTaps="handled"
              >
                <View style={styles.card}>
                
                  <Userform
                    placeholder="Enter Title"
                    value={values.title}
                    onChangeText={handleChange('title')}
                    error={errors.title}
                    touched={touched.title}
                  />

                 
                  <Userform
                    placeholder="Enter Description"
                    value={values.description}
                    onChangeText={handleChange('description')}
                    error={errors.description}
                    touched={touched.description}
                  />

                 
                  <Dropdown
                    data={audienceOptions}
                    labelField="label"
                    valueField="value"
                    placeholder="Select Audience Type"
                    value={values.audience_type}
                    onChange={(item) => {
                      setFieldValue('audience_type', item.value);
                      setFieldValue('departments', null);
                      setFieldValue('employees', null);
                      setFieldTouched('audience_type', true);
                    }}
                    style={[
                      styles.input,
                      touched.audience_type &&
                        errors.audience_type &&
                        styles.errorBorder,
                    ]}
                  />

                  
                  {values.audience_type === 'DEPARTMENT' && (
                    <>
                      <Dropdown
                        data={departments}
                        labelField="name"
                        valueField="id"
                        placeholder="Select Department"
                        value={values.departments}
                        onChange={(item) =>
                          setFieldValue('departments', item.id)
                        }
                        style={[
                          styles.input,
                          touched.departments &&
                            errors.departments &&
                            styles.errorBorder,
                        ]}
                      />

                     
                      {values.departments && (
                        <Pressable
                          onPress={() =>
                            setFieldValue('departments', null)
                          }
                        >
                          <Text style={styles.clearText}>
                            Cancel Selection
                          </Text>
                        </Pressable>
                      )}
                    </>
                  )}

                 
                  {values.audience_type === 'INDIVIDUAL' && (
                    <>
                      <Dropdown
                        data={employees}
                        labelField="full_name"
                        valueField="id"
                        placeholder="Select Employee"
                        value={values.employees}
                        onChange={(item) =>
                          setFieldValue('employees', item.id)
                        }
                        style={[
                          styles.input,
                          touched.employees &&
                            errors.employees &&
                            styles.errorBorder,
                        ]}
                      />

                    
                      {values.employees && (
                        <Pressable
                          onPress={() =>
                            setFieldValue('employees', null)
                          }
                        >
                          <Text style={styles.clearText}>
                            Cancel Selection
                          </Text>
                        </Pressable>
                      )}
                    </>
                  )}

                  <View style={{ marginTop: 25 }}>
                    <UserButton
                      label="Create Announcement"
                      onPress={handleSubmit}
                    />
                  </View>
                </View>
              </ScrollView>
            </>
          )}
        </Formik>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 15,
    elevation: 4,
  },

  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#000000',
    borderRadius: 50,
    padding: 15,
    marginBottom: 15,
  },

  errorBorder: {
    borderColor: 'red',
  },

  clearText: {
    textAlign: 'center',
    color: 'red',
    marginBottom: 10,
    fontWeight: '500',
  },
});