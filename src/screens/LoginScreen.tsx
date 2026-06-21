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

type Props = NativeStackScreenProps<any, 'Login'>;

const LoginScreen = ({navigation}: Props) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({email: '', password: ''});

  const validate = () => {
    const newErrors = {email: '', password: ''};
    let isValid = true;

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!emailRegex.test(email)) {
      newErrors.email = 'Please enter a valid email';
      isValid = false;
    }

    // Password validation
    if (!password) {
      newErrors.password = 'Password is required';
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleLogin = async () => {
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      const response = await authService.login({email, password});

      if (response.success) {
        // Check if user is a customer
        if (response.data?.user.role !== 'CUSTOMER') {
          Alert.alert(
            'Access Denied',
            'This app is only for customers. Please use the web portal to access staff features.',
            [
              {text: 'OK', style: 'cancel'},
            ]
          );
          await authService.logout();
          return;
        }
        
        // Login successful - AppNavigator will automatically redirect to Home
        // No manual navigation needed
      } else {
        Alert.alert(
          'Login Failed', 
          'The email or password you entered is incorrect. Please try again.',
          [
            {text: 'OK', style: 'cancel'},
          ]
        );
      }
    } catch (error: any) {
      // Log error for debugging (only in development)
      if (__DEV__) {
        console.error('Login error:', error);
      }
      
      // Determine user-friendly error message
      let errorTitle = 'Login Failed';
      let errorMessage = '';
      let buttons: any[] = [{text: 'OK', style: 'cancel'}];
      
      if (error.response?.status === 401) {
        errorTitle = 'Invalid Credentials';
        errorMessage = 'The email or password you entered is incorrect.\n\nPlease double-check your credentials and try again.';
        buttons = [
          {text: 'Try Again', style: 'cancel'},
          {
            text: 'Sign Up',
            onPress: () => navigation.navigate('Register'),
          },
        ];
      } else if (error.response?.status === 404) {
        errorTitle = 'Account Not Found';
        errorMessage = 'No account found with this email address.\n\nWould you like to create a new account?';
        buttons = [
          {text: 'Try Again', style: 'cancel'},
          {
            text: 'Create Account',
            onPress: () => navigation.navigate('Register'),
          },
        ];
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
        // Use backend error message if available and user-friendly
        errorMessage = error.response.data.message;
      } else {
        errorTitle = 'Login Failed';
        errorMessage = 'An unexpected error occurred. Please try again.';
      }
      
      Alert.alert(errorTitle, errorMessage, buttons);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          {/* Logo/Brand */}
          <View style={styles.brandContainer}>
            <Image
              source={require('../assets/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          {/* Login Card */}
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.title}>Welcome Back!</Text>
              <Text style={styles.subtitle}>Sign in to continue</Text>

              {/* Email Input */}
              <TextInput
                label="Email"
                value={email}
                onChangeText={text => {
                  setEmail(text);
                  setErrors({...errors, email: ''});
                }}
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

              {/* Password Input */}
              <TextInput
                label="Password"
                value={password}
                onChangeText={text => {
                  setPassword(text);
                  setErrors({...errors, password: ''});
                }}
                mode="outlined"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="password"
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
                {errors.password}
              </HelperText>

              {/* Login Button */}
              <Button
                mode="contained"
                onPress={handleLogin}
                loading={loading}
                disabled={loading}
                style={styles.loginButton}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>

              {/* Forgot Password */}
              <Button
                mode="text"
                onPress={() => Alert.alert('Coming Soon', 'Password reset feature coming soon!')}
                disabled={loading}
                style={styles.forgotButton}>
                Forgot Password?
              </Button>

              {/* Register Link */}
              <View style={styles.registerContainer}>
                <Text style={styles.registerText}>Don't have an account? </Text>
                <Button
                  mode="text"
                  onPress={() => navigation.navigate('Register')}
                  disabled={loading}
                  compact>
                  Sign Up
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
    justifyContent: 'center',
    padding: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logo: {
    width: 200,
    height: 120,
  },
  brandTitle: {
    fontSize: 42,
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
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    marginBottom: 4,
  },
  loginButton: {
    marginTop: 16,
    paddingVertical: 8,
  },
  forgotButton: {
    marginTop: 8,
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  registerText: {
    fontSize: 14,
    color: '#666',
  },
});

export default LoginScreen;
