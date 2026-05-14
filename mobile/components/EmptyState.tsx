import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS } from '../constants/theme';

export function EmptyState() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🥫</Text>
      <Text style={styles.title}>No items tracked</Text>
      <Text style={styles.subtitle}>Scan a barcode or add an item manually to get started.</Text>
      <TouchableOpacity style={styles.button} onPress={() => router.push('/(tabs)/scan')}>
        <Text style={styles.buttonText}>Scan a barcode</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  emoji: { fontSize: 56 },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  subtitle: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', lineHeight: 20 },
  button: {
    marginTop: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
