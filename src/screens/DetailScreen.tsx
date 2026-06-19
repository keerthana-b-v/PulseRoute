import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useMMKVObject } from 'react-native-mmkv';
import { storage } from '../storage/mmkv';
import { RUN_SHEET_KEY, DeliveryItem } from '../storage/dummyData';
import { TELEMETRY_KEY, TelemetryLog } from '../storage/telemetry';
import { useTelemetry } from '../hooks/useTelemetry';
import { LogViewer } from '../components/telemetry/LogViewer';
import { LeafletMap } from '../components/telemetry/LeafletMap';
import { useAppStore } from '../store/useAppStore';
import Animated, { FadeIn } from 'react-native-reanimated';

export const DetailScreen = ({ route, navigation }: any) => {
  const { deliveryId } = route.params;
  const [data, setData] = useMMKVObject<DeliveryItem[]>(RUN_SHEET_KEY, storage);
  const [logs] = useMMKVObject<TelemetryLog[]>(TELEMETRY_KEY, storage);
  const { isOffline, enqueueMutation } = useAppStore();

  const delivery = useMemo(() => data?.find(d => d.id === deliveryId), [data, deliveryId]);

  // Activate background ingestion loop for this delivery specifically
  useTelemetry(deliveryId, true);

  const latestLog = logs && logs.length > 0 ? logs[0] : null;
  const currentLat = latestLog?.telemetry.latitude ?? 12.9716;
  const currentLon = latestLog?.telemetry.longitude ?? 77.5946;

  const handleAction = (action: 'MARK_DELIVERED' | 'MARK_FAILED') => {
    if (!data) return;

    const executeAction = () => {
      const newStatus = isOffline ? 'Pending Sync' : (action === 'MARK_DELIVERED' ? 'Delivered' : 'Failed');
      
      const updatedData = data.map(item => 
        item.id === deliveryId ? { ...item, status: newStatus as any } : item
      );
      setData(updatedData);

      if (isOffline) {
        enqueueMutation({
          id: Math.random().toString(36).substring(7),
          deliveryId: deliveryId,
          action,
          timestamp: Date.now()
        });
      }

      navigation.goBack();
    };

    if (action === 'MARK_FAILED') {
      Alert.alert(
        'Confirm Delivery Failure',
        'Are you sure you want to mark this package delivery as Failed?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Confirm', style: 'destructive', onPress: executeAction }
        ]
      );
    } else {
      executeAction();
    }
  };

  if (!delivery) {
    return (
      <View style={styles.container}>
        <Text>Delivery not found</Text>
      </View>
    );
  }

  const showActions = delivery.status !== 'Delivered' && delivery.status !== 'Failed' && delivery.status !== 'Pending Sync';

  return (
    <View style={styles.container}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 8 }}>
        <Animated.View entering={FadeIn} style={styles.infoCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.id}>#{delivery.id}</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{delivery.status}</Text>
            </View>
          </View>
          <Text style={styles.name}>{delivery.customerName}</Text>
          <Text style={styles.address}>{delivery.address}</Text>
          
          <View style={styles.divider} />
          
          <Text style={styles.sectionHeader}>Package Contents</Text>
          <Text style={styles.itemsText}>{delivery.items?.join(', ')}</Text>
          
          <Text style={[styles.sectionHeader, { marginTop: 12 }]}>Drop-off Instructions</Text>
          <Text style={styles.instructionsText}>{delivery.instructions}</Text>
        </Animated.View>

        <LeafletMap latitude={currentLat} longitude={currentLon} />

        {showActions && (
          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={[styles.button, styles.deliverButton]} 
              onPress={() => handleAction('MARK_DELIVERED')}
            >
              <Text style={styles.buttonText}>Complete Delivery</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.button, styles.failButton]} 
              onPress={() => handleAction('MARK_FAILED')}
            >
              <Text style={styles.buttonText}>Mark Failed</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <View style={styles.terminalContainer}>
        <LogViewer />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  infoCard: {
    backgroundColor: 'white',
    padding: 16,
    margin: 16,
    marginBottom: 8,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  id: { fontSize: 14, color: '#64748b', fontWeight: 'bold' },
  name: { fontSize: 20, fontWeight: '800', marginTop: 4, color: '#0f172a' },
  address: { fontSize: 15, color: '#475569', marginTop: 4 },
  statusBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: { fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', color: '#475569' },
  divider: { height: 1, backgroundColor: '#e2e8f0', marginVertical: 12 },
  sectionHeader: { fontSize: 11, fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  itemsText: { fontSize: 15, color: '#1e293b', fontWeight: '600' },
  instructionsText: { fontSize: 14, color: '#475569', fontStyle: 'italic', lineHeight: 18 },
  buttonRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 8,
    gap: 12,
  },
  button: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  deliverButton: {
    backgroundColor: '#10b981',
  },
  failButton: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '700',
  },
  terminalContainer: {
    height: 160,
    backgroundColor: '#f8fafc',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
});
