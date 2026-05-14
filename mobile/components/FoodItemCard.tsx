import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ExpiryBadge } from './ExpiryBadge';
import { COLORS, URGENCY_COLORS } from '../constants/theme';
import { urgencyLevel } from '../lib/dateUtils';
import type { FoodItem } from '../lib/api';

interface Props {
  item: FoodItem;
}

export function FoodItemCard({ item }: Props) {
  const router = useRouter();
  const level = urgencyLevel(item.days_until_expiry);
  const borderColor = URGENCY_COLORS[level].border;

  return (
    <TouchableOpacity
      style={[styles.card, { borderLeftColor: borderColor }]}
      onPress={() => router.push(`/item/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.row}>
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} style={styles.image} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderText}>?</Text>
          </View>
        )}
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          {item.brand && <Text style={styles.brand}>{item.brand}</Text>}
          <View style={styles.footer}>
            <ExpiryBadge days={item.days_until_expiry} />
            {item.quantity > 1 && (
              <Text style={styles.qty}>x{item.quantity}</Text>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 10,
    marginHorizontal: 16,
    marginVertical: 5,
    padding: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  image: {
    width: 52,
    height: 52,
    borderRadius: 8,
    backgroundColor: COLORS.border,
  },
  imagePlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 8,
    backgroundColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: {
    fontSize: 22,
    color: COLORS.textMuted,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  brand: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  qty: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
});
