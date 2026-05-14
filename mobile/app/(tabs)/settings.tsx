import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { api } from '../../lib/api';
import { getLeadDays, setLeadDays } from '../../hooks/useNotifications';
import { COLORS } from '../../constants/theme';

const LEAD_OPTIONS = [1, 3, 7];

export default function SettingsScreen() {
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 3]);

  useEffect(() => {
    getLeadDays().then(setSelectedDays);
  }, []);

  const toggleDay = async (day: number) => {
    const next = selectedDays.includes(day)
      ? selectedDays.filter((d) => d !== day)
      : [...selectedDays, day].sort((a, b) => a - b);
    setSelectedDays(next);
    await setLeadDays(next);
  };

  const clearExpired = async () => {
    Alert.alert(
      'Clear expired items',
      'Remove all items that have already expired?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              const { data } = await api.get('/api/v1/items?expired=true');
              const expired = data.filter((i: { days_until_expiry: number }) => i.days_until_expiry < 0);
              await Promise.all(expired.map((i: { id: number }) => api.delete(`/api/v1/items/${i.id}`)));
              Alert.alert('Done', `Removed ${expired.length} expired item(s).`);
            } catch {
              Alert.alert('Error', 'Failed to clear expired items.');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Notification Lead Times</Text>
      <Text style={styles.sectionSubtitle}>
        Get notified this many days before an item expires.
      </Text>
      {LEAD_OPTIONS.map((day) => (
        <View key={day} style={styles.row}>
          <Text style={styles.rowLabel}>{day} day{day !== 1 ? 's' : ''} before</Text>
          <Switch
            value={selectedDays.includes(day)}
            onValueChange={() => toggleDay(day)}
            trackColor={{ true: COLORS.primary }}
          />
        </View>
      ))}

      <View style={styles.divider} />

      <TouchableOpacity style={styles.dangerBtn} onPress={clearExpired}>
        <Text style={styles.dangerBtnText}>Clear All Expired Items</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  sectionTitle:     { fontSize: 17, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  sectionSubtitle:  { fontSize: 13, color: COLORS.textMuted, marginBottom: 16 },
  row:              { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  rowLabel:         { fontSize: 15, color: COLORS.text },
  divider:          { height: 1, backgroundColor: COLORS.border, marginVertical: 24 },
  dangerBtn:        { backgroundColor: '#FFEBEE', borderWidth: 1, borderColor: '#FFCDD2', borderRadius: 10, padding: 14, alignItems: 'center' },
  dangerBtnText:    { color: COLORS.danger, fontWeight: '600', fontSize: 15 },
});
