import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';
import {useTheme, Card, Button, Divider} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {reservationService} from '../services/reservationService';
import {Reservation} from '../types/reservation';
import {formatDate, formatTime, getRelativeTime} from '../utils/dateUtils';
import {formatPrice} from '../utils/priceUtils';

type RouteParams = {
  ReservationDetail: {
    reservationId: number;
  };
};

const ReservationDetailScreen = () => {
  const {colors} = useTheme();
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RouteParams, 'ReservationDetail'>>();
  const {reservationId} = route.params;

  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(true);

  const loadReservation = async () => {
    try {
      setLoading(true);
      const data = await reservationService.getReservationById(reservationId);
      setReservation(data);
    } catch (error: any) {
      console.error('Error loading reservation:', error);
      Alert.alert('Error', error.message || 'Failed to load reservation');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reservationId]);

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

  const getStatusIcon = (status: Reservation['status']) => {
    switch (status) {
      case 'PENDING':
        return 'clock-outline';
      case 'CONFIRMED':
        return 'check-circle';
      case 'SEATED':
        return 'seat';
      case 'COMPLETED':
        return 'check-all';
      case 'CANCELLED':
        return 'close-circle';
      case 'NO_SHOW':
        return 'alert-circle';
      default:
        return 'information';
    }
  };

  const handleCancelReservation = () => {
    if (!reservation) return;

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
              Alert.alert(
                'Reservation Cancelled',
                'Your reservation has been cancelled successfully.',
                [{text: 'OK', onPress: () => navigation.goBack()}]
              );
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to cancel reservation');
            }
          },
        },
      ]
    );
  };

  if (loading || !reservation) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.container, {backgroundColor: colors.background}]}>
          <View style={[styles.header, {backgroundColor: colors.surface}]}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Icon name="arrow-left" size={24} color={colors.onSurface} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, {color: colors.onSurface}]}>
              Reservation Details
            </Text>
            <View style={styles.placeholder} />
          </View>
          <View style={styles.loadingContainer}>
            <Text style={[styles.loadingText, {color: colors.onSurfaceVariant}]}>
              Loading...
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const canCancel =
    ['PENDING', 'CONFIRMED'].includes(reservation.status) &&
    new Date(reservation.reservationTime) > new Date();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.container, {backgroundColor: colors.background}]}>
        {/* Header */}
        <View style={[styles.header, {backgroundColor: colors.surface}]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Icon name="arrow-left" size={24} color={colors.onSurface} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, {color: colors.onSurface}]}>
            Reservation Details
          </Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {/* Status Card */}
          <Card style={[styles.statusCard, {backgroundColor: getStatusColor(reservation.status) + '10'}]}>
            <Card.Content style={styles.statusContent}>
              <Icon
                name={getStatusIcon(reservation.status)}
                size={48}
                color={getStatusColor(reservation.status)}
              />
              <View style={styles.statusTextContainer}>
                <Text style={[styles.statusLabel, {color: colors.onSurfaceVariant}]}>
                  Status
                </Text>
                <Text style={[styles.statusValue, {color: getStatusColor(reservation.status)}]}>
                  {reservation.status.replace('_', ' ')}
                </Text>
                {reservation.status === 'PENDING' && (
                  <Text style={[styles.statusHint, {color: colors.onSurfaceVariant}]}>
                    Awaiting confirmation
                  </Text>
                )}
                {reservation.status === 'CONFIRMED' && (
                  <Text style={[styles.statusHint, {color: getStatusColor(reservation.status)}]}>
                    Your table is reserved!
                  </Text>
                )}
              </View>
            </Card.Content>
          </Card>

          {/* Date & Time */}
          <Card style={styles.card}>
            <Card.Content>
              <Text style={[styles.cardTitle, {color: colors.onSurface}]}>
                Date & Time
              </Text>
              <Divider style={styles.divider} />

              <View style={styles.infoRow}>
                <Icon name="calendar" size={24} color={colors.primary} />
                <View style={styles.infoText}>
                  <Text style={[styles.infoLabel, {color: colors.onSurfaceVariant}]}>
                    Date
                  </Text>
                  <Text style={[styles.infoValue, {color: colors.onSurface}]}>
                    {formatDate(reservation.reservationTime)}
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Icon name="clock-outline" size={24} color={colors.primary} />
                <View style={styles.infoText}>
                  <Text style={[styles.infoLabel, {color: colors.onSurfaceVariant}]}>
                    Time
                  </Text>
                  <Text style={[styles.infoValue, {color: colors.onSurface}]}>
                    {formatTime(reservation.reservationTime)}
                  </Text>
                  <Text style={[styles.relativeTime, {color: colors.onSurfaceVariant}]}>
                    {getRelativeTime(reservation.reservationTime)}
                  </Text>
                </View>
              </View>

              {reservation.durationMinutes && (
                <View style={styles.infoRow}>
                  <Icon name="timer-outline" size={24} color={colors.primary} />
                  <View style={styles.infoText}>
                    <Text style={[styles.infoLabel, {color: colors.onSurfaceVariant}]}>
                      Duration
                    </Text>
                    <Text style={[styles.infoValue, {color: colors.onSurface}]}>
                      {reservation.durationMinutes >= 60
                        ? `${reservation.durationMinutes / 60} hour(s)`
                        : `${reservation.durationMinutes} min`}
                    </Text>
                  </View>
                </View>
              )}
            </Card.Content>
          </Card>

          {/* Party Details */}
          <Card style={styles.card}>
            <Card.Content>
              <Text style={[styles.cardTitle, {color: colors.onSurface}]}>
                Party Details
              </Text>
              <Divider style={styles.divider} />

              <View style={styles.infoRow}>
                <Icon name="account-group" size={24} color={colors.primary} />
              <View style={styles.infoText}>
                <Text style={[styles.infoLabel, {color: colors.onSurfaceVariant}]}>
                  Number of Guests
                </Text>
                <Text style={[styles.infoValue, {color: colors.onSurface}]}>
                  {reservation.guestCount}{' '}
                  {reservation.guestCount === 1 ? 'Guest' : 'Guests'}
                </Text>
              </View>
            </View>              {reservation.tableNumber && (
                <View style={styles.infoRow}>
                  <Icon name="table-chair" size={24} color={colors.primary} />
                  <View style={styles.infoText}>
                    <Text style={[styles.infoLabel, {color: colors.onSurfaceVariant}]}>
                      Table Assignment
                    </Text>
                    <Text style={[styles.infoValue, {color: colors.onSurface}]}>
                      Table {reservation.tableNumber}
                    </Text>
                  </View>
                </View>
              )}
            </Card.Content>
          </Card>

          {/* Reservation Info */}
          <Card style={styles.card}>
            <Card.Content>
              <Text style={[styles.cardTitle, {color: colors.onSurface}]}> 
                Reservation Information
              </Text>
              <Divider style={styles.divider} />

              <View style={styles.metaRow}>
                <Text style={[styles.metaLabel, {color: colors.onSurfaceVariant}]}>
                  Reservation ID
                </Text>
                <Text style={[styles.metaValue, {color: colors.onSurface}]}> 
                  #{reservation.reservationId}
                </Text>
              </View>

              {!!reservation.reservationAmount && (
                <>
                  <View style={styles.metaRow}>
                    <Text style={[styles.metaLabel, {color: colors.onSurfaceVariant}]}> 
                      Total Reservation Amount
                    </Text>
                    <Text style={[styles.metaValue, {color: colors.onSurface}]}> 
                      {formatPrice(reservation.reservationAmount)}
                    </Text>
                  </View>

                  <View style={styles.metaRow}>
                    <Text style={[styles.metaLabel, {color: colors.onSurfaceVariant}]}> 
                      Paid Online (50%)
                    </Text>
                    <Text style={[styles.metaValue, {color: colors.onSurface}]}> 
                      {formatPrice(reservation.onlinePaidAmount || 0)}
                    </Text>
                  </View>

                  <View style={styles.metaRow}>
                    <Text style={[styles.metaLabel, {color: colors.onSurfaceVariant}]}> 
                      Pay at Restaurant
                    </Text>
                    <Text style={[styles.metaValue, {color: colors.onSurface}]}> 
                      {formatPrice(reservation.remainingAmount || 0)}
                    </Text>
                  </View>

                  <View style={styles.metaRow}>
                    <Text style={[styles.metaLabel, {color: colors.onSurfaceVariant}]}> 
                      Payment Status
                    </Text>
                    <Text style={[styles.metaValue, {color: colors.onSurface}]}> 
                      {reservation.paymentStatus || 'PENDING'}
                    </Text>
                  </View>
                </>
              )}
            </Card.Content>
          </Card>

          {/* Actions */}
          {canCancel && (
            <Button
              mode="outlined"
              onPress={handleCancelReservation}
              style={styles.cancelButton}
              textColor="#EF5350"
              icon="close-circle">
              Cancel Reservation
            </Button>
          )}

          <View style={styles.bottomSpacing} />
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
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
    fontSize: 20,
    fontWeight: '600',
  },
  placeholder: {
    width: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  statusCard: {
    marginBottom: 16,
    elevation: 2,
  },
  statusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  statusTextContainer: {
    flex: 1,
  },
  statusLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  statusValue: {
    fontSize: 20,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  statusHint: {
    fontSize: 12,
    marginTop: 4,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  divider: {
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: 16,
  },
  infoText: {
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
  relativeTime: {
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic',
  },
  specialRequestsContainer: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  specialRequestsText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  metaLabel: {
    fontSize: 14,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  cancelButton: {
    borderColor: '#EF5350',
    marginBottom: 16,
  },
  bottomSpacing: {
    height: 24,
  },
});

export default ReservationDetailScreen;
