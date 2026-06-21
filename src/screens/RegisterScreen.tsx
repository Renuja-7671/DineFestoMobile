import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import {
  TextInput,
  Button,
  Text,
  Card,
  HelperText,
} from 'react-native-paper';
import {authService} from '../services/authService';
import {PRIMARY_COLOR} from '../theme';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';

type Props = NativeStackScreenProps<any, 'Register'>;

const RegisterScreen = ({navigation}: Props) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  });

  const validate = () => {
    const newErrors = {
      fullName: '',
      email: '',
      phoneNumber: '',
      password: '',
      confirmPassword: '',
    };
    let isValid = true;

    // Full name validation
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
      isValid = false;
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Name must be at least 2 characters';
      isValid = false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
      isValid = false;
    }

    // Phone validation (optional)
    if (formData.phoneNumber) {
      const phoneRegex = /^[\d\s\-+()]+$/;
      if (!phoneRegex.test(formData.phoneNumber)) {
        newErrors.phoneNumber = 'Please enter a valid phone number';
        isValid = false;
      }
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
      isValid = false;
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
      isValid = false;
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
      isValid = false;
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleRegister = async () => {
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const {confirmPassword, ...rest} = formData;
      
      // Prepare registration data with required fields
      const registerData: any = {
        fullName: rest.fullName,
        email: rest.email,
        password: rest.password,
        role: 'CUSTOMER', // Explicitly set role for customer app
      };
      
      // Only include phoneNumber if it's not empty
      if (rest.phoneNumber && rest.phoneNumber.trim()) {
        registerData.phoneNumber = rest.phoneNumber.trim();
      }
      
      // Log only in development mode
      if (__DEV__) {
        console.log('Registration data:', registerData);
      }
      
      const response = await authService.register(registerData);

      if (response.success) {
        // Show success message
        // The AppNavigator will automatically detect the token and redirect to Home
        Alert.alert(
          'Welcome to DineFesto! 🎉',
          'Your account has been created successfully. You\'re now logged in!',
          [
            {
              text: 'Get Started',
              style: 'default',
            },
          ]
        );
        // The navigation will happen automatically
      } else {
        Alert.alert(
          'Registration Failed',
          response.message || 'Unable to create your account. Please try again.',
          [
            {text: 'OK', style: 'cancel'},
          ]
        );
      }
    } catch (error: any) {
      // Log error for debugging (only in development)
      if (__DEV__) {
        console.error('Registration error:', error);
      }
      
      // Determine user-friendly error message
      let errorTitle = 'Registration Failed';
      let errorMessage = '';
      
      if (error.response?.status === 400) {
        // Bad request - usually validation error
        if (error.response?.data?.message?.includes('already')) {
          errorTitle = 'Email Already Registered';
          errorMessage = 'An account with this email already exists.\n\nPlease login instead or use a different email.';
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else {
          errorMessage = 'Please check your information and try again.';
        }
      } else if (error.response?.status === 409) {
        errorTitle = 'Email Already in Use';
        errorMessage = 'This email is already registered. Would you like to login instead?';
      } else if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        errorTitle = 'Connection Timeout';
        errorMessage = 'The request took too long. Please check your internet connection and try again.';
      } else if (error.message === 'Network Error' || !error.response) {
        errorTitle = 'Connection Error';
        errorMessage = 'Unable to connect to the server. Please check your internet connection and try again.';
      } else if (error.response?.status === 500) {
        errorTitle = 'Server Error';
        errorMessage = 'Something went wrong on our end. Please try again in a few moments.';
      } else if (error.response?.data?.message) {
        // Use backend error message if available
        errorMessage = error.response.data.message;
      } else {
        errorMessage = 'An unexpected error occurred. Please try again.';
      }
      
      Alert.alert(
        errorTitle,
        errorMessage,
        [
          {text: 'OK', style: 'cancel'},
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData({...formData, [field]: value});
    setErrors({...errors, [field]: ''});
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          {/* Brand */}
          <View style={styles.brandContainer}>
            <Image
              source={require('../assets/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.brandSubtitle}>
              Create your account to get started
            </Text>
          </View>

          {/* Register Card */}
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.title}>Sign Up</Text>

              {/* Full Name Input */}
              <TextInput
                label="Full Name"
                value={formData.fullName}
                onChangeText={text => updateField('fullName', text)}
                mode="outlined"
                autoCapitalize="words"
                autoComplete="name"
                error={!!errors.fullName}
                disabled={loading}
                left={<TextInput.Icon icon="account" />}
                style={styles.input}
              />
              <HelperText type="error" visible={!!errors.fullName}>
                {errors.fullName}
              </HelperText>

              {/* Email Input */}
              <TextInput
                label="Email"
                value={formData.email}
                onChangeText={text => updateField('email', text)}
                mode="outlined"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                error={!!errors.email}
                disabled={loading}
                left={<TextInput.Icon icon="email" />}
                style={styles.input}
              />
              <HelperText type="error" visible={!!errors.email}>
                {errors.email}
              </HelperText>

              {/* Phone Number Input */}
              <TextInput
                label="Phone Number (Optional)"
                value={formData.phoneNumber}
                onChangeText={text => updateField('phoneNumber', text)}
                mode="outlined"
                keyboardType="phone-pad"
                autoComplete="tel"
                error={!!errors.phoneNumber}
                disabled={loading}
                left={<TextInput.Icon icon="phone" />}
                style={styles.input}
              />
              <HelperText type="error" visible={!!errors.phoneNumber}>
                {errors.phoneNumber}
              </HelperText>

              {/* Password Input */}
              <TextInput
                label="Password"
                value={formData.password}
                onChangeText={text => updateField('password', text)}
                mode="outlined"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="password-new"
                error={!!errors.password}
                disabled={loading}
                left={<TextInput.Icon icon="lock" />}
                right={
                  <TextInput.Icon
                    icon={showPassword ? 'eye-off' : 'eye'}
                    onPress={() => setShowPassword(!showPassword)}
                  />
                }
                style={styles.input}
              />
              <HelperText type="error" visible={!!errors.password}>
                {errors.password || 'At least 6 characters'}
              </HelperText>

              {/* Confirm Password Input */}
              <TextInput
                label="Confirm Password"
                value={formData.confirmPassword}
                onChangeText={text => updateField('confirmPassword', text)}
                mode="outlined"
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                error={!!errors.confirmPassword}
                disabled={loading}
                left={<TextInput.Icon icon="lock-check" />}
                right={
                  <TextInput.Icon
                    icon={showConfirmPassword ? 'eye-off' : 'eye'}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  />
                }
                style={styles.input}
              />
              <HelperText type="error" visible={!!errors.confirmPassword}>
                {errors.confirmPassword}
              </HelperText>

              {/* Register Button */}
              <Button
                mode="contained"
                onPress={handleRegister}
                loading={loading}
                disabled={loading}
                style={styles.registerButton}>
                {loading ? 'Creating Account...' : 'Sign Up'}
              </Button>

              {/* Login Link */}
              <View style={styles.loginContainer}>
                <Text style={styles.loginText}>Already have an account? </Text>
                <Button
                  mode="text"
                  onPress={() => navigation.navigate('Login')}
                  disabled={loading}
                  compact>
                  Sign In
                </Button>
              </View>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 20,
  },
  logo: {
    width: 200,
    height: 120,
    marginBottom: 8,
  },
  brandTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: PRIMARY_COLOR,
    marginBottom: 5,
  },
  brandSubtitle: {
    fontSize: 16,
    color: '#666',
  },
  card: {
    elevation: 4,
    borderRadius: 12,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    marginBottom: 4,
  },
  registerButton: {
    marginTop: 16,
    paddingVertical: 8,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  loginText: {
    fontSize: 14,
    color: '#666',
  },
});

export default RegisterScreen;
