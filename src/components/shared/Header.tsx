import React from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity } from 'react-native';
import { useAppStore } from '../../store/useAppStore';
import { storage } from '../../storage/mmkv';
import { RUN_SHEET_KEY, initialRunSheet } from '../../storage/dummyData';

export const Header = () => {
  const { isOffline, toggleOffline, clearQueue } = useAppStore();

  const handleReset = () => {
    storage.set(RUN_SHEET_KEY, JSON.stringify(initialRunSheet));
    clearQueue();
  };

  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>PulseRoute</Text>
        <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
          <Text style={styles.resetText}>Reset Feed</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.toggleContainer}>
        <Text style={[styles.statusText, isOffline ? styles.offline : styles.online]}>
          {isOffline ? 'Offline' : 'Online'}
        </Text>
        <Switch
          value={isOffline}
          onValueChange={toggleOffline}
          trackColor={{ false: '#86efac', true: '#fca5a5' }}
          thumbColor={'#ffffff'}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    zIndex: 10,
  },
  titleContainer: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
  },
  resetButton: {
    marginTop: 4,
    paddingVertical: 3,
    paddingHorizontal: 8,
    backgroundColor: '#f1f5f9',
    borderRadius: 6,
  },
  resetText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#64748b',
    letterSpacing: 0.3,
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    marginRight: 8,
    fontWeight: '600',
    fontSize: 14,
  },
  online: { color: '#16a34a' },
  offline: { color: '#dc2626' }
});
