import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  SafeAreaView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {useTheme, Card, Button, TextInput, Divider, Avatar} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {profileService} from '../services/profileService';
import {authService} from '../services/authService';
import {Profile, UpdateProfileRequest} from '../types/profile';

const ProfileScreen = () => {
  const {colors} = useTheme();
  const navigation = useNavigation();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Edit form state
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  
  // Password change state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await profileService.getProfile();
      setProfile(data);
      
      // Handle both old and new profile structure
      const customerProfile = data.profile || data.customer;
      
      // Set form values
      setFullName(customerProfile?.fullName || '');
      setPhoneNumber(customerProfile?.phoneNumber || '');
      setEmail(data.email);
    } catch (error: any) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', error.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfile();
    setRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      
      const customerProfile = profile?.profile || profile?.customer;
      const updateData: UpdateProfileRequest = {};
      
      if (fullName !== customerProfile?.fullName) {
        updateData.fullName = fullName;
      }
      
      if (phoneNumber !== customerProfile?.phoneNumber) {
        updateData.phoneNumber = phoneNumber;
      }
      
      if (email !== profile?.email) {
        updateData.email = email;
      }

      if (Object.keys(updateData).length === 0) {
        setIsEditing(false);
        return;
      }

      await profileService.updateProfile(updateData);
      await loadProfile();
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill all password fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    try {
      setLoading(true);
      await profileService.changePassword({
        currentPassword,
        newPassword,
      });
      
      setShowPasswordModal(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
      Alert.alert('Success', 'Password changed successfully');
    } catch (error: any) {
      console.error('Error changing password:', error);
      Alert.alert('Error', error.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await authService.logout();
              // Navigation will be handled by App.tsx checking auth state
            } catch {
              Alert.alert('Error', 'Failed to logout');
            }
          },
        },
      ]
    );
  };

  const getInitials = () => {
    const customerProfile = profile?.profile || profile?.customer;
    if (!customerProfile?.fullName) return 'U';
    const names = customerProfile.fullName.split(' ');
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return customerProfile.fullName[0].toUpperCase();
  };

  if (loading && !profile) {
    return (
      <SafeAreaView style={[styles.safeArea, {backgroundColor: colors.background}]}>
        <View style={styles.loadingContainer}>
          <Text style={{color: colors.onBackground}}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, {backgroundColor: colors.background}]}>
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {/* Header */}
        <View style={[styles.header, {backgroundColor: colors.primary}]}>
          <Avatar.Text
            size={80}
            label={getInitials()}
            style={styles.avatar}
          />
          <Text style={styles.headerTitle}>
            {(profile?.profile || profile?.customer)?.fullName || 'User'}
          </Text>
          <Text style={styles.headerSubtitle}>{profile?.email}</Text>
          
          {(profile?.profile || profile?.customer)?.loyaltyPoints !== undefined && (
            <View style={styles.loyaltyContainer}>
              <Icon name="star" size={20} color="#FFD700" />
              <Text style={styles.loyaltyText}>
                {(profile?.profile || profile?.customer)?.loyaltyPoints} Points
              </Text>
            </View>
          )}
        </View>

        {/* Profile Information Card */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.cardHeader}>
              <Text style={[styles.cardTitle, {color: colors.onSurface}]}>
                Profile Information
              </Text>
              {!isEditing && (
                <TouchableOpacity onPress={() => setIsEditing(true)}>
                  <Icon name="pencil" size={24} color={colors.primary} />
                </TouchableOpacity>
              )}
            </View>

            <Divider style={styles.divider} />

            {isEditing ? (
              <View>
                <TextInput
                  label="Full Name"
                  value={fullName}
                  onChangeText={setFullName}
                  mode="outlined"
                  style={styles.input}
                  disabled={loading}
                />
                
                <TextInput
                  label="Phone Number"
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  mode="outlined"
                  keyboardType="phone-pad"
                  style={styles.input}
                  disabled={loading}
                />
                
                <TextInput
                  label="Email"
                  value={email}
                  onChangeText={setEmail}
                  mode="outlined"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                  disabled={loading}
                />

                <View style={styles.buttonRow}>
                  <Button
                    mode="outlined"
                    onPress={() => {
                      setIsEditing(false);
                      // Reset form
                      const customerProfile = profile?.profile || profile?.customer;
                      setFullName(customerProfile?.fullName || '');
                      setPhoneNumber(customerProfile?.phoneNumber || '');
                      setEmail(profile?.email || '');
                    }}
                    style={styles.cancelButton}
                    disabled={loading}>
                    Cancel
                  </Button>
                  
                  <Button
                    mode="contained"
                    onPress={handleSaveProfile}
                    style={styles.saveButton}
                    loading={loading}
                    disabled={loading}>
                    Save
                  </Button>
                </View>
              </View>
            ) : (
              <View>
                <View style={styles.infoRow}>
                  <Icon name="account" size={24} color={colors.onSurfaceVariant} />
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoLabel, {color: colors.onSurfaceVariant}]}>
                      Full Name
                    </Text>
                    <Text style={[styles.infoValue, {color: colors.onSurface}]}>
                      {(profile?.profile || profile?.customer)?.fullName || 'Not set'}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Icon name="phone" size={24} color={colors.onSurfaceVariant} />
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoLabel, {color: colors.onSurfaceVariant}]}>
                      Phone Number
                    </Text>
                    <Text style={[styles.infoValue, {color: colors.onSurface}]}>
                      {(profile?.profile || profile?.customer)?.phoneNumber || 'Not set'}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Icon name="email" size={24} color={colors.onSurfaceVariant} />
                  <View style={styles.infoContent}>
                    <Text style={[styles.infoLabel, {color: colors.onSurfaceVariant}]}>
                      Email
                    </Text>
                    <Text style={[styles.infoValue, {color: colors.onSurface}]}>
                      {profile?.email}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Actions Card */}
        <Card style={styles.card}>
          <Card.Content>
            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => setShowPasswordModal(true)}>
              <Icon name="lock-reset" size={24} color={colors.onSurface} />
              <Text style={[styles.actionText, {color: colors.onSurface}]}>
                Change Password
              </Text>
              <Icon name="chevron-right" size={24} color={colors.onSurfaceVariant} />
            </TouchableOpacity>

            <Divider style={styles.divider} />

            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => navigation.navigate('Orders' as never)}>
              <Icon name="receipt" size={24} color={colors.onSurface} />
              <Text style={[styles.actionText, {color: colors.onSurface}]}>
                My Orders
              </Text>
              <Icon name="chevron-right" size={24} color={colors.onSurfaceVariant} />
            </TouchableOpacity>

            <Divider style={styles.divider} />

            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => navigation.navigate('Reservations' as never)}>
              <Icon name="calendar-clock" size={24} color={colors.onSurface} />
              <Text style={[styles.actionText, {color: colors.onSurface}]}>
                My Reservations
              </Text>
              <Icon name="chevron-right" size={24} color={colors.onSurfaceVariant} />
            </TouchableOpacity>

            <Divider style={styles.divider} />

            <TouchableOpacity style={styles.actionItem} onPress={handleLogout}>
              <Icon name="logout" size={24} color="#EF5350" />
              <Text style={[styles.actionText, styles.logoutText]}>Logout</Text>
              <Icon name="chevron-right" size={24} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          </Card.Content>
        </Card>

        {/* Password Change Modal */}
        {showPasswordModal && (
          <Card style={[styles.card, styles.passwordCard]}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, {color: colors.onSurface}]}>
                  Change Password
                </Text>
                <TouchableOpacity onPress={() => setShowPasswordModal(false)}>
                  <Icon name="close" size={24} color={colors.onSurface} />
                </TouchableOpacity>
              </View>

              <Divider style={styles.divider} />

              <TextInput
                label="Current Password"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                mode="outlined"
                secureTextEntry
                style={styles.input}
                disabled={loading}
              />

              <TextInput
                label="New Password"
                value={newPassword}
                onChangeText={setNewPassword}
                mode="outlined"
                secureTextEntry
                style={styles.input}
                disabled={loading}
              />

              <TextInput
                label="Confirm New Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                mode="outlined"
                secureTextEntry
                style={styles.input}
                disabled={loading}
              />

              <View style={styles.buttonRow}>
                <Button
                  mode="outlined"
                  onPress={() => {
                    setShowPasswordModal(false);
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                  }}
                  style={styles.cancelButton}
                  disabled={loading}>
                  Cancel
                </Button>

                <Button
                  mode="contained"
                  onPress={handleChangePassword}
                  style={styles.saveButton}
                  loading={loading}
                  disabled={loading}>
                  Change Password
                </Button>
              </View>
            </Card.Content>
          </Card>
        )}

        <View style={styles.footer}>
          <Text style={[styles.footerText, {color: colors.onSurfaceVariant}]}>
            Member since {new Date(profile?.createdAt || '').toLocaleDateString()}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 24,
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 40,
  },
  avatar: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 16,
  },
  loyaltyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 8,
  },
  loyaltyText: {
    color: '#fff',
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
  },
  card: {
    margin: 16,
    marginTop: 8,
    elevation: 2,
  },
  passwordCard: {
    marginTop: 16,
    borderWidth: 2,
    borderColor: '#2196F3',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  divider: {
    marginVertical: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoContent: {
    marginLeft: 16,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  input: {
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    marginRight: 8,
  },
  saveButton: {
    flex: 1,
    marginLeft: 8,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  actionText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 16,
  },
  logoutText: {
    color: '#EF5350',
  },
  footer: {
    alignItems: 'center',
    padding: 24,
  },
  footerText: {
    fontSize: 12,
  },
});

export default ProfileScreen;
