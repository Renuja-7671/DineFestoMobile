/**
 * DineFesto Customer App
 * React Native mobile application for restaurant customers
 *
 * @format
 */

import React, {useEffect, useState} from 'react';
import {StatusBar, useColorScheme, ActivityIndicator, View, StyleSheet, Platform} from 'react-native';
import {Provider as PaperProvider, Text} from 'react-native-paper';
import {StripeProvider} from '@stripe/stripe-react-native';
import AppNavigator from './src/navigation/AppNavigator';
import {CartProvider} from './src/contexts/CartContext';
import {paymentService} from './src/services/paymentService';
import {USE_VERCEL_BACKEND} from './src/config/api';
import {appTheme, PRIMARY_COLOR} from './src/theme';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [publishableKey, setPublishableKey] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch Stripe publishable key on app start
    const fetchPublishableKey = async () => {
      try {
        // console.log('🔑 Fetching Stripe publishable key from backend...');
        const key = await paymentService.getPublishableKey();
        // console.log('✅ Received publishable key:', key?.substring(0, 20) + '...');
        // console.log('📏 Key length:', key?.length);
        
        if (!key || key.length < 50) {
          throw new Error('Invalid key received from backend');
        }
        
        setPublishableKey(key);
        setError(null);
      } catch (err: any) {
        console.error('❌ Failed to fetch Stripe key:', err);
        console.error('Error details:', err?.response?.data || err?.message);
        setError(err?.message || 'Failed to load payment configuration');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPublishableKey();
  }, []);

  // Show loading screen while fetching key
  if (isLoading) {
    return (
      <PaperProvider theme={appTheme}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={PRIMARY_COLOR} />
          <Text style={styles.loadingText}>Loading payment system...</Text>
        </View>
      </PaperProvider>
    );
  }

  if (error || !publishableKey) {
    const hint = USE_VERCEL_BACKEND
      ? 'Could not reach the Vercel backend. Check your internet connection.'
      : Platform.OS === 'android'
        ? 'Android emulator: backend must run on your Mac at port 5001 (http://10.0.2.2:5001). Physical device: set ANDROID_DEV_HOST in src/config/api.ts.'
        : 'Check: Backend server running on localhost:5001';

    return (
      <PaperProvider theme={appTheme}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>⚠️ Payment Setup Error</Text>
          <Text style={styles.errorDetails}>{error || 'Could not load Stripe key'}</Text>
          <Text style={styles.hint}>{hint}</Text>
        </View>
      </PaperProvider>
    );
  }

  return (
    <PaperProvider theme={appTheme}>
      <StripeProvider
        publishableKey={publishableKey}
        merchantIdentifier="merchant.com.dinefesto"
        urlScheme="dinefesto">
        <CartProvider>
          <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
          <AppNavigator />
        </CartProvider>
      </StripeProvider>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 12,
  },
  errorDetails: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
  },
});

export default App;
