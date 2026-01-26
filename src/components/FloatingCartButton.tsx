import React, {useRef} from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
  View,
} from 'react-native';
import {useTheme} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useCart} from '../contexts/CartContext';
import {useNavigation} from '@react-navigation/native';

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');
const BUTTON_SIZE = 60;
const BUTTON_MARGIN = 16;

const FloatingCartButton = () => {
  const {colors} = useTheme();
  const {getItemCount} = useCart();
  const navigation = useNavigation();
  
  const itemCount = getItemCount();

  // Animated position - start at bottom right
  const pan = useRef(
    new Animated.ValueXY({
      x: SCREEN_WIDTH - BUTTON_SIZE - BUTTON_MARGIN,
      y: SCREEN_HEIGHT - BUTTON_SIZE - BUTTON_MARGIN - 80, // 80 for tab bar height
    }),
  ).current;

  // Track if user is dragging
  const isDragging = useRef(false);

  // PanResponder for drag functionality
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Only start drag if moved more than 5 pixels
        return Math.abs(gestureState.dx) > 5 || Math.abs(gestureState.dy) > 5;
      },
      onPanResponderGrant: () => {
        isDragging.current = false;
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value,
        });
        pan.setValue({x: 0, y: 0});
      },
      onPanResponderMove: (_, gestureState) => {
        isDragging.current = true;
        Animated.event([null, {dx: pan.x, dy: pan.y}], {
          useNativeDriver: false,
        })(_, gestureState);
      },
      onPanResponderRelease: () => {
        pan.flattenOffset();

        // Get current position
        let finalX = (pan.x as any)._value;
        let finalY = (pan.y as any)._value;

        // Snap to edges (left or right)
        if (finalX < SCREEN_WIDTH / 2) {
          finalX = BUTTON_MARGIN; // Snap to left
        } else {
          finalX = SCREEN_WIDTH - BUTTON_SIZE - BUTTON_MARGIN; // Snap to right
        }

        // Keep within vertical bounds
        const minY = BUTTON_MARGIN;
        const maxY = SCREEN_HEIGHT - BUTTON_SIZE - BUTTON_MARGIN - 80; // 80 for tab bar
        finalY = Math.max(minY, Math.min(maxY, finalY));

        // Animate to final position
        Animated.spring(pan, {
          toValue: {x: finalX, y: finalY},
          useNativeDriver: false,
          friction: 7,
          tension: 40,
        }).start();

        // Reset dragging flag after animation
        setTimeout(() => {
          isDragging.current = false;
        }, 100);
      },
    }),
  ).current;

  // Don't show if cart is empty
  if (itemCount === 0) {
    return null;
  }

  const handlePress = () => {
    // Only navigate if not dragging
    if (!isDragging.current) {
      // @ts-ignore - Navigation typing
      navigation.navigate('Cart');
    }
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{translateX: pan.x}, {translateY: pan.y}],
        },
      ]}
      {...panResponder.panHandlers}>
      <TouchableOpacity
        style={[styles.button, {backgroundColor: colors.primary}]}
        activeOpacity={0.8}
        onPress={handlePress}>
        <Icon name="cart" size={28} color="#fff" />
        <View style={[styles.badge, {backgroundColor: '#FF3B30'}]}>
          <Text style={styles.badgeText}>{itemCount}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 1000,
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: '#fff',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default FloatingCartButton;
