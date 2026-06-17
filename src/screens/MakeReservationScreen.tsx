import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Platform,
  SafeAreaView,
  Modal,
} from 'react-native';
import {useTheme, Button, TextInput, SegmentedButtons} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {useStripe} from '@stripe/stripe-react-native';
import {reservationService} from '../services/reservationService';
import {formatDate, formatTime, toISOString} from '../utils/dateUtils';
import {formatPrice} from '../utils/priceUtils';

const MakeReservationScreen = () => {
  const {colors} = useTheme();
  const navigation = useNavigation();
  const {initPaymentSheet, presentPaymentSheet} = useStripe();

  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [numberOfGuests, setNumberOfGuests] = useState('2');
  const [durationMinutes, setDurationMinutes] = useState(120);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [availableTables, setAvailableTables] = useState<number[]>([]);
  const [loadingTables, setLoadingTables] = useState(false);
  const [tablesLoaded, setTablesLoaded] = useState(false);
  const [config, setConfig] = useState({
    totalTables: 20,
    maxGuestsPerTable: 6,
    amountPerGuest: 1000,
    durationOptionsMinutes: [60, 90, 120, 150, 180],
  });
  const [specialRequests, setSpecialRequests] = useState('');
  const [mealPeriod, setMealPeriod] = useState('dinner');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const minDate = new Date();
  const maxDate = new Date();
  maxDate.setMonth(maxDate.getMonth() + 3);

  useEffect(() => {
    reservationService.getReservationConfig().then(setConfig).catch(console.error);
  }, []);

  const formatDurationLabel = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = minutes / 60;
    return Number.isInteger(hours) ? `${hours}h` : `${hours}h`;
  };

  const resetTableSelection = () => {
    setTablesLoaded(false);
    setAvailableTables([]);
    setSelectedTable(null);
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      // Android dialog auto-dismisses; always close picker state
      setShowDatePicker(false);
    }
    // On iOS we keep showDatePicker=true until the user taps "Done"
    if (selectedDate) {
      setDate(selectedDate);
      resetTableSelection();
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    if (selectedTime) {
      setTime(selectedTime);
      resetTableSelection();
    }
  };

  const setQuickTime = (period: string) => {
    const newTime = new Date();

    switch (period) {
      case 'breakfast':
        newTime.setHours(8, 0, 0, 0);
        break;
      case 'lunch':
        newTime.setHours(12, 30, 0, 0);
        break;
      case 'afternoon':
        newTime.setHours(15, 0, 0, 0);
        break;
      case 'dinner':
        newTime.setHours(19, 0, 0, 0);
        break;
      case 'late':
        newTime.setHours(21, 0, 0, 0);
        break;
    }

    setTime(newTime);
    setMealPeriod(period);
  };

  const combineDateTime = (): Date => {
    const combined = new Date(date);
    combined.setHours(time.getHours());
    combined.setMinutes(time.getMinutes());
    combined.setSeconds(0);
    combined.setMilliseconds(0);
    return combined;
  };

  const validateForm = (): boolean => {
    const guests = parseInt(numberOfGuests, 10);
    if (isNaN(guests) || guests < 1 || guests > config.maxGuestsPerTable) {
      Alert.alert(
        'Invalid Input',
        `Please enter a valid number of guests (1-${config.maxGuestsPerTable} per table)`
      );
      return false;
    }

    if (!selectedTable) {
      Alert.alert('Select Table', 'Please load and select an available table');
      return false;
    }

    const reservationDateTime = combineDateTime();
    const now = new Date();

    if (reservationDateTime <= now) {
      Alert.alert('Invalid Date/Time', 'Please select a future date and time');
      return false;
    }

    // Check if reservation is within business hours (6 AM - 10 PM)
    const hour = reservationDateTime.getHours();
    if (hour < 6 || hour >= 22) {
      Alert.alert(
        'Outside Business Hours',
        'Please select a time between 6:00 AM and 10:00 PM'
      );
      return false;
    }

    return true;
  };

  const loadAvailableTables = async () => {
    const guests = parseInt(numberOfGuests, 10);
    if (isNaN(guests) || guests < 1 || guests > config.maxGuestsPerTable) {
      Alert.alert('Invalid Guests', `Enter 1-${config.maxGuestsPerTable} guests first`);
      return;
    }

    const reservationDateTime = combineDateTime();
    if (reservationDateTime <= new Date()) {
      Alert.alert('Invalid Date/Time', 'Please select a future date and time');
      return;
    }

    try {
      setLoadingTables(true);
      resetTableSelection();
      const result = await reservationService.getAvailableTables(
        toISOString(reservationDateTime),
        durationMinutes
      );
      setAvailableTables(result.availableTables);
      setTablesLoaded(true);
      if (result.availableTables.length === 0) {
        Alert.alert('No Tables Available', 'Try a different date, time, or duration.');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load available tables');
    } finally {
      setLoadingTables(false);
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);
      const reservationDateTime = combineDateTime();

      const reservationPayload = {
        reservationTime: toISOString(reservationDateTime),
        numberOfGuests: parseInt(numberOfGuests, 10),
        durationMinutes,
        tableNumber: selectedTable,
      };

      // Step 1: Create payment intent for 50% advance payment
      const paymentSetup = await reservationService.createReservationPaymentIntent(
        reservationPayload
      );

      // Step 2: Initialize payment sheet
      const {error: initError} = await initPaymentSheet({
        merchantDisplayName: 'DineFesto Restaurant',
        paymentIntentClientSecret: paymentSetup.clientSecret,
        defaultBillingDetails: {
          name: 'Customer',
        },
        returnURL: 'dinefesto://payment-complete',
      });

      if (initError) {
        Alert.alert('Payment Error', `Failed to initialize payment: ${initError.message}`);
        return;
      }

      // Step 3: Present payment sheet
      const {error: paymentError} = await presentPaymentSheet();

      if (paymentError) {
        if (paymentError.code === 'Canceled') {
          return;
        }

        Alert.alert('Payment Failed', paymentError.message);
        return;
      }

      // Step 4: Confirm successful payment and create reservation
      await reservationService.confirmReservationWithPayment(
        paymentSetup.paymentIntentId,
        reservationPayload
      );

      Alert.alert(
        'Reservation Created!',
        `Your reservation is created. Paid online now: ${formatPrice(
          paymentSetup.onlinePaymentAmount
        )}. Remaining at the restaurant: ${formatPrice(paymentSetup.remainingAmount)}.`,
        [
          {
            text: 'View Reservations',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      console.error('Error creating reservation:', error);

      const backendErrorCode = error?.code || error?.data?.code;
      const backendMessage = error?.data?.message || error?.message;

      if (backendErrorCode === 'amount_too_small') {
        Alert.alert(
          'Minimum Payment Amount',
          backendMessage ||
            'The advance payment amount is below Stripe minimum for LKR. Please adjust your reservation and try again.'
        );
        return;
      }

      Alert.alert(
        'Reservation Failed',
        backendMessage || error.message || 'Failed to create reservation. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.container, {backgroundColor: colors.background}]}>
        {/* Header */}
        <View style={[styles.header, {backgroundColor: colors.surface}]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Icon name="arrow-left" size={24} color={colors.onSurface} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, {color: colors.onSurface}]}>
            Make a Reservation
          </Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {/* Date Selection */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, {color: colors.onSurface}]}>Select Date</Text>
            <TouchableOpacity
              style={[styles.dateTimeButton, {backgroundColor: colors.surface}]}
              onPress={() => setShowDatePicker(true)}>
              <Icon name="calendar" size={24} color={colors.primary} />
              <Text style={[styles.dateTimeText, {color: colors.onSurface}]}>
                {formatDate(date)}
              </Text>
              <Icon name="chevron-down" size={24} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          </View>

          {/* Time Selection */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, {color: colors.onSurface}]}>Select Time</Text>

            {/* Quick Time Selection */}
            <SegmentedButtons
              value={mealPeriod}
              onValueChange={setQuickTime}
              buttons={[
                {value: 'breakfast', label: 'Breakfast', icon: 'coffee-outline'},
                {value: 'lunch', label: 'Lunch', icon: 'food'},
                {value: 'dinner', label: 'Dinner', icon: 'silverware-fork-knife'},
                {value: 'late', label: 'Late', icon: 'moon-waning-crescent'},
              ]}
              style={styles.segmentedButtons}
            />

            <TouchableOpacity
              style={[styles.dateTimeButton, {backgroundColor: colors.surface}]}
              onPress={() => setShowTimePicker(true)}>
              <Icon name="clock-outline" size={24} color={colors.primary} />
              <Text style={[styles.dateTimeText, {color: colors.onSurface}]}>
                {formatTime(time)}
              </Text>
              <Icon name="chevron-down" size={24} color={colors.onSurfaceVariant} />
            </TouchableOpacity>

            <Text style={[styles.helperText, {color: colors.onSurfaceVariant}]}>
              Business hours: 6:00 AM - 10:00 PM
            </Text>
          </View>

          {/* Duration Selection */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, {color: colors.onSurface}]}>Duration</Text>
            <SegmentedButtons
              value={String(durationMinutes)}
              onValueChange={value => {
                setDurationMinutes(parseInt(value, 10));
                resetTableSelection();
              }}
              buttons={config.durationOptionsMinutes.map(mins => ({
                value: String(mins),
                label: formatDurationLabel(mins),
              }))}
              style={styles.segmentedButtons}
            />
          </View>

          {/* Number of Guests */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, {color: colors.onSurface}]}>
              Number of Guests
            </Text>
            <View style={styles.guestCounter}>
              <TouchableOpacity
                style={[styles.counterButton, {backgroundColor: colors.surface}]}
                onPress={() => {
                  const current = parseInt(numberOfGuests, 10) || 2;
                  if (current > 1) {
                    setNumberOfGuests((current - 1).toString());
                    resetTableSelection();
                  }
                }}>
                <Icon name="minus" size={24} color={colors.primary} />
              </TouchableOpacity>

              <TextInput
                mode="outlined"
                value={numberOfGuests}
                onChangeText={text => {
                  setNumberOfGuests(text);
                  resetTableSelection();
                }}
                keyboardType="number-pad"
                style={styles.guestInput}
                textAlign="center"
                maxLength={2}
              />

              <TouchableOpacity
                style={[styles.counterButton, {backgroundColor: colors.surface}]}
                onPress={() => {
                  const current = parseInt(numberOfGuests, 10) || 2;
                  if (current < config.maxGuestsPerTable) {
                    setNumberOfGuests((current + 1).toString());
                    resetTableSelection();
                  }
                }}>
                <Icon name="plus" size={24} color={colors.primary} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.helperText, {color: colors.onSurfaceVariant}]}>
              Maximum {config.maxGuestsPerTable} guests per table ({config.totalTables} tables total)
            </Text>
          </View>

          {/* Available Tables */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, {color: colors.onSurface}]}>Select Table</Text>
            <Button
              mode="outlined"
              onPress={loadAvailableTables}
              loading={loadingTables}
              disabled={loadingTables}
              icon="table-furniture"
              style={{marginBottom: 12}}>
              Load Available Tables
            </Button>
            {tablesLoaded && (
              <>
                {availableTables.length === 0 ? (
                  <Text style={[styles.helperText, {color: colors.error}]}>
                    No tables available for this slot
                  </Text>
                ) : (
                  <View style={styles.tableGrid}>
                    {availableTables.map(table => (
                      <TouchableOpacity
                        key={table}
                        style={[
                          styles.tableButton,
                          {
                            backgroundColor:
                              selectedTable === table ? colors.primary : colors.surface,
                            borderColor: colors.primary,
                          },
                        ]}
                        onPress={() => setSelectedTable(table)}>
                        <Text
                          style={{
                            color: selectedTable === table ? colors.onPrimary : colors.onSurface,
                            fontWeight: '600',
                          }}>
                          {table}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </>
            )}
          </View>

          {/* Special Requests */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, {color: colors.onSurface}]}>
              Special Requests (Optional)
            </Text>
            <TextInput
              mode="outlined"
              value={specialRequests}
              onChangeText={setSpecialRequests}
              placeholder="E.g., Window seat, high chair, allergies..."
              multiline
              numberOfLines={4}
              style={styles.specialRequestsInput}
              maxLength={500}
            />
            <Text style={[styles.characterCount, {color: colors.onSurfaceVariant}]}>
              {specialRequests.length}/500
            </Text>
          </View>

          {/* Summary */}
          <View style={[styles.summaryCard, {backgroundColor: colors.primaryContainer}]}> 
            <Icon
              name="information-outline"
              size={20}
              color={colors.onPrimaryContainer}
              style={styles.summaryIcon}
            />
            <View style={styles.summaryContent}>
              <Text style={[styles.summaryTitle, {color: colors.onPrimaryContainer}]}>
                Reservation Summary
              </Text>
              <Text style={[styles.summaryText, {color: colors.onPrimaryContainer}]}>
                {formatDate(combineDateTime())} at {formatTime(combineDateTime())}
              </Text>
              <Text style={[styles.summaryText, {color: colors.onPrimaryContainer}]}>
                Party of {numberOfGuests} · {formatDurationLabel(durationMinutes)}
              </Text>
              {selectedTable && (
                <Text style={[styles.summaryText, {color: colors.onPrimaryContainer}]}>
                  Table {selectedTable}
                </Text>
              )}
              <Text style={[styles.summaryText, {color: colors.onPrimaryContainer}]}> 
                50% paid online now, 50% paid at the restaurant
              </Text>
            </View>
          </View>

          {/* Submit Button */}
          <Button
            mode="contained"
            onPress={handleSubmit}
            loading={isSubmitting}
            disabled={isSubmitting}
            style={styles.submitButton}
            contentStyle={styles.submitButtonContent}
            icon="check-circle">
            {isSubmitting ? 'Creating Reservation...' : 'Confirm Reservation'}
          </Button>

          <Text style={[styles.noteText, {color: colors.onSurfaceVariant}]}> 
            Note: A 50% advance payment is required to confirm the reservation.
          </Text>
        </ScrollView>

        {/* Date Picker */}
        {Platform.OS === 'ios' ? (
          <Modal
            visible={showDatePicker}
            transparent
            animationType="slide"
            onRequestClose={() => setShowDatePicker(false)}>
            <View style={styles.pickerModalOverlay}>
              <View style={[styles.pickerModalContent, {backgroundColor: colors.surface}]}>
                <View style={styles.pickerModalHeader}>
                  <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                    <Text style={[styles.pickerDoneText, {color: colors.primary}]}>Done</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={date}
                  mode="date"
                  display="spinner"
                  onChange={handleDateChange}
                  minimumDate={minDate}
                  maximumDate={maxDate}
                  style={styles.iosPicker}
                />
              </View>
            </View>
          </Modal>
        ) : (
          showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={handleDateChange}
              minimumDate={minDate}
              maximumDate={maxDate}
            />
          )
        )}

        {/* Time Picker */}
        {Platform.OS === 'ios' ? (
          <Modal
            visible={showTimePicker}
            transparent
            animationType="slide"
            onRequestClose={() => setShowTimePicker(false)}>
            <View style={styles.pickerModalOverlay}>
              <View style={[styles.pickerModalContent, {backgroundColor: colors.surface}]}>
                <View style={styles.pickerModalHeader}>
                  <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                    <Text style={[styles.pickerDoneText, {color: colors.primary}]}>Done</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={time}
                  mode="time"
                  display="spinner"
                  onChange={handleTimeChange}
                  minuteInterval={15}
                  style={styles.iosPicker}
                />
              </View>
            </View>
          </Modal>
        ) : (
          showTimePicker && (
            <DateTimePicker
              value={time}
              mode="time"
              display="default"
              onChange={handleTimeChange}
              minuteInterval={15}
            />
          )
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  dateTimeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  dateTimeText: {
    flex: 1,
    fontSize: 16,
  },
  helperText: {
    fontSize: 12,
    marginTop: 8,
  },
  segmentedButtons: {
    marginBottom: 12,
  },
  guestCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  counterButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  guestInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
  },
  specialRequestsInput: {
    fontSize: 14,
  },
  characterCount: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 4,
  },
  summaryCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  summaryIcon: {
    marginTop: 2,
  },
  summaryContent: {
    flex: 1,
    marginLeft: 12,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  summaryText: {
    fontSize: 13,
    marginBottom: 2,
  },
  submitButton: {
    marginBottom: 16,
  },
  submitButtonContent: {
    paddingVertical: 8,
  },
  noteText: {
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: 24,
  },
  pickerModalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  pickerModalContent: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 24,
  },
  pickerModalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
  },
  pickerDoneText: {
    fontSize: 17,
    fontWeight: '600',
  },
  iosPicker: {
    width: '100%',
  },
  tableGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tableButton: {
    width: 52,
    height: 52,
    borderRadius: 8,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default MakeReservationScreen;
