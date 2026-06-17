import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useTheme} from 'react-native-paper';
import HomeScreen from '../screens/HomeScreen';
import MenuScreen from '../screens/MenuScreen';
import OrdersScreen from '../screens/OrdersScreen';
import FloatingCartButton from '../components/FloatingCartButton';
import ChatbotWidget from '../components/ChatbotWidget';
import ReservationsScreen from '../screens/ReservationsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import {useCart} from '../contexts/CartContext';

export type MainTabParamList = {
  Home: undefined;
  Menu: undefined;
  Orders: undefined;
  Reservations: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

// Tab bar icon components
const HomeIcon = ({color, size}: {color: string; size: number}) => (
  <Icon name="home" size={size} color={color} />
);

const MenuIcon = ({color, size}: {color: string; size: number}) => (
  <Icon name="food" size={size} color={color} />
);

const OrdersIcon = ({color, size}: {color: string; size: number}) => (
  <Icon name="receipt" size={size} color={color} />
);

const ReservationsIcon = ({color, size}: {color: string; size: number}) => (
  <Icon name="calendar-clock" size={size} color={color} />
);

const ProfileIcon = ({color, size}: {color: string; size: number}) => (
  <Icon name="account" size={size} color={color} />
);

const TabNavigator = () => {
  const {colors} = useTheme();
  const {getItemCount} = useCart();
  const cartItemCount = getItemCount();

  return (
    <>
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#666',
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.outline,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: HomeIcon,
        }}
      />
      <Tab.Screen
        name="Menu"
        component={MenuScreen}
        options={{
          tabBarIcon: MenuIcon,
          tabBarBadge: cartItemCount > 0 ? cartItemCount : undefined,
        }}
      />
      <Tab.Screen
        name="Orders"
        component={OrdersScreen}
        options={{
          tabBarIcon: OrdersIcon,
        }}
      />
      <Tab.Screen
        name="Reservations"
        component={ReservationsScreen}
        options={{
          tabBarIcon: ReservationsIcon,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ProfileIcon,
        }}
      />
    </Tab.Navigator>
    <ChatbotWidget />
    <FloatingCartButton />
    </>
  );
};


export default TabNavigator;
