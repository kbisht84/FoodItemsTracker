import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BarcodeScanner } from '../../components/BarcodeScanner';
import { useBarcodeLookup } from '../../hooks/useBarcodeLookup';
import { COLORS } from '../../constants/theme';

export default function ScanScreen() {
  const router = useRouter();
  const { lookup, loading } = useBarcodeLookup();
  const [lastBarcode, setLastBarcode] = useState<string | null>(null);

  const handleScanned = async (barcode: string) => {
    if (barcode === lastBarcode) return;
    setLastBarcode(barcode);
    const result = await lookup(barcode);
    router.push({
      pathname: '/item/new',
      params: {
        barcode,
        name:      result.name      ?? '',
        brand:     result.brand     ?? '',
        image_url: result.image_url ?? '',
        category:  result.category  ?? '',
      },
    });
  };

  return (
    <View style={styles.container}>
      <BarcodeScanner onScanned={handleScanned} loading={loading} />
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.manualBtn}
          onPress={() => router.push('/item/new')}
        >
          <Text style={styles.manualBtnText}>Add manually</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  manualBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  manualBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
