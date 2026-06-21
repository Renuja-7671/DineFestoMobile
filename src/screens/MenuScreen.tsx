import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import {useTheme, Chip, Button} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {menuService} from '../services/menuService';
import {useCart} from '../contexts/CartContext';
import {MenuItem, Category} from '../types/menu';
import {formatPrice, toNumber} from '../utils/priceUtils';
import {PRIMARY_COLOR, PRIMARY_RGB} from '../theme';

const {height: SCREEN_HEIGHT} = Dimensions.get('window');

const MenuScreen = () => {
  const {colors} = useTheme();
  const {addItem} = useCart();
  
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuItems, selectedCategory, searchQuery]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [itemsData, categoriesData] = await Promise.all([
        menuService.getMenuItems(),
        menuService.getCategories(),
      ]);
      setMenuItems(itemsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error loading menu data:', error);
      Alert.alert('Error', 'Failed to load menu. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  };

  const filterItems = () => {
    let filtered = menuItems;

    // Filter by category
    if (selectedCategory !== null) {
      filtered = filtered.filter(item => item.categoryId === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        item =>
          item.name.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query),
      );
    }

    // Filter only available items
    filtered = filtered.filter(item => item.isAvailable);

    setFilteredItems(filtered);
  };

  const handleAddToCart = (item: MenuItem, qty: number = 1) => {
    addItem({
      menuItemId: item.itemId,
      name: item.name,
      price: toNumber(item.price),
      quantity: qty,
      imageUrl: item.imageUrl,
    });
    Alert.alert('Success', `${item.name} (x${qty}) added to cart!`, [{text: 'OK'}]);
    setModalVisible(false);
    setQuantity(1);
  };

  const handleItemPress = (item: MenuItem) => {
    setSelectedItem(item);
    setQuantity(1);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedItem(null);
    setQuantity(1);
  };

  const incrementQuantity = () => {
    setQuantity(prev => prev + 1);
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const renderCategoryChip = ({item}: {item: Category}) => {
    const isSelected = selectedCategory === item.categoryId;
    return (
      <Chip
        selected={isSelected}
        onPress={() =>
          setSelectedCategory(isSelected ? null : item.categoryId)
        }
        style={[
          styles.categoryChip,
          isSelected && {backgroundColor: colors.primary},
        ]}
        textStyle={isSelected ? styles.selectedChipText : styles.chipText}>
        {item.name}
      </Chip>
    );
  };

  const renderMenuItem = ({item}: {item: MenuItem}) => (
    <TouchableOpacity
      style={[styles.menuCard, {backgroundColor: colors.surface}]}
      activeOpacity={0.7}
      onPress={() => handleItemPress(item)}>
      {item.imageUrl ? (
        <Image source={{uri: item.imageUrl}} style={styles.menuImage} />
      ) : (
        <View
          style={[styles.menuImagePlaceholder, {backgroundColor: colors.background}]}>
          <Icon name="food" size={40} color={colors.outline} />
        </View>
      )}
      
      <View style={styles.menuInfo}>
        <Text style={[styles.menuName, {color: colors.onSurface}]} numberOfLines={2}>
          {item.name}
        </Text>
        
        {item.description && (
          <Text style={[styles.menuDescription, {color: colors.onSurfaceVariant}]} numberOfLines={2}>
            {item.description}
          </Text>
        )}
        
        <View style={styles.menuFooter}>
          <Text style={[styles.menuPrice, {color: colors.primary}]}>
            {formatPrice(item.price)}
          </Text>
          
          {item.preparationTime && (
            <View style={styles.prepTimeContainer}>
              <Icon name="clock-outline" size={14} color={colors.onSurfaceVariant} />
              <Text style={[styles.prepTime, {color: colors.onSurfaceVariant}]}>
                {item.preparationTime} min
              </Text>
            </View>
          )}
        </View>
      </View>
      
      <TouchableOpacity
        style={[styles.addButton, {backgroundColor: colors.primary}]}
        onPress={(e) => {
          e.stopPropagation();
          handleAddToCart(item, 1);
        }}>
        <Icon name="plus" size={24} color="#fff" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Icon name="food-off" size={64} color={colors.outline} />
      <Text style={[styles.emptyText, {color: colors.onSurfaceVariant}]}>
        {searchQuery || selectedCategory !== null
          ? 'No items found matching your criteria'
          : 'No menu items available'}
      </Text>
      {(searchQuery || selectedCategory !== null) && (
        <TouchableOpacity
          style={[styles.clearButton, {borderColor: colors.primary}]}
          onPress={() => {
            setSearchQuery('');
            setSelectedCategory(null);
          }}>
          <Text style={[styles.clearButtonText, {color: colors.primary}]}>
            Clear Filters
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, {backgroundColor: colors.background}]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, {color: colors.onSurfaceVariant}]}>
          Loading menu...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, {backgroundColor: colors.background}]}>
      <View style={[styles.container, {backgroundColor: colors.background}]}>
        {/* Search Bar */}
        <View style={[styles.searchContainer, {backgroundColor: colors.surface}]}>
          <Icon name="magnify" size={24} color={colors.onSurfaceVariant} />
          <TextInput
            style={[styles.searchInput, {color: colors.onSurface}]}
            placeholder="Search menu items..."
            placeholderTextColor={colors.onSurfaceVariant}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="close-circle" size={20} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          )}
        </View>

      {/* Category Filter */}
      {categories.length > 0 && (
        <View style={styles.categoryContainer}>
          <FlatList
            horizontal
            data={categories}
            renderItem={renderCategoryChip}
            keyExtractor={item => item.categoryId.toString()}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
          />
        </View>
      )}

      {/* Menu Items List */}
      <FlatList
        data={filteredItems}
        renderItem={renderMenuItem}
        keyExtractor={item => item.itemId.toString()}
        contentContainerStyle={styles.menuList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={renderEmptyState}
      />

      {/* Item Detail Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={handleCloseModal}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, {backgroundColor: colors.surface}]}>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={handleCloseModal}>
              <Icon name="close" size={28} color={colors.onSurface} />
            </TouchableOpacity>

            <ScrollView showsVerticalScrollIndicator={false}>
              {selectedItem && (
                <>
                  {/* Image */}
                  {selectedItem.imageUrl ? (
                    <Image 
                      source={{uri: selectedItem.imageUrl}} 
                      style={styles.modalImage} 
                    />
                  ) : (
                    <View style={[styles.modalImagePlaceholder, {backgroundColor: colors.background}]}>
                      <Icon name="food" size={80} color={colors.outline} />
                    </View>
                  )}

                  {/* Item Info */}
                  <View style={styles.modalBody}>
                    <Text style={[styles.modalTitle, {color: colors.onSurface}]}>
                      {selectedItem.name}
                    </Text>

                    {selectedItem.category && (
                      <View style={styles.categoryBadge}>
                        <Icon name="tag" size={16} color={colors.primary} />
                        <Text style={[styles.categoryText, {color: colors.primary}]}>
                          {selectedItem.category.name}
                        </Text>
                      </View>
                    )}

                    {selectedItem.description && (
                      <Text style={[styles.modalDescription, {color: colors.onSurfaceVariant}]}>
                        {selectedItem.description}
                      </Text>
                    )}

                    {/* Price and Prep Time */}
                    <View style={styles.modalInfoRow}>
                      <View style={styles.infoItem}>
                        <Icon name="currency-usd" size={20} color={colors.primary} />
                        <Text style={[styles.modalPrice, {color: colors.primary}]}>
                          {formatPrice(selectedItem.price)}
                        </Text>
                      </View>

                      {selectedItem.preparationTime && (
                        <View style={styles.infoItem}>
                          <Icon name="clock-outline" size={20} color={colors.onSurfaceVariant} />
                          <Text style={[styles.infoText, {color: colors.onSurfaceVariant}]}>
                            {selectedItem.preparationTime} min
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* Quantity Selector */}
                    <View style={styles.quantitySection}>
                      <Text style={[styles.quantityLabel, {color: colors.onSurface}]}>
                        Quantity
                      </Text>
                      <View style={styles.quantityControls}>
                        <TouchableOpacity
                          style={[styles.quantityButton, {borderColor: colors.outline}]}
                          onPress={decrementQuantity}>
                          <Icon name="minus" size={20} color={colors.onSurface} />
                        </TouchableOpacity>
                        <Text style={[styles.quantityText, {color: colors.onSurface}]}>
                          {quantity}
                        </Text>
                        <TouchableOpacity
                          style={[styles.quantityButton, {borderColor: colors.outline}]}
                          onPress={incrementQuantity}>
                          <Icon name="plus" size={20} color={colors.onSurface} />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Total Price */}
                    <View style={styles.totalSection}>
                      <Text style={[styles.totalLabel, {color: colors.onSurfaceVariant}]}>
                        Total:
                      </Text>
                      <Text style={[styles.totalPrice, {color: colors.primary}]}>
                        {formatPrice(toNumber(selectedItem.price) * quantity)}
                      </Text>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.actionButtons}>
                      <Button
                        mode="outlined"
                        onPress={handleCloseModal}
                        style={styles.actionButton}
                        labelStyle={styles.buttonLabel}>
                        Cancel
                      </Button>
                      <Button
                        mode="contained"
                        onPress={() => handleAddToCart(selectedItem, quantity)}
                        style={[styles.actionButton, styles.addToCartButton]}
                        labelStyle={styles.buttonLabel}
                        icon="cart-plus">
                        Add to Cart
                      </Button>
                    </View>
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
      </View>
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
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    paddingVertical: 8,
  },
  categoryContainer: {
    marginBottom: 8,
  },
  categoryList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryChip: {
    marginRight: 8,
  },
  chipText: {
    color: '#000',
  },
  selectedChipText: {
    color: '#fff',
  },
  menuList: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  menuCard: {
    flexDirection: 'row',
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  menuImage: {
    width: 100,
    height: 120,
    resizeMode: 'cover',
  },
  menuImagePlaceholder: {
    width: 100,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  menuName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  menuDescription: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 8,
  },
  menuFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuPrice: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  prepTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  prepTime: {
    fontSize: 12,
  },
  addButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  clearButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: SCREEN_HEIGHT * 0.85,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },
  modalImage: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  modalImagePlaceholder: {
    width: '100%',
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    padding: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: `rgba(${PRIMARY_RGB}, 0.1)`,
    marginBottom: 12,
    gap: 4,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalDescription: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  modalInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalPrice: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  infoText: {
    fontSize: 16,
  },
  quantitySection: {
    marginBottom: 20,
  },
  quantityLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  quantityButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 24,
    fontWeight: 'bold',
    minWidth: 40,
    textAlign: 'center',
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: `rgba(${PRIMARY_RGB}, 0.05)`,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '600',
  },
  totalPrice: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
  },
  addToCartButton: {
    backgroundColor: PRIMARY_COLOR,
  },
  buttonLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
});

export default MenuScreen;
