import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootStack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SyncManager } from './src/queue/SyncManager';
import { ErrorBoundary } from './src/components/shared/ErrorBoundary';

function App(): React.JSX.Element {
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <SyncManager />
          <RootNavigator />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}

export default App;
