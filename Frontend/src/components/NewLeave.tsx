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
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import UserButton from './UserButton';
import { Dropdown } from 'react-native-element-dropdown';
import Userform from './Userform';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { pick } from '@react-native-documents/picker';
import api from '../api/api';
import React, { useCallback, useState } from 'react';
import Header from './Header';

export default function NewLeave() {
  const navigation = useNavigation<any>();

  const [showStart, setShowStart] = useState(false);
  const [showEnd, setShowEnd] = useState(false);
  const [leaveType, setLeaveType] = useState<any[]>([]);

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const initialValues = {
    leave_type: '',
    reason: '',
    start_date: null as Date | null,
    end_date: null as Date | null,
    certificate: null as any,
  };

  const validateForm = (values: typeof initialValues) => {
  const errors: any = {};

  if (!values.leave_type) errors.leave_type = 'Leave type required';
  if (!values.reason) errors.reason = 'Reason required';
  if (!values.start_date) errors.start_date = 'Select start date';
  if (!values.end_date) errors.end_date = 'Select end date';

  if (values.start_date && values.end_date) {
    if (values.end_date < values.start_date) {
      errors.end_date = 'End date must be after or equal to start date';
    }
  }

  if (values.leave_type === 'Sick' && !values.certificate) {
    errors.certificate = 'Certificate required for sick leave';
  }

  return errors;
};

  useFocusEffect(
    useCallback(() => {
      const fetchChoice = async () => {
        try {
          const res = await api.get('user/leave/choice/');
          setLeaveType(res.data);
        } catch (error) {
            Alert.alert('Smothing went wrong');
        }
      };
      fetchChoice();
    }, []),
  );

  const submitForm = async (values: typeof initialValues) => {
    if (!values.start_date || !values.end_date) return;

    const formData = new FormData();

    formData.append('leave_type', values.leave_type);
    formData.append('reason', values.reason);
    formData.append('start_date', formatDate(values.start_date));
    formData.append('end_date', formatDate(values.end_date));

    if (values.leave_type === 'Sick' && values.certificate) {
      formData.append('certificate', {
        uri: values.certificate.uri,
        name: values.certificate.name,
        type: values.certificate.type || 'application/octet-stream',
      } as any);
    }

    try {
      await api.post('user/my/leave/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      Alert.alert('Success', 'Leave submitted successfully');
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

            <Header heading='New Leave'/>
  
  

  <ScrollView
    contentContainerStyle={{ padding: 20 }}
    showsVerticalScrollIndicator={false}
     keyboardShouldPersistTaps="handled"
  >
    <View style={styles.card}>

    
      <Dropdown
        data={leaveType}
        labelField="label"
        valueField="value"
        placeholder="Select Leave Type"
        value={values.leave_type}
        onChange={(item) => {
          setFieldValue('leave_type', item.value);
          setFieldTouched('leave_type', true);
        }}
        style={[
          styles.input,
          touched.leave_type && errors.leave_type && styles.errorBorder,
          { zIndex: 1000 } 
        ]}
        containerStyle={{ zIndex: 1000 }} 
        placeholderStyle={{ color: '#999' }}
      />

      
      <Userform
        placeholder="Enter Reason"
        value={values.reason}
        onChangeText={handleChange('reason')}
        error={errors.reason}
        touched={touched.reason}
      />

      
      <View style={styles.dateContainer}>

       
        <Pressable
          style={styles.dateBox}
          onPress={() => setShowStart(true)}
        >
          <Text style={styles.dateText}>
            {values.start_date
              ? formatDate(values.start_date)
              : 'Start Date'}
          </Text>
        </Pressable>

       
        <Pressable
          style={styles.dateBox}
          onPress={() => setShowEnd(true)}
        >
          <Text style={styles.dateText}>
            {values.end_date
              ? formatDate(values.end_date)
              : 'End Date'}
          </Text>
        </Pressable>
      </View>

     
      {showStart && (
        <DateTimePicker
          value={values.start_date ?? new Date()}
          mode="date"
          minimumDate={new Date()}
          onChange={(event, date) => {
            setShowStart(false);
            if (date) setFieldValue('start_date', date);
          }}
        />
      )}

      {showEnd && (
        <DateTimePicker
          value={values.end_date ?? new Date()}
          mode="date"
          minimumDate={values.start_date ?? new Date()}
          onChange={(event, date) => {
            setShowEnd(false);
            if (date) setFieldValue('end_date', date);
          }}
        />
      )}

      
      {values.leave_type === 'Sick' && (
        <View style={{ marginTop: 15 }}>

          <Pressable
            style={styles.uploadButton}
            onPress={async () => {
              try {
                const result = await pick({
                  allowMultiSelection: false,
                  type: ['image/*', 'application/pdf'],
                });

                const file = Array.isArray(result)
                  ? result[0]
                  : result;

                setFieldValue('certificate', file);
              } catch (err) {}
            }}
          >
            <MaterialIcons name="upload-file" size={20} color="#fff" />
            <Text style={styles.uploadText}>
              {values.certificate
                ? 'Change Certificate'
                : 'Upload Certificate'}
            </Text>
          </Pressable>

          {values.certificate && (
            <Text style={styles.fileName}>
              {values.certificate.name}
            </Text>
          )}

          {touched.certificate && errors.certificate && (
            <Text style={styles.errorText}>
              {errors.certificate}
            </Text>
          )}
        </View>
      )}

      <View style={{ marginTop: 25 }}>
        <UserButton label="Submit Leave" onPress={handleSubmit} />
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
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    elevation: 4,
  },

  input: {
    backgroundColor: "#ffffff",
    borderWidth: 1.5,
    borderColor: "#000000",
    borderRadius: 50,
    padding: 15,
    marginBottom: 15,
  },

  errorBorder: {
    borderColor: "red",
  },

  dateContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  dateBox: {
    flex: 1,
    backgroundColor: "#f9f9f9",
    borderWidth: 1.5,
    borderColor: "#000000",
    borderRadius: 50,
    padding: 15,
    marginHorizontal: 5,
  },

  dateText: {
    color: "#333",
  },

  uploadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000",
    padding: 12,
    borderRadius: 50,
    marginHorizontal:13
  },

  uploadText: {
    color: "#fff",
    marginLeft: 8,
    fontWeight: "500",
  },

  fileName: {
    marginTop: 8,
    textAlign: "center",
    color: "#555",
  },

  errorText: {
    color: "red",
    marginTop: 5,
    textAlign: "center",
  },
});
