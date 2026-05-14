import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { expiryLabel, urgencyLevel } from '../lib/dateUtils';
import { URGENCY_COLORS } from '../constants/theme';

interface Props {
  days: number;
}

export function ExpiryBadge({ days }: Props) {
  const level = urgencyLevel(days);
  const colors = URGENCY_COLORS[level];
  return (
    <View style={[styles.badge, { backgroundColor: colors.bg, borderColor: colors.border }]}>
      <Text style={[styles.label, { color: colors.text }]}>{expiryLabel(days)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
