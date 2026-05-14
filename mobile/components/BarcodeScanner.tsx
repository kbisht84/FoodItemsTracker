import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { COLORS } from '../constants/theme';

interface Props {
  onScanned: (barcode: string) => void;
  loading?: boolean;
}

export function BarcodeScanner({ onScanned, loading = false }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [locked, setLocked] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const handleBarcodeScanned = useCallback(
    ({ data }: { data: string }) => {
      if (locked || loading) return;
      setLocked(true);
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 120, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
      ]).start();
      onScanned(data);
      setTimeout(() => setLocked(false), 2000);
    },
    [locked, loading, onScanned, pulseAnim]
  );

  if (!permission) return <View style={styles.center}><ActivityIndicator /></View>;

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permText}>Camera access is required to scan barcodes.</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Allow Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'qr'] }}
        onBarcodeScanned={handleBarcodeScanned}
      />
      <View style={styles.overlay}>
        <Animated.View style={[styles.frame, { transform: [{ scale: pulseAnim }] }]}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />
        </Animated.View>
        <Text style={styles.hint}>
          {loading ? 'Looking up product...' : 'Point at a barcode'}
        </Text>
        {loading && <ActivityIndicator color="#fff" style={{ marginTop: 8 }} />}
      </View>
    </View>
  );
}

const CORNER = 24;
const FRAME = 220;
const BORDER = 3;

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32 },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  frame: {
    width: FRAME,
    height: FRAME,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: '#fff',
  },
  topLeft:     { top: 0, left: 0,      borderTopWidth: BORDER,    borderLeftWidth: BORDER },
  topRight:    { top: 0, right: 0,     borderTopWidth: BORDER,    borderRightWidth: BORDER },
  bottomLeft:  { bottom: 0, left: 0,   borderBottomWidth: BORDER, borderLeftWidth: BORDER },
  bottomRight: { bottom: 0, right: 0,  borderBottomWidth: BORDER, borderRightWidth: BORDER },
  hint: {
    color: '#fff',
    marginTop: 24,
    fontSize: 15,
    fontWeight: '500',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  permText:    { color: COLORS.text, textAlign: 'center', fontSize: 15 },
  permBtn:     { backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24 },
  permBtnText: { color: '#fff', fontWeight: '600' },
});
