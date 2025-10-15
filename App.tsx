import React from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { Provider as StoreProvider } from 'react-redux';
import { store } from './src/shared/store';
import Navigation from './src/shared/Navigation';
import { SafeAreaProvider } from 'react-native-safe-area-context';

function App(): React.JSX.Element {
  return (
    <StoreProvider store={store}>
      <PaperProvider>
         <SafeAreaProvider>
           <Navigation />
         </SafeAreaProvider>
      </PaperProvider>
    </StoreProvider>
  );
}

export default App;
