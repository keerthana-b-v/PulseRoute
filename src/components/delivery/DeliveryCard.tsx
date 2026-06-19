import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { DeliveryItem } from '../../storage/dummyData';

interface Props {
  item: DeliveryItem;
}

const getStatusColor = (status: DeliveryItem['status']) => {
  switch (status) {
    case 'Pending': return '#f59e0b';
    case 'In Transit': return '#3b82f6';
    case 'Delivered': return '#10b981';
    case 'Failed': return '#ef4444';
    case 'Pending Sync': return '#8b5cf6';
    default: return '#64748b';
  }
};

export const DeliveryCard = React.memo(({ item }: Props) => {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.id}>{item.id}</Text>
        <View style={styles.badgesRow}>
          {item.priority === 'Express' && (
            <View style={[styles.badge, styles.expressBadge]}>
              <Text style={styles.expressText}>EXPRESS</Text>
            </View>
          )}
          <View style={[styles.badge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.name}>{item.customerName}</Text>
      <Text style={styles.address}>{item.address}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  id: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748b',
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  expressBadge: {
    backgroundColor: '#fee2e2',
  },
  expressText: {
    color: '#ef4444',
    fontSize: 10,
    fontWeight: '800',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
    color: '#475569',
  }
});
