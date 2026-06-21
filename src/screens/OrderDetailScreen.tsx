import React, {useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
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
  useTheme,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useRoute, useNavigation} from '@react-navigation/native';
import {orderService} from '../services/orderService';
import {Order, OrderStatus} from '../types/order';
import {formatPrice, formatTotal} from '../utils/priceUtils';
import {PRIMARY_COLOR} from '../theme';

const OrderDetailScreen = () => {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const route = useRoute<any>();
  const navigation = useNavigation();
  const theme = useTheme();
  const {orderId} = route.params;

  const loadOrderDetail = async () => {
    try {
      setLoading(true);
      const orderData = await orderService.getOrderById(orderId);
      setOrder(orderData);
    } catch (error: any) {
      // Log error for debugging (only in development)
      if (__DEV__) {
        console.error('Error loading order detail:', error);
      }
      
      // User-friendly error message
      let errorMessage = 'Unable to load order details. Please try again.';
      
      if (error.response?.status === 404) {
        errorMessage = 'This order could not be found.';
      } else if (error.response?.status === 401) {
        errorMessage = 'Your session has expired. Please login again.';
      } else if (error.message === 'Network Error' || !error.response) {
        errorMessage = 'No internet connection. Please check your connection.';
      }
      
      Alert.alert('Order Not Available', errorMessage);
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrderDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const handleCancelOrder = async () => {
    if (!order) return;

    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order? This action cannot be undone.',
      [
        {text: 'No', style: 'cancel'},
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await orderService.cancelOrder(order.orderId);
              Alert.alert(
                'Order Cancelled',
                'Your order has been cancelled successfully.',
                [
                  {
                    text: 'OK',
                    onPress: () => navigation.goBack(),
                  },
                ]
              );
            } catch (error: any) {
              // Log error for debugging (only in development)
              if (__DEV__) {
                console.error('Error cancelling order:', error);
              }
              
              // User-friendly error message
              let errorMessage = 'Unable to cancel your order. Please try again.';
              
              if (error.response?.status === 400) {
                errorMessage = 'This order cannot be cancelled as it\'s already being prepared or completed.';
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
      case 'ONLINE_DELIVERY':
      case 'DELIVERY':
        return 'package-variant';
      default:
        return 'food';
    }
  };

  const formatOrderType = (type: string): string => {
    if (type === 'ONLINE_DELIVERY' || type === 'DELIVERY') {
      return 'Takeaway';
    }
    return type.replace('_', ' ');
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getWaiterName = (): string | null => {
    if (!order?.staff) {
      return null;
    }

    return (
      order.staff.fullName ||
      order.staff.user?.fullName ||
      order.staff.user?.email ||
      null
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading order details...</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-circle-outline" size={64} color="#F44336" />
        <Text style={styles.errorText}>Order not found</Text>
        <Button mode="contained" onPress={() => navigation.goBack()}>
          Go Back
        </Button>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}>
          {/* Order Header */}
          <Card style={styles.headerCard}>
            <Card.Content>
              <View style={styles.headerTop}>
                <View>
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
                textStyle={{color: getStatusColor(order.status), fontWeight: 'bold'}}>
                {order.status}
              </Chip>
            </View>

            <Divider style={styles.divider} />

              <View style={styles.infoRow}>
                <Icon
                  name={getOrderTypeIcon(order.type)}
                  size={24}
                  color={theme.colors.primary}
                />
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>Order Type</Text>
                <Text style={styles.infoValue}>{formatOrderType(order.type)}</Text>
                </View>
              </View>

              {getWaiterName() && (
                <View style={styles.infoRowSecondary}>
                  <Icon
                    name="account-tie"
                    size={22}
                    color={theme.colors.primary}
                  />
                  <View style={styles.infoText}>
                    <Text style={styles.infoLabel}>Attended By</Text>
                    <Text style={styles.infoValue}>{getWaiterName()}</Text>
                  </View>
                </View>
              )}
            </Card.Content>
          </Card>

        {/* Order Items */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Order Items</Text>
            {order.items.map((item, index) => (
              <View key={index}>
                {index > 0 && <Divider style={styles.itemDivider} />}
                <View style={styles.itemRow}>
                  <View style={styles.itemLeft}>
                    <View style={styles.quantityBadge}>
                      <Text style={styles.quantityText}>{item.quantity}x</Text>
                    </View>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName}>
                        {item.menuItem?.name || 'Item'}
                      </Text>
                      {item.specialInstructions && (
                        <View style={styles.instructionsContainer}>
                          <Icon name="note-text-outline" size={14} color="#666" />
                          <Text style={styles.instructionsText}>
                            {item.specialInstructions}
                          </Text>
                        </View>
                      )}
                      <Text style={styles.itemPriceDetail}>
                        {formatPrice(item.menuItem?.price || 0)} × {item.quantity}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.itemTotal}>
                    {formatPrice(Number(item.menuItem?.price || 0) * item.quantity)}
                  </Text>
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Order Notes */}
        {order.notes && (
          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.notesHeader}>
                <Icon name="note-text" size={20} color={theme.colors.primary} />
                <Text style={styles.sectionTitle}>Special Notes</Text>
              </View>
              <Text style={styles.notesText}>{order.notes}</Text>
            </Card.Content>
          </Card>
        )}

        {/* Order Summary */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Order Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>
                {formatTotal(Number(order.totalAmount))}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Service Charge</Text>
              <Text style={styles.summaryValue}>-</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax</Text>
              <Text style={styles.summaryValue}>-</Text>
            </View>
            <Divider style={styles.divider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalAmount}>
                {formatTotal(Number(order.totalAmount))}
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Order Timeline */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Order Timeline</Text>
            <View style={styles.timeline}>
              <View style={styles.timelineItem}>
                <View style={[styles.timelineDot, styles.timelineDotActive]} />
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineTitle}>Order Placed</Text>
                  <Text style={styles.timelineDate}>
                    {formatDate(order.createdAt)}
                  </Text>
                </View>
              </View>
              {order.status !== 'CANCELLED' && (
                <>
                  <View style={styles.timelineItem}>
                    <View
                      style={[
                        styles.timelineDot,
                        ['PREPARING', 'READY', 'COMPLETED'].includes(order.status) &&
                          styles.timelineDotActive,
                      ]}
                    />
                    <View style={styles.timelineContent}>
                      <Text style={styles.timelineTitle}>Preparing</Text>
                      <Text style={styles.timelineDate}>
                        {['PREPARING', 'READY', 'COMPLETED'].includes(order.status)
                          ? 'In progress'
                          : 'Pending'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.timelineItem}>
                    <View
                      style={[
                        styles.timelineDot,
                        ['READY', 'COMPLETED'].includes(order.status) &&
                          styles.timelineDotActive,
                      ]}
                    />
                    <View style={styles.timelineContent}>
                      <Text style={styles.timelineTitle}>Ready</Text>
                      <Text style={styles.timelineDate}>
                        {['READY', 'COMPLETED'].includes(order.status)
                          ? 'Ready for pickup'
                          : 'Pending'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.timelineItem}>
                    <View
                      style={[
                        styles.timelineDot,
                        order.status === 'COMPLETED' && styles.timelineDotActive,
                      ]}
                    />
                    <View style={styles.timelineContent}>
                      <Text style={styles.timelineTitle}>Completed</Text>
                      <Text style={styles.timelineDate}>
                        {order.status === 'COMPLETED'
                          ? formatDate(order.updatedAt)
                          : 'Pending'}
                      </Text>
                    </View>
                  </View>
                </>
              )}
              {order.status === 'CANCELLED' && (
                <View style={styles.timelineItem}>
                  <View style={[styles.timelineDot, styles.timelineDotCancelled]} />
                  <View style={styles.timelineContent}>
                    <Text style={[styles.timelineTitle, {color: '#F44336'}]}>
                      Cancelled
                    </Text>
                    <Text style={styles.timelineDate}>
                      {formatDate(order.updatedAt)}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Action Buttons */}
      {order.status === 'PENDING' && (
        <View style={styles.actionContainer}>
          <Button
            mode="contained"
            onPress={handleCancelOrder}
            buttonColor="#F44336"
            icon="close-circle"
            style={styles.cancelButton}>
            Cancel Order
          </Button>
        </View>
      )}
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 32,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginTop: 16,
    marginBottom: 24,
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  headerCard: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
    backgroundColor: '#fff',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 14,
    color: '#666',
  },
  statusChip: {
    height: 32,
  },
  divider: {
    marginVertical: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoRowSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
  },
  infoText: {
    marginLeft: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  card: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
    backgroundColor: '#fff',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  itemDivider: {
    marginVertical: 12,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  quantityBadge: {
    backgroundColor: PRIMARY_COLOR,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 12,
    minWidth: 32,
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  instructionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 4,
  },
  instructionsText: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    marginLeft: 4,
    flex: 1,
  },
  itemPriceDetail: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginLeft: 12,
  },
  notesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
    color: '#666',
  },
  summaryValue: {
    fontSize: 15,
    color: '#1a1a1a',
    fontWeight: '500',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  timeline: {
    marginTop: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
    marginTop: 2,
    marginRight: 12,
  },
  timelineDotActive: {
    backgroundColor: '#4CAF50',
  },
  timelineDotCancelled: {
    backgroundColor: '#F44336',
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  timelineDate: {
    fontSize: 13,
    color: '#666',
  },
  actionContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    elevation: 8,
  },
  cancelButton: {
    paddingVertical: 6,
  },
});

export default OrderDetailScreen;
