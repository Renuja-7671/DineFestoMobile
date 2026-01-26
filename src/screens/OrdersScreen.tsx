import React, {useState, useCallback} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';
import {
  Text,
  Card,
  Chip,
  Button,
  Divider,
  ActivityIndicator,
  Badge,
  useTheme,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {orderService} from '../services/orderService';
import {Order, OrderStatus} from '../types/order';
import {formatPrice, formatTotal} from '../utils/priceUtils';

const OrdersScreen = () => {
  const [activeOrders, setActiveOrders] = useState<Order[]>([]);
  const [pastOrders, setPastOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'active' | 'past'>('active');
  const navigation = useNavigation<any>();
  const theme = useTheme();

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [])
  );

  const loadOrders = async () => {
    try {
      setLoading(true);
      const allOrders = await orderService.getOrders();

      // Filter active orders (PENDING, PREPARING, READY)
      const active = allOrders.filter(order =>
        ['PENDING', 'PREPARING', 'READY'].includes(order.status)
      );
      setActiveOrders(active);

      // Filter past orders (COMPLETED, CANCELLED)
      const past = allOrders.filter(order =>
        ['COMPLETED', 'CANCELLED'].includes(order.status)
      );
      setPastOrders(past);
    } catch (error: any) {
      // Log error for debugging (only in development)
      if (__DEV__) {
        console.error('Error loading orders:', error);
      }
      
      // User-friendly error message
      let errorMessage = 'Unable to load your orders at the moment. Please try again.';
      
      if (error.message === 'Network Error' || !error.response) {
        errorMessage = 'No internet connection. Please check your connection and try again.';
      } else if (error.response?.status === 401) {
        errorMessage = 'Your session has expired. Please login again.';
      } else if (error.response?.status === 500) {
        errorMessage = 'Server is currently unavailable. Please try again later.';
      }
      
      Alert.alert('Unable to Load Orders', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const handleCancelOrder = async (orderId: number) => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        {text: 'No', style: 'cancel'},
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await orderService.cancelOrder(orderId);
              Alert.alert(
                'Order Cancelled',
                'Your order has been cancelled successfully.',
                [
                  {text: 'OK', style: 'default'},
                ]
              );
              loadOrders();
            } catch (error: any) {
              // Log error for debugging (only in development)
              if (__DEV__) {
                console.error('Error cancelling order:', error);
              }
              
              // User-friendly error message
              let errorMessage = 'Unable to cancel your order. Please try again.';
              
              if (error.response?.status === 400) {
                errorMessage = 'This order cannot be cancelled as it\'s already being prepared.';
              } else if (error.response?.status === 401) {
                errorMessage = 'Your session has expired. Please login again.';
              } else if (error.response?.status === 404) {
                errorMessage = 'Order not found. It may have already been cancelled.';
              } else if (error.message === 'Network Error' || !error.response) {
                errorMessage = 'No internet connection. Please check your connection and try again.';
              } else if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
              }
              
              Alert.alert('Cancellation Failed', errorMessage);
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: OrderStatus): string => {
    switch (status) {
      case 'PENDING':
        return '#FF9800';
      case 'PREPARING':
        return '#2196F3';
      case 'READY':
        return '#4CAF50';
      case 'COMPLETED':
        return '#757575';
      case 'CANCELLED':
        return '#F44336';
      default:
        return '#757575';
    }
  };

  const getStatusIcon = (status: OrderStatus): string => {
    switch (status) {
      case 'PENDING':
        return 'clock-outline';
      case 'PREPARING':
        return 'chef-hat';
      case 'READY':
        return 'check-circle';
      case 'COMPLETED':
        return 'check-all';
      case 'CANCELLED':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };

  const getOrderTypeIcon = (type: string): string => {
    switch (type) {
      case 'DINE_IN':
        return 'silverware-fork-knife';
      case 'TAKEAWAY':
        return 'package-variant';
      case 'DELIVERY':
        return 'moped';
      default:
        return 'food';
    }
  };

  const formatOrderType = (type: string): string => {
    return type.replace('_', ' ');
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  };

  const renderOrderCard = (order: Order) => (
    <Card key={order.orderId} style={styles.orderCard}>
      <Card.Content>
        {/* Order Header */}
        <View style={styles.orderHeader}>
          <View style={styles.orderHeaderLeft}>
            <Text style={styles.orderNumber}>Order #{order.orderId}</Text>
            <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
          </View>
          <Chip
            mode="flat"
            icon={getStatusIcon(order.status)}
            style={[
              styles.statusChip,
              {backgroundColor: getStatusColor(order.status) + '20'},
            ]}
            textStyle={{color: getStatusColor(order.status), fontSize: 12}}>
            {order.status}
          </Chip>
        </View>

        <Divider style={styles.divider} />

        {/* Order Type */}
        <View style={styles.orderTypeRow}>
          <Icon
            name={getOrderTypeIcon(order.type)}
            size={20}
            color={theme.colors.primary}
          />
          <Text style={styles.orderType}>{formatOrderType(order.type)}</Text>
        </View>

        {/* Order Items */}
        <View style={styles.itemsContainer}>
          {order.items.slice(0, 2).map((item, index) => (
            <View key={index} style={styles.itemRow}>
              <Text style={styles.itemQuantity}>{item.quantity}x</Text>
              <Text style={styles.itemName} numberOfLines={1}>
                {item.menuItem?.name || 'Item'}
              </Text>
              <Text style={styles.itemPrice}>
                {formatPrice(
                  Number(item.menuItem?.price || 0) * item.quantity
                )}
              </Text>
            </View>
          ))}
          {order.items.length > 2 && (
            <Text style={styles.moreItems}>
              +{order.items.length - 2} more item
              {order.items.length - 2 > 1 ? 's' : ''}
            </Text>
          )}
        </View>

        <Divider style={styles.divider} />

        {/* Order Total */}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalAmount}>
            {formatTotal(Number(order.totalAmount))}
          </Text>
        </View>

        {/* Order Notes */}
        {order.notes && (
          <View style={styles.notesContainer}>
            <Icon name="note-text" size={16} color="#666" />
            <Text style={styles.notesText} numberOfLines={2}>
              {order.notes}
            </Text>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionsRow}>
          <Button
            mode="outlined"
            onPress={() => navigation.navigate('OrderDetail', {orderId: order.orderId})}
            style={styles.actionButton}
            compact>
            View Details
          </Button>
          {order.status === 'PENDING' && (
            <Button
              mode="contained"
              onPress={() => handleCancelOrder(order.orderId)}
              buttonColor="#F44336"
              style={styles.actionButton}
              compact>
              Cancel
            </Button>
          )}
          {order.status === 'COMPLETED' && (
            <Button
              mode="contained"
              onPress={() => navigation.navigate('Menu')}
              style={styles.actionButton}
              compact>
              Reorder
            </Button>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Icon
        name={activeTab === 'active' ? 'receipt-text-outline' : 'history'}
        size={80}
        color="#ccc"
      />
      <Text style={styles.emptyTitle}>
        {activeTab === 'active' ? 'No Active Orders' : 'No Order History'}
      </Text>
      <Text style={styles.emptyText}>
        {activeTab === 'active'
          ? "You don't have any active orders at the moment"
          : "You haven't placed any orders yet"}
      </Text>
      {activeTab === 'past' && (
        <Button
          mode="contained"
          onPress={() => navigation.navigate('Menu')}
          style={styles.emptyButton}
          icon="food">
          Browse Menu
        </Button>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading orders...</Text>
      </View>
    );
  }

  const displayOrders = activeTab === 'active' ? activeOrders : pastOrders;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Tab Selector */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'active' && styles.activeTab]}
            onPress={() => setActiveTab('active')}>
            <Text
              style={[
                styles.tabText,
                activeTab === 'active' && styles.activeTabText,
              ]}>
              Active Orders
            </Text>
            {activeOrders.length > 0 && (
              <Badge style={styles.badge}>{activeOrders.length}</Badge>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'past' && styles.activeTab]}
            onPress={() => setActiveTab('past')}>
            <Text
              style={[
                styles.tabText,
                activeTab === 'past' && styles.activeTabText,
              ]}>
              Order History
          </Text>
        </TouchableOpacity>
      </View>

      {/* Orders List */}
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}>
        {displayOrders.length === 0 ? (
          renderEmptyState()
        ) : (
          displayOrders.map(order => renderOrderCard(order))
        )}
      </ScrollView>
      </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  activeTab: {
    borderBottomColor: '#6200ee',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#6200ee',
  },
  badge: {
    marginLeft: 8,
    backgroundColor: '#FF6B6B',
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  orderCard: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
    backgroundColor: '#fff',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderHeaderLeft: {
    flex: 1,
  },
  orderNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 13,
    color: '#666',
  },
  statusChip: {
    height: 28,
  },
  divider: {
    marginVertical: 12,
  },
  orderTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderType: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    fontWeight: '600',
  },
  itemsContainer: {
    marginBottom: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemQuantity: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    width: 30,
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginLeft: 8,
  },
  moreItems: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    marginLeft: 30,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  notesContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 12,
    padding: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  notesText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    paddingHorizontal: 24,
  },
});

export default OrdersScreen;
