import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Platform,
  SafeAreaView,
} from 'react-native';
import {useTheme, Button, TextInput, SegmentedButtons} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {reservationService} from '../services/reservationService';
import {formatDate, formatTime, toISOString} from '../utils/dateUtils';

const MakeReservationScreen = () => {
  const {colors} = useTheme();
  const navigation = useNavigation();

  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [numberOfGuests, setNumberOfGuests] = useState('2');
  const [specialRequests, setSpecialRequests] = useState('');
  const [mealPeriod, setMealPeriod] = useState('dinner');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const minDate = new Date();
  const maxDate = new Date();
  maxDate.setMonth(maxDate.getMonth() + 3); // Allow booking up to 3 months ahead

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      setTime(selectedTime);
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
    if (isNaN(guests) || guests < 1 || guests > 20) {
      Alert.alert('Invalid Input', 'Please enter a valid number of guests (1-20)');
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

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);
      const reservationDateTime = combineDateTime();

      await reservationService.createReservation({
        reservationTime: toISOString(reservationDateTime),
        numberOfGuests: parseInt(numberOfGuests, 10),
      });

      Alert.alert(
        'Reservation Created!',
        'Your reservation request has been submitted. You will receive a confirmation shortly.',
        [
          {
            text: 'View Reservations',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      console.error('Error creating reservation:', error);
      Alert.alert(
        'Reservation Failed',
        error.message || 'Failed to create reservation. Please try again.'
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
              Business hours: 10:00 AM - 11:00 PM
            </Text>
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
                  if (current > 1) setNumberOfGuests((current - 1).toString());
                }}>
                <Icon name="minus" size={24} color={colors.primary} />
              </TouchableOpacity>

              <TextInput
                mode="outlined"
                value={numberOfGuests}
                onChangeText={setNumberOfGuests}
                keyboardType="number-pad"
                style={styles.guestInput}
                textAlign="center"
                maxLength={2}
              />

              <TouchableOpacity
                style={[styles.counterButton, {backgroundColor: colors.surface}]}
                onPress={() => {
                  const current = parseInt(numberOfGuests, 10) || 2;
                  if (current < 20) setNumberOfGuests((current + 1).toString());
                }}>
                <Icon name="plus" size={24} color={colors.primary} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.helperText, {color: colors.onSurfaceVariant}]}>
              Maximum 20 guests per reservation
            </Text>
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
                Party of {numberOfGuests}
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
            Note: Your reservation will be confirmed by the restaurant within a few minutes.
          </Text>
        </ScrollView>

        {/* Date Picker */}
        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateChange}
            minimumDate={minDate}
            maximumDate={maxDate}
          />
        )}

        {/* Time Picker */}
        {showTimePicker && (
          <DateTimePicker
            value={time}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleTimeChange}
            minuteInterval={15}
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
});

export default MakeReservationScreen;
