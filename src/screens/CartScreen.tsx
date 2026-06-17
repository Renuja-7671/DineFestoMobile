import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import {useTheme, Button, RadioButton} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useStripe} from '@stripe/stripe-react-native';
import {useCart} from '../contexts/CartContext';
import {useNavigation} from '@react-navigation/native';
import {paymentService} from '../services/paymentService';
import {formatPrice} from '../utils/priceUtils';

type OrderType = 'DINE_IN' | 'TAKEAWAY';

const CartScreen = () => {
  const {colors} = useTheme();
  const {items, removeItem, updateQuantity, clearCart, getTotal} = useCart();
  const navigation = useNavigation();
  const {initPaymentSheet, presentPaymentSheet} = useStripe();
  
  const [orderType, setOrderType] = useState<OrderType>('DINE_IN');
  const [isProcessing, setIsProcessing] = useState(false);

  const total = getTotal();
  const itemCount = items.length;

  const handleQuantityChange = (menuItemId: number, change: number) => {
    const item = items.find(i => i.menuItemId === menuItemId);
    if (!item) return;

    const newQuantity = item.quantity + change;
    if (newQuantity <= 0) {
      Alert.alert(
        'Remove Item',
        `Remove ${item.name} from cart?`,
        [
          {text: 'Cancel', style: 'cancel'},
          {text: 'Remove', onPress: () => removeItem(menuItemId), style: 'destructive'},
        ]
      );
    } else {
      updateQuantity(menuItemId, newQuantity);
    }
  };

  const handleRemoveItem = (menuItemId: number, name: string) => {
    Alert.alert(
      'Remove Item',
      `Remove ${name} from cart?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Remove', onPress: () => removeItem(menuItemId), style: 'destructive'},
      ]
    );
  };

  const handleCheckout = async () => {
    if (items.length === 0) {
      Alert.alert('Empty Cart', 'Please add items to your cart first.');
      return;
    }

    try {
      setIsProcessing(true);

      // Step 1: Create payment intent
      const {clientSecret, paymentIntentId} = await paymentService.createPaymentIntent(
        total,
        orderType,
        items.map(item => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          specialInstructions: item.specialInstructions,
        }))
      );

      // Step 2: Initialize payment sheet
      const {error: initError} = await initPaymentSheet({
        merchantDisplayName: 'DineFesto Restaurant',
        paymentIntentClientSecret: clientSecret,
        defaultBillingDetails: {
          name: 'Customer',
        },
        returnURL: 'dinefesto://payment-complete',
      });

      if (initError) {
        Alert.alert('Error', `Failed to initialize payment: ${initError.message}`);
        setIsProcessing(false);
        return;
      }

      // Step 3: Present payment sheet
      const {error: paymentError} = await presentPaymentSheet();

      if (paymentError) {
        if (paymentError.code === 'Canceled') {
          // User canceled - do nothing
          setIsProcessing(false);
          return;
        }
        Alert.alert('Payment Failed', paymentError.message);
        setIsProcessing(false);
        return;
      }

      // Step 4: Payment successful - confirm on backend and create order
      const result = await paymentService.confirmPayment(paymentIntentId, {
        type: orderType,
        items: items.map(item => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          specialInstructions: item.specialInstructions,
        })),
      });

      // Clear cart and show success
      clearCart();
      
      Alert.alert(
        'Success! 🎉',
        `Your order #${result.order.orderId} has been placed and paid successfully!`,
        [
          {
            text: 'View Orders',
            onPress: () => {
              // Navigate back to MainTabs and switch to Orders tab
              // @ts-ignore
              navigation.navigate('MainTabs', {
                screen: 'Orders',
              });
            },
          },
          {
            text: 'OK',
            onPress: () => {
              // @ts-ignore
              navigation.goBack();
            },
          },
        ]
      );
    } catch (error) {
      console.error('Checkout error:', error);

      const backendError = (error as any)?.response?.data;
      if (backendError?.code === 'amount_too_small') {
        Alert.alert(
          'Minimum Payment Amount',
          backendError.message ||
            'Order total is below the Stripe minimum amount for LKR. Please add more items and try again.'
        );
        return;
      }

      Alert.alert(
        'Error',
        'Failed to process payment. Please try again.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const renderCartItem = ({item}: {item: typeof items[0]}) => (
    <View style={[styles.cartItem, {backgroundColor: colors.surface}]}>
      {item.imageUrl ? (
        <Image source={{uri: item.imageUrl}} style={styles.itemImage} />
      ) : (
        <View style={[styles.imagePlaceholder, {backgroundColor: colors.background}]}>
          <Icon name="food" size={30} color={colors.outline} />
        </View>
      )}
      
      <View style={styles.itemInfo}>
        <Text style={[styles.itemName, {color: colors.onSurface}]} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={[styles.itemPrice, {color: colors.primary}]}>
          {formatPrice(item.price)}
        </Text>
        
        {item.specialInstructions && (
          <Text style={[styles.instructions, {color: colors.onSurfaceVariant}]} numberOfLines={2}>
            Note: {item.specialInstructions}
          </Text>
        )}
      </View>
      
      <View style={styles.quantitySection}>
        <View style={styles.quantityControls}>
          <TouchableOpacity
            style={[styles.quantityButton, {borderColor: colors.outline}]}
            onPress={() => handleQuantityChange(item.menuItemId, -1)}>
            <Icon name="minus" size={16} color={colors.onSurface} />
          </TouchableOpacity>
          
          <Text style={[styles.quantity, {color: colors.onSurface}]}>
            {item.quantity}
          </Text>
          
          <TouchableOpacity
            style={[styles.quantityButton, {borderColor: colors.outline}]}
            onPress={() => handleQuantityChange(item.menuItemId, 1)}>
            <Icon name="plus" size={16} color={colors.onSurface} />
          </TouchableOpacity>
        </View>
        
        <Text style={[styles.itemTotal, {color: colors.onSurface}]}>
          LKR {(item.price * item.quantity).toFixed(2)}
        </Text>
        
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveItem(item.menuItemId, item.name)}>
          <Icon name="trash-can-outline" size={20} color={colors.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmptyCart = () => (
    <View style={styles.emptyContainer}>
      <Icon name="cart-off" size={80} color={colors.outline} />
      <Text style={[styles.emptyTitle, {color: colors.onSurface}]}>
        Your cart is empty
      </Text>
      <Text style={[styles.emptyText, {color: colors.onSurfaceVariant}]}>
        Add items from the menu to get started
      </Text>
      <Button
        mode="contained"
        onPress={() => {
          // Navigate to MainTabs and switch to Menu tab
          // @ts-ignore
          navigation.navigate('MainTabs', {
            screen: 'Menu',
          });
        }}
        style={styles.browseButton}
        contentStyle={styles.browseButtonContent}>
        Browse Menu
      </Button>
    </View>
  );

  if (items.length === 0) {
    return (
      <View style={[styles.container, {backgroundColor: colors.background}]}>
        {renderEmptyCart()}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.container, {backgroundColor: colors.background}]}>
        {/* Header */}
        <View style={[styles.header, {backgroundColor: colors.surface}]}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}>
            <Icon name="arrow-left" size={24} color={colors.onSurface} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, {color: colors.onSurface}]}>
            Your Cart ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </Text>
          <TouchableOpacity
            onPress={() => {
              Alert.alert(
                'Clear Cart',
                'Remove all items from cart?',
                [
                  {text: 'Cancel', style: 'cancel'},
                  {text: 'Clear', onPress: clearCart, style: 'destructive'},
                ]
              );
            }}>
            <Icon name="delete-outline" size={24} color={colors.error} />
          </TouchableOpacity>
        </View>

      <ScrollView style={styles.content}>
        {/* Cart Items */}
        <FlatList
          data={items}
          renderItem={renderCartItem}
          keyExtractor={item => item.menuItemId.toString()}
          scrollEnabled={false}
          contentContainerStyle={styles.cartList}
        />

        {/* Order Type Selection */}
        <View style={[styles.orderTypeSection, {backgroundColor: colors.surface}]}>
          <Text style={[styles.sectionTitle, {color: colors.onSurface}]}>
            Order Type
          </Text>
          
          <RadioButton.Group onValueChange={value => setOrderType(value as OrderType)} value={orderType}>
            <View style={styles.radioOption}>
              <RadioButton.Android value="DINE_IN" color={colors.primary} />
              <TouchableOpacity
                style={styles.radioLabel}
                onPress={() => setOrderType('DINE_IN')}>
                <Icon name="food" size={24} color={colors.onSurface} />
                <View>
                  <Text style={[styles.radioTitle, {color: colors.onSurface}]}>
                    Dine In
                  </Text>
                  <Text style={[styles.radioSubtitle, {color: colors.onSurfaceVariant}]}>
                    Eat at the restaurant
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.radioOption}>
              <RadioButton.Android value="TAKEAWAY" color={colors.primary} />
              <TouchableOpacity
                style={styles.radioLabel}
                onPress={() => setOrderType('TAKEAWAY')}>
                <Icon name="package-variant" size={24} color={colors.onSurface} />
                <View>
                  <Text style={[styles.radioTitle, {color: colors.onSurface}]}>
                    Takeaway
                  </Text>
                  <Text style={[styles.radioSubtitle, {color: colors.onSurfaceVariant}]}>
                    Pick up your order
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </RadioButton.Group>
        </View>

        {/* Order Summary */}
        <View style={[styles.summarySection, {backgroundColor: colors.surface}]}>
          <Text style={[styles.sectionTitle, {color: colors.onSurface}]}>
            Order Summary
          </Text>
          
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, {color: colors.onSurfaceVariant}]}>
              Subtotal
            </Text>
            <Text style={[styles.summaryValue, {color: colors.onSurface}]}>
              LKR {total.toFixed(2)}
            </Text>
          </View>

          <View style={[styles.divider, {backgroundColor: colors.outline}]} />

          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, {color: colors.onSurface}]}>
              Total
            </Text>
            <Text style={[styles.totalValue, {color: colors.primary}]}>
              LKR {total.toFixed(2)}
            </Text>
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Checkout Button */}
      <View style={[styles.footer, {backgroundColor: colors.surface}]}>
        <Button
          mode="contained"
          onPress={handleCheckout}
          loading={isProcessing}
          disabled={isProcessing || items.length === 0}
          style={styles.placeOrderButton}
          contentStyle={styles.placeOrderButtonContent}
          labelStyle={styles.placeOrderButtonLabel}
          icon="credit-card">
          {isProcessing ? 'Processing...' : `Checkout & Pay • ${formatPrice(total)}`}
        </Button>
      </View>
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginLeft: 12,
  },
  content: {
    flex: 1,
  },
  cartList: {
    padding: 16,
  },
  cartItem: {
    flexDirection: 'row',
    marginBottom: 12,
    borderRadius: 12,
    padding: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  instructions: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  quantitySection: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginLeft: 12,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantity: {
    fontSize: 16,
    fontWeight: '600',
    minWidth: 24,
    textAlign: 'center',
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
  removeButton: {
    marginTop: 8,
    padding: 4,
  },
  orderTypeSection: {
    margin: 16,
    marginTop: 8,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radioLabel: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  radioTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  radioSubtitle: {
    fontSize: 13,
  },
  summarySection: {
    margin: 16,
    marginTop: 8,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  bottomPadding: {
    height: 100,
  },
  footer: {
    padding: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  placeOrderButton: {
    borderRadius: 12,
  },
  placeOrderButtonContent: {
    paddingVertical: 8,
  },
  placeOrderButtonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 32,
  },
  browseButton: {
    borderRadius: 12,
  },
  browseButtonContent: {
    paddingVertical: 4,
    paddingHorizontal: 16,
  },
});

export default CartScreen;
