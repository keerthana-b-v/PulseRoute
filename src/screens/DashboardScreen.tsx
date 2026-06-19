import React, { useCallback, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useMMKVObject } from 'react-native-mmkv';
import { storage } from '../storage/mmkv';
import { Header } from '../components/shared/Header';
import { DeliveryCard } from '../components/delivery/DeliveryCard';
import { SwipeableRow } from '../components/delivery/SwipeableRow';
import { DeliveryItem, RUN_SHEET_KEY, initializeDummyData } from '../storage/dummyData';
import { useAppStore } from '../store/useAppStore';

export const DashboardScreen = ({ navigation }: any) => {
  const [data, setData] = useMMKVObject<DeliveryItem[]>(RUN_SHEET_KEY, storage);
  const { isOffline, enqueueMutation } = useAppStore();

  useEffect(() => {
    initializeDummyData();
  }, []);

  const handleAction = useCallback((id: string, action: 'MARK_DELIVERED' | 'MARK_FAILED', resetCallback?: () => void) => {
    if (!data) return;

    const executeAction = () => {
      const newStatus = isOffline ? 'Pending Sync' : (action === 'MARK_DELIVERED' ? 'Delivered' : 'Failed');
      
      const updatedData = data.map(item => 
        item.id === id ? { ...item, status: newStatus as any } : item
      );
      setData(updatedData);

      if (isOffline) {
        enqueueMutation({
          id: Math.random().toString(36).substring(7),
          deliveryId: id,
          action,
          timestamp: Date.now()
        });
      }
    };

    if (action === 'MARK_FAILED') {
      Alert.alert(
        'Confirm Delivery Failure',
        'Are you sure you want to mark this package delivery as Failed?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => resetCallback?.(),
          },
          {
            text: 'Confirm',
            style: 'destructive',
            onPress: executeAction,
          }
        ]
      );
    } else {
      executeAction();
    }
  }, [data, isOffline, enqueueMutation, setData]);

  const renderItem = useCallback(({ item }: { item: DeliveryItem }) => {
    // Only allow swipe if it's pending or in transit
    if (item.status === 'Delivered' || item.status === 'Failed' || item.status === 'Pending Sync') {
      return (
        <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('Detail', { deliveryId: item.id })}>
          <View pointerEvents="none" style={styles.cardWrapper}>
            <DeliveryCard item={item} />
          </View>
        </TouchableOpacity>
      );
    }

    return (
      <SwipeableRow 
        onDeliver={() => handleAction(item.id, 'MARK_DELIVERED')}
        onFail={(reset) => handleAction(item.id, 'MARK_FAILED', reset)}
      >
        <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('Detail', { deliveryId: item.id })}>
          <View pointerEvents="none">
            <DeliveryCard item={item} />
          </View>
        </TouchableOpacity>
      </SwipeableRow>
    );
  }, [handleAction, navigation]);

  return (
    <View style={styles.container}>
      <Header />
      <View style={styles.listContainer}>
        <FlashList
          data={data || []}
          renderItem={renderItem}
          estimatedItemSize={120}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: 16 }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  listContainer: { flex: 1 },
  cardWrapper: {
    marginVertical: 6,
    marginHorizontal: 16,
  }
});
