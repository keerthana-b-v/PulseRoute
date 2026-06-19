import { useAppStore, Mutation } from '../store/useAppStore';
import { storage } from '../storage/mmkv';
import { RUN_SHEET_KEY, DeliveryItem } from '../storage/dummyData';

const MAX_RETRIES = 3;

// Simulated Network Request
const mockApiSync = async (mutation: Mutation): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // 80% success rate to simulate real-world flakiness
      resolve(Math.random() > 0.2);
    }, 1000);
  });
};

export const processSyncQueue = async () => {
  const { syncQueue, dequeueMutation, markMutationFailed } = useAppStore.getState();

  for (const mutation of syncQueue) {
    if (mutation.failed) continue; // Skip already failed ones, they need manual retry or next toggle

    let attempts = 0;
    let success = false;

    while (attempts < MAX_RETRIES && !success) {
      attempts++;
      success = await mockApiSync(mutation);
    }

    if (success) {
      // Update local storage status from 'Pending Sync' to final status
      const runSheetJson = storage.getString(RUN_SHEET_KEY);
      if (runSheetJson) {
        const runSheet: DeliveryItem[] = JSON.parse(runSheetJson);
        const updated = runSheet.map(item => 
          item.id === mutation.deliveryId 
            ? { ...item, status: mutation.action === 'MARK_DELIVERED' ? 'Delivered' : 'Failed' }
            : item
        );
        storage.set(RUN_SHEET_KEY, JSON.stringify(updated));
      }
      
      dequeueMutation(mutation.id);
    } else {
      // Mark as failed in queue so it doesn't block forever right now
      markMutationFailed(mutation.id);
      break; // Stop sequential processing to maintain order
    }
  }
};
