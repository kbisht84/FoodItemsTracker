import React, { useState } from 'react';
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFoodItems } from '../../hooks/useFoodItems';
import { COLORS } from '../../constants/theme';

export default function NewItemScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    barcode?: string;
    name?: string;
    brand?: string;
    image_url?: string;
    category?: string;
  }>();

  const [name, setName]         = useState(params.name     ?? '');
  const [brand, setBrand]       = useState(params.brand    ?? '');
  const [expiry, setExpiry]     = useState('');
  const [quantity, setQuantity] = useState('1');
  const [notes, setNotes]       = useState('');
  const [saving, setSaving]     = useState(false);
  const { addItem } = useFoodItems();

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Name required', 'Please enter a product name.'); return; }
    if (!expiry.match(/^\d{4}-\d{2}-\d{2}$/)) {
      Alert.alert('Invalid date', 'Enter expiry date as YYYY-MM-DD'); return;
    }
    setSaving(true);
    const result = await addItem({
      name: name.trim(),
      barcode:   params.barcode   || undefined,
      brand:     brand.trim()     || undefined,
      image_url: params.image_url || undefined,
      category:  params.category  || undefined,
      expiry_date: expiry,
      quantity: parseInt(quantity, 10) || 1,
      notes: notes.trim() || undefined,
    });
    setSaving(false);
    if (result) {
      router.replace('/(tabs)/');
    } else {
      Alert.alert('Error', 'Could not save item. Is the backend running?');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {params.image_url ? (
          <Image source={{ uri: params.image_url }} style={styles.productImage} />
        ) : null}

        <Label text="Product name *" />
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Whole milk" placeholderTextColor={COLORS.textMuted} />

        <Label text="Brand" />
        <TextInput style={styles.input} value={brand} onChangeText={setBrand} placeholder="e.g. Organic Valley" placeholderTextColor={COLORS.textMuted} />

        <Label text="Expiry date * (YYYY-MM-DD)" />
        <TextInput
          style={styles.input}
          value={expiry}
          onChangeText={setExpiry}
          placeholder="2026-12-31"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="numbers-and-punctuation"
          maxLength={10}
        />

        <Label text="Quantity" />
        <TextInput
          style={[styles.input, styles.inputShort]}
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="number-pad"
        />

        <Label text="Notes" />
        <TextInput
          style={[styles.input, styles.inputMulti]}
          value={notes}
          onChangeText={setNotes}
          multiline
          placeholder="e.g. Fridge door"
          placeholderTextColor={COLORS.textMuted}
        />

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Save Item'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Label({ text }: { text: string }) {
  return <Text style={{ fontSize: 13, color: COLORS.textMuted, marginBottom: 4, marginTop: 14 }}>{text}</Text>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content:   { padding: 20, paddingBottom: 60 },
  productImage: { width: '100%', height: 180, borderRadius: 12, marginBottom: 8, resizeMode: 'contain', backgroundColor: COLORS.border },
  input:       { backgroundColor: COLORS.card, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: COLORS.text },
  inputShort:  { width: 80 },
  inputMulti:  { minHeight: 80, textAlignVertical: 'top' },
  saveBtn:     { marginTop: 28, backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
