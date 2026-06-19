import { useEffect, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import { processSyncQueue } from './syncWorker';

export const SyncManager = () => {
  const { isOffline, resetFailedMutations } = useAppStore();
  const prevOffline = useRef(isOffline);

  useEffect(() => {
    if (prevOffline.current === true && isOffline === false) {
      // Transitioned from Offline to Online
      resetFailedMutations();
      processSyncQueue();
    }
    prevOffline.current = isOffline;
  }, [isOffline, resetFailedMutations]);

  return null; // Invisible background worker component
};
