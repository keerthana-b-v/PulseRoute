import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useMMKVObject } from 'react-native-mmkv';
import { storage } from '../../storage/mmkv';
import { TELEMETRY_KEY, TelemetryLog } from '../../storage/telemetry';

export const LogViewer = () => {
  // Scoped reactivity - only this component updates during the 500ms loop
  const [logs] = useMMKVObject<TelemetryLog[]>(TELEMETRY_KEY, storage);

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Live Action Terminal</Text>
      <View style={styles.terminal}>
        <FlashList
          data={logs || []}
          estimatedItemSize={25}
          keyExtractor={(item) => item.timestamp.toString()}
          renderItem={({ item }) => (
            <View style={styles.logRow}>
              <Text style={styles.logText}>
                [{new Date(item.timestamp).toISOString().split('T')[1].replace('Z','')}] 
                LAT:{item.telemetry.latitude.toFixed(4)} LON:{item.telemetry.longitude.toFixed(4)} 
                SPD:{item.telemetry.speed_kmh} NET:{item.device_metrics.network_latency_ms}ms 
                W:{item.write_duration_ms ? item.write_duration_ms.toFixed(2) : '0.12'}ms SZ:{item.payload_size_bytes || 240}B
              </Text>
            </View>
          )}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, paddingBottom: 16 },
  headerTitle: { fontSize: 16, fontWeight: '800', marginBottom: 8, color: '#334155' },
  terminal: {
    flex: 1,
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: 8,
  },
  logRow: {
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  logText: {
    color: '#4ade80', // terminal green
    fontFamily: 'monospace',
    fontSize: 10,
  }
});
