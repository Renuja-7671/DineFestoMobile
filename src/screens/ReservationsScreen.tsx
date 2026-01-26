import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  SafeAreaView,
} from 'react-native';
import {useTheme, Card, Button, Chip, FAB} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {reservationService} from '../services/reservationService';
import {Reservation} from '../types/reservation';
import {formatDate, formatTime} from '../utils/dateUtils';

type TabType = 'upcoming' | 'past';

const ReservationsScreen = () => {
  const {colors} = useTheme();
  const navigation = useNavigation();

  const [activeTab, setActiveTab] = useState<TabType>('upcoming');
  const [upcomingReservations, setUpcomingReservations] = useState<Reservation[]>([]);
  const [pastReservations, setPastReservations] = useState<Reservation[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadReservations = async () => {
    try {
      const [upcoming, past] = await Promise.all([
        reservationService.getUpcomingReservations(),
        reservationService.getPastReservations(),
      ]);
      setUpcomingReservations(upcoming);
      setPastReservations(past);
    } catch (error: any) {
      console.error('Error loading reservations:', error);
      Alert.alert('Error', error.message || 'Failed to load reservations');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReservations();
    setRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadReservations();
    }, [])
  );

  const getStatusColor = (status: Reservation['status']) => {
    switch (status) {
      case 'PENDING':
        return '#FFA726';
      case 'CONFIRMED':
        return '#66BB6A';
      case 'SEATED':
        return '#42A5F5';
      case 'COMPLETED':
        return '#9E9E9E';
      case 'CANCELLED':
        return '#EF5350';
      case 'NO_SHOW':
        return '#8D6E63';
      default:
        return '#9E9E9E';
    }
  };

  const getStatusLabel = (status: Reservation['status']) => {
    return status.replace('_', ' ');
  };

  const handleCancelReservation = (reservation: Reservation) => {
    Alert.alert(
      'Cancel Reservation',
      `Are you sure you want to cancel your reservation for ${formatDate(
        reservation.reservationTime
      )} at ${formatTime(reservation.reservationTime)}?`,
      [
        {text: 'No', style: 'cancel'},
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await reservationService.cancelReservation(reservation.reservationId);
              Alert.alert('Success', 'Reservation cancelled successfully');
              loadReservations();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to cancel reservation');
            }
          },
        },
      ]
    );
  };

  const renderReservationCard = ({item}: {item: Reservation}) => {
    const canCancel =
      activeTab === 'upcoming' &&
      ['PENDING', 'CONFIRMED'].includes(item.status) &&
      new Date(item.reservationTime) > new Date();

    return (
      <Card
        style={styles.card}
        onPress={() => {
          (navigation as any).navigate('ReservationDetail', {
            reservationId: item.reservationId,
          });
        }}>
        <Card.Content>
          <View style={styles.cardHeader}>
            <View style={styles.dateTimeContainer}>
              <View style={styles.iconRow}>
                <Icon name="calendar" size={20} color={colors.primary} />
                <Text style={[styles.dateText, {color: colors.onSurface}]}>
                  {formatDate(item.reservationTime)}
                </Text>
              </View>
              <View style={styles.iconRow}>
                <Icon name="clock-outline" size={20} color={colors.primary} />
                <Text style={[styles.timeText, {color: colors.onSurface}]}>
                  {formatTime(item.reservationTime)}
                </Text>
              </View>
            </View>
            <Chip
              mode="flat"
              style={{backgroundColor: getStatusColor(item.status) + '20'}}
              textStyle={{color: getStatusColor(item.status)}}>
              {getStatusLabel(item.status)}
            </Chip>
          </View>

          <View style={styles.detailsRow}>
            <Icon name="account-group" size={18} color={colors.onSurfaceVariant} />
            <Text style={[styles.guestsText, {color: colors.onSurfaceVariant}]}>
              {item.guestCount} {item.guestCount === 1 ? 'Guest' : 'Guests'}
            </Text>
          </View>

          {item.tableNumber && (
            <View style={styles.detailsRow}>
              <Icon name="table-chair" size={18} color={colors.onSurfaceVariant} />
              <Text style={[styles.tableText, {color: colors.onSurfaceVariant}]}>
                Table {item.tableNumber}
              </Text>
            </View>
          )}

          {canCancel && (
            <Button
              mode="outlined"
              onPress={() => handleCancelReservation(item)}
              style={styles.cancelButton}
              textColor="#EF5350"
              icon="close-circle">
              Cancel Reservation
            </Button>
          )}
        </Card.Content>
      </Card>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Icon
        name={activeTab === 'upcoming' ? 'calendar-blank' : 'history'}
        size={80}
        color={colors.onSurfaceDisabled}
      />
      <Text style={[styles.emptyTitle, {color: colors.onSurface}]}>
        {activeTab === 'upcoming' ? 'No Upcoming Reservations' : 'No Past Reservations'}
      </Text>
      <Text style={[styles.emptyMessage, {color: colors.onSurfaceVariant}]}>
        {activeTab === 'upcoming'
          ? 'Make a reservation to secure your table'
          : 'Your completed reservations will appear here'}
      </Text>
      {activeTab === 'upcoming' && (
        <Button
          mode="contained"
          onPress={() => navigation.navigate('MakeReservation' as never)}
          style={styles.makeReservationButton}
          icon="plus">
          Make a Reservation
        </Button>
      )}
    </View>
  );

  const reservations = activeTab === 'upcoming' ? upcomingReservations : pastReservations;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.container, {backgroundColor: colors.background}]}>
        {/* Header */}
        <View style={[styles.header, {backgroundColor: colors.surface}]}>
          <Text style={[styles.headerTitle, {color: colors.onSurface}]}>Reservations</Text>
        </View>

        {/* Tabs */}
        <View style={[styles.tabContainer, {backgroundColor: colors.surface}]}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'upcoming' && styles.activeTab,
              activeTab === 'upcoming' && {borderBottomColor: colors.primary},
            ]}
            onPress={() => setActiveTab('upcoming')}>
            <Text
              style={[
                styles.tabText,
                {color: activeTab === 'upcoming' ? colors.primary : colors.onSurfaceVariant},
              ]}>
              Upcoming
            </Text>
            {upcomingReservations.length > 0 && (
              <View style={[styles.badge, {backgroundColor: colors.primary}]}>
                <Text style={styles.badgeText}>{upcomingReservations.length}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'past' && styles.activeTab,
              activeTab === 'past' && {borderBottomColor: colors.primary},
            ]}
            onPress={() => setActiveTab('past')}>
            <Text
              style={[
                styles.tabText,
                {color: activeTab === 'past' ? colors.primary : colors.onSurfaceVariant},
              ]}>
              Past
            </Text>
          </TouchableOpacity>
        </View>

        {/* List */}
        <FlatList
          data={reservations}
          renderItem={renderReservationCard}
          keyExtractor={item => item.reservationId.toString()}
          contentContainerStyle={[
            styles.listContainer,
            reservations.length === 0 && styles.emptyListContainer,
          ]}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
          }
        />

        {/* FAB */}
        {activeTab === 'upcoming' && (
          <FAB
            icon="plus"
            style={[styles.fab, {backgroundColor: colors.primary}]}
            onPress={() => navigation.navigate('MakeReservation' as never)}
            label="New Reservation"
          />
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
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  tabContainer: {
    flexDirection: 'row',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  activeTab: {
    borderBottomWidth: 3,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 16,
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  dateTimeContainer: {
    flex: 1,
    gap: 4,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
  },
  timeText: {
    fontSize: 15,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  guestsText: {
    fontSize: 14,
  },
  tableText: {
    fontSize: 14,
  },
  specialRequestsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  specialRequestsText: {
    flex: 1,
    fontSize: 13,
    fontStyle: 'italic',
  },
  cancelButton: {
    marginTop: 12,
    borderColor: '#EF5350',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  makeReservationButton: {
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
});

export default ReservationsScreen;
