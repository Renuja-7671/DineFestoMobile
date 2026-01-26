import React, {useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  ImageBackground,
  Dimensions,
  TouchableOpacity,
  SafeAreaView
} from 'react-native';
import {
  Text,
  Card,
  Button,
  Chip,
  Badge,
  useTheme,
} from 'react-native-paper';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {authService} from '../services/authService';
import {menuService} from '../services/menuService';
import {MenuItem} from '../types/menu';
import {formatPrice} from '../utils/priceUtils';

const {width: SCREEN_WIDTH} = Dimensions.get('window');

const HomeScreen = () => {
  const [userName, setUserName] = useState('');
  const [featuredItems, setFeaturedItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation<any>();
  const theme = useTheme();

  useEffect(() => {
    loadUserData();
    loadFeaturedItems();
  }, []);

  const loadUserData = async () => {
    try {
      const user = await authService.getCurrentUser();
      if (user) {
        // Extract full name from different possible locations in user object
        let fullName = '';
        
        // Check profile object (from login response)
        if (user.profile?.fullName) {
          fullName = user.profile.fullName;
        }
        // Check customer object (legacy format)
        else if (user.customer?.fullName) {
          fullName = user.customer.fullName;
        }
        // Check customerProfile object
        else if (user.customerProfile?.fullName) {
          fullName = user.customerProfile.fullName;
        }
        // Fallback: extract from email
        else if (user.email) {
          const emailName = user.email.split('@')[0];
          fullName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
        }
        
        setUserName(fullName || 'Guest');
      } else {
        setUserName('Guest');
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      setUserName('Guest');
    }
  };

  const loadFeaturedItems = async () => {
    try {
      const items = await menuService.getMenuItems();
      // Get 4 random featured items
      const shuffled = items.sort(() => 0.5 - Math.random());
      setFeaturedItems(shuffled.slice(0, 4));
    } catch (error) {
      console.error('Error loading featured items:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          setLoading(true);
          try {
            await authService.logout();
          } catch (error) {
            console.error('Logout error:', error);
            Alert.alert('Error', 'Failed to logout. Please try again.');
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <ImageBackground
          source={{
            uri: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
          }}
          style={styles.heroSection}
          imageStyle={styles.heroImage}>
          <View style={styles.heroOverlay}>
            
            <View style={styles.heroContent}>
              <Text style={styles.greeting}>{getGreeting()},</Text>
              <Text style={styles.heroName}>{userName || 'Guest'}</Text>
              <Text style={styles.heroSubtitle}>
                Experience culinary excellence
              </Text>
            </View>
            <TouchableOpacity
              style={styles.profileButton}
              onPress={() => navigation.navigate('Profile')}>
              <Icon name="account-circle" size={40} color="#fff" />
            </TouchableOpacity>
          </View>
        </ImageBackground>

        {/* Special Offer Banner */}
        <Card style={styles.offerBanner}>
          <Card.Content style={styles.offerContent}>
            <View style={styles.offerLeft}>
              <Icon name="tag-multiple" size={32} color="#FF6B6B" />
            </View>
            <View style={styles.offerMiddle}>
              <Text style={styles.offerTitle}>Special Offer!</Text>
              <Text style={styles.offerText}>
                Get 20% off on your first order
              </Text>
            </View>
            <View style={styles.offerRight}>
              <Chip mode="flat" style={styles.offerChip}>
                NEW20
              </Chip>
            </View>
          </Card.Content>
        </Card>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What would you like?</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('Menu')}>
              <View style={[styles.actionIconContainer, {backgroundColor: '#FF6B6B'}]}>
                <Icon name="silverware-fork-knife" size={28} color="#fff" />
              </View>
              <Text style={styles.actionLabel}>Order Now</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('Reservations' as never)}>
              <View style={[styles.actionIconContainer, {backgroundColor: '#4ECDC4'}]}>
                <Icon name="calendar-clock" size={28} color="#fff" />
              </View>
              <Text style={styles.actionLabel}>Reserve Table</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('Orders')}>
              <View style={[styles.actionIconContainer, {backgroundColor: '#FFD93D'}]}>
                <Icon name="receipt-text" size={28} color="#fff" />
              </View>
              <Text style={styles.actionLabel}>My Orders</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('Menu')}>
              <View style={[styles.actionIconContainer, {backgroundColor: '#A8E6CF'}]}>
                <Icon name="food-variant" size={28} color="#fff" />
              </View>
              <Text style={styles.actionLabel}>Browse Menu</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Featured Items */}
        {featuredItems.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Featured Dishes</Text>
              <Button
                mode="text"
                onPress={() => navigation.navigate('Menu')}
                compact>
                See All
              </Button>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.featuredScroll}>
              {featuredItems.map(item => (
                <TouchableOpacity
                  key={item.itemId}
                  onPress={() => navigation.navigate('Menu')}>
                  <Card style={styles.featuredCard}>
                    <Card.Cover
                      source={{uri: item.imageUrl}}
                      style={styles.featuredImage}
                    />
                    <Card.Content style={styles.featuredContent}>
                      <Text style={styles.featuredName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <View style={styles.featuredFooter}>
                        <Text style={styles.featuredPrice}>
                          {formatPrice(item.price)}
                        </Text>
                        {item.isAvailable && (
                          <Chip
                            mode="flat"
                            compact
                            style={styles.availableChip}
                            textStyle={styles.chipText}>
                            Available
                          </Chip>
                        )}
                      </View>
                    </Card.Content>
                  </Card>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Restaurant Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why Choose Us?</Text>
          <Card style={styles.infoCard}>
            <Card.Content>
              <View style={styles.infoRow}>
                <Icon name="chef-hat" size={24} color={theme.colors.primary} />
                <View style={styles.infoText}>
                  <Text style={styles.infoTitle}>Expert Chefs</Text>
                  <Text style={styles.infoDescription}>
                    Prepared by culinary masters with years of experience
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Icon name="leaf" size={24} color="#4CAF50" />
                <View style={styles.infoText}>
                  <Text style={styles.infoTitle}>Fresh Ingredients</Text>
                  <Text style={styles.infoDescription}>
                    Locally sourced, organic ingredients daily
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Icon name="clock-fast" size={24} color="#FF9800" />
                <View style={styles.infoText}>
                  <Text style={styles.infoTitle}>Fast Delivery</Text>
                  <Text style={styles.infoDescription}>
                    Hot meals delivered to your table in minutes
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Icon name="star" size={24} color="#FFC107" />
                <View style={styles.infoText}>
                  <Text style={styles.infoTitle}>5-Star Rated</Text>
                  <Text style={styles.infoDescription}>
                    Trusted by thousands of happy customers
                  </Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        </View>

        {/* Operating Hours */}
        <View style={styles.section}>
          <Card style={styles.hoursCard}>
            <Card.Content>
              <View style={styles.hoursHeader}>
                <Icon name="clock-outline" size={24} color={theme.colors.primary} />
                <Text style={styles.hoursTitle}>Operating Hours</Text>
              </View>
              <View style={styles.hoursRow}>
                <Text style={styles.hoursDay}>Monday - Sunday</Text>
                <Text style={styles.hoursTime}>06:00 AM - 10:00 PM</Text>
              </View>
              <Badge style={styles.openBadge}>Open Now</Badge>
            </Card.Content>
          </Card>
        </View>

        {/* Logout Button */}
        <Button
          mode="text"
          onPress={handleLogout}
          loading={loading}
          disabled={loading}
          icon="logout"
          style={styles.logoutButton}
          textColor="#666">
          Logout
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContainer: {
    paddingBottom: 20,
  },
  // Hero Section
  heroSection: {
    height: 260,
    marginBottom: 16,
  },
  heroImage: {
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  heroOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    padding: 20,
    justifyContent: 'space-between',
  },
  logoContainer: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 10,
  },
  heroLogo: {
    width: 180,
    height: 80,
  },
  heroContent: {
    flex: 1,
    justifyContent: 'center',
  },
  greeting: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 4,
  },
  heroName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.85,
    fontStyle: 'italic',
  },
  profileButton: {
    position: 'absolute',
    top: 20,
    right: 20,
  },
  // Offer Banner
  offerBanner: {
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 16,
    elevation: 3,
    backgroundColor: '#FFF3E0',
  },
  offerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  offerLeft: {
    marginRight: 12,
  },
  offerMiddle: {
    flex: 1,
  },
  offerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E65100',
    marginBottom: 2,
  },
  offerText: {
    fontSize: 13,
    color: '#666',
  },
  offerRight: {
    marginLeft: 8,
  },
  offerChip: {
    backgroundColor: '#FF6B6B',
  },
  // Sections
  section: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1a1a1a',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    alignItems: 'center',
    flex: 1,
  },
  actionIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginTop: 4,
  },
  // Featured Items
  featuredScroll: {
    paddingRight: 16,
  },
  featuredCard: {
    width: SCREEN_WIDTH * 0.6,
    marginRight: 12,
    borderRadius: 16,
    elevation: 3,
    backgroundColor: '#fff',
  },
  featuredImage: {
    height: 140,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  featuredContent: {
    padding: 12,
  },
  featuredName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  featuredFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  featuredPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  availableChip: {
    backgroundColor: '#E8F5E9',
    height: 24,
  },
  chipText: {
    fontSize: 10,
    color: '#2E7D32',
  },
  // Info Section
  infoCard: {
    borderRadius: 16,
    elevation: 2,
    backgroundColor: '#fff',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  infoText: {
    flex: 1,
    marginLeft: 16,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  infoDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  // Operating Hours
  hoursCard: {
    borderRadius: 16,
    elevation: 2,
    backgroundColor: '#fff',
  },
  hoursHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  hoursTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginLeft: 12,
  },
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  hoursDay: {
    fontSize: 14,
    color: '#666',
  },
  hoursTime: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  openBadge: {
    backgroundColor: '#4CAF50',
    color: '#fff',
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  // Logout
  logoutButton: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 20,
  },
});

export default HomeScreen;
