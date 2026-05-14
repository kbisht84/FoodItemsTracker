import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { api } from '../../lib/api';
import { useFoodItems } from '../../hooks/useFoodItems';
import { ExpiryBadge } from '../../components/ExpiryBadge';
import { COLORS } from '../../constants/theme';
import type { FoodItem } from '../../lib/api';

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const navigation = useNavigation();
  const { updateItem, deleteItem } = useFoodItems();

  const [item, setItem]         = useState<FoodItem | null>(null);
  const [name, setName]         = useState('');
  const [expiry, setExpiry]     = useState('');
  const [quantity, setQuantity] = useState('1');
  const [notes, setNotes]       = useState('');
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    api.get<FoodItem>(`/api/v1/items/${id}`).then(({ data }) => {
      setItem(data);
      setName(data.name);
      setExpiry(data.expiry_date);
      setQuantity(String(data.quantity));
      setNotes(data.notes ?? '');
      navigation.setOptions({ title: data.name });
    });
  }, [id]);

  const handleSave = async () => {
    if (!expiry.match(/^\d{4}-\d{2}-\d{2}$/)) {
      Alert.alert('Invalid date', 'Use YYYY-MM-DD format'); return;
    }
    setSaving(true);
    await updateItem(Number(id), {
      name:        name.trim(),
      expiry_date: expiry,
      quantity:    parseInt(quantity, 10) || 1,
      notes:       notes.trim() || undefined,
    });
    setSaving(false);
    router.back();
  };

  const handleDelete = () => {
    Alert.alert('Delete item', `Remove "${item?.name}" from your pantry?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteItem(Number(id));
          router.replace('/(tabs)/');
        },
      },
    ]);
  };

  if (!item) return <View style={{ flex: 1, backgroundColor: COLORS.background }} />;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} style={styles.productImage} />
        ) : null}

        <View style={styles.badgeRow}>
          <ExpiryBadge days={item.days_until_expiry} />
          {item.brand && <Text style={styles.brand}>{item.brand}</Text>}
        </View>

        <Label text="Product name" />
        <TextInput style={styles.input} value={name} onChangeText={setName} />

        <Label text="Expiry date (YYYY-MM-DD)" />
        <TextInput style={styles.input} value={expiry} onChangeText={setExpiry} keyboardType="numbers-and-punctuation" maxLength={10} />

        <Label text="Quantity" />
        <TextInput style={[styles.input, styles.inputShort]} value={quantity} onChangeText={setQuantity} keyboardType="number-pad" />

        <Label text="Notes" />
        <TextInput style={[styles.input, styles.inputMulti]} value={notes} onChangeText={setNotes} multiline />

        <TouchableOpacity style={[styles.saveBtn, saving && styles.saveBtnDisabled]} onPress={handleSave} disabled={saving}>
          <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Update Item'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteBtnText}>Delete Item</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Label({ text }: { text: string }) {
  return <Text style={{ fontSize: 13, color: COLORS.textMuted, marginBottom: 4, marginTop: 14 }}>{text}</Text>;
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: COLORS.background },
  content:        { padding: 20, paddingBottom: 60 },
  productImage:   { width: '100%', height: 180, borderRadius: 12, marginBottom: 12, resizeMode: 'contain', backgroundColor: COLORS.border },
  badgeRow:       { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  brand:          { fontSize: 14, color: COLORS.textMuted },
  input:          { backgroundColor: COLORS.card, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: COLORS.text },
  inputShort:     { width: 80 },
  inputMulti:     { minHeight: 80, textAlignVertical: 'top' },
  saveBtn:        { marginTop: 28, backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  saveBtnDisabled:{ opacity: 0.6 },
  saveBtnText:    { color: '#fff', fontSize: 16, fontWeight: '700' },
  deleteBtn:      { marginTop: 12, backgroundColor: '#FFEBEE', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  deleteBtnText:  { color: COLORS.danger, fontSize: 15, fontWeight: '600' },
});
