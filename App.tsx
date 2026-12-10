
import React, { useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  StatusBar,
} from 'react-native';

import { SplashScreen } from './src/screens/SplashScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { SignUpScreen } from './src/screens/SignUpScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { AddTransactionScreen } from './src/screens/AddTransactionScreen';
import { TransactionsScreen } from './src/screens/TransactionsScreen';

import { LanguageProvider } from './src/i18n/LanguageContext';
import { TransactionProvider } from './src/context/TransactionContext';
import { SavingsProvider } from './src/context/SavingsContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';

type Screen =
  | 'splash'
  | 'login'
  | 'signup'
  | 'home'
  | 'addTransaction'
  | 'transactions';

function AppContent() {
  const [screen, setScreen] = useState<Screen>('splash');
  const { colors, isDark } = useTheme();

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      {screen === 'splash' && (
        <SplashScreen onStart={() => setScreen('login')} />
      )}

      {screen === 'login' && (
        <LoginScreen
          onLogin={() => setScreen('home')}
          onGoToSignUp={() => setScreen('signup')}
        />
      )}

      {screen === 'signup' && (
        <SignUpScreen
          onSignUp={() => setScreen('home')}
          onGoToLogin={() => setScreen('login')}
        />
      )}

      {screen === 'home' && (
        <HomeScreen
          onAddTransaction={() => setScreen('addTransaction')}
          onOpenTransactions={() => setScreen('transactions')}
          onLogout={() => setScreen('login')}
        />
      )}

      {screen === 'addTransaction' && (
        <AddTransactionScreen
          onBack={() => setScreen('home')}
        />
      )}

      {screen === 'transactions' && (
        <TransactionsScreen
          onBack={() => setScreen('home')}
        />
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <TransactionProvider>
          <SavingsProvider>
            <AppContent />
          </SavingsProvider>
        </TransactionProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
