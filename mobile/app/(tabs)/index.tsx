import React, { useCallback, useEffect, useMemo } from 'react';
import {
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { FoodItemCard } from '../../components/FoodItemCard';
import { EmptyState } from '../../components/EmptyState';
import { useFoodItems } from '../../hooks/useFoodItems';
import { urgencyLevel } from '../../lib/dateUtils';
import { COLORS } from '../../constants/theme';
import type { FoodItem } from '../../lib/api';

const SECTION_ORDER = ['expired', 'soon', 'ok'] as const;
const SECTION_LABELS: Record<string, string> = {
  expired: 'Expired',
  soon: 'Expiring Soon',
  ok: 'Fresh',
};

export default function HomeScreen() {
  const router = useRouter();
  const { items, loading, fetchItems } = useFoodItems();

  useEffect(() => { fetchItems(); }, []);
  useFocusEffect(useCallback(() => { fetchItems(); }, [fetchItems]));

  const sections = useMemo(() => {
    const groups: Record<string, FoodItem[]> = { expired: [], soon: [], ok: [] };
    for (const item of items) {
      groups[urgencyLevel(item.days_until_expiry)].push(item);
    }
    return SECTION_ORDER
      .filter((key) => groups[key].length > 0)
      .map((key) => ({ title: SECTION_LABELS[key], data: groups[key] }));
  }, [items]);

  if (!loading && items.length === 0) return <EmptyState />;

  return (
    <View style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <FoodItemCard item={item} />}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionHeader}>{section.title}</Text>
        )}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchItems} tintColor={COLORS.primary} />
        }
        contentContainerStyle={styles.list}
        stickySectionHeadersEnabled={false}
      />
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/(tabs)/scan')}>
        <Text style={styles.fabText}>＋ Scan</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list:      { paddingBottom: 100 },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 28,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  fabText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
