import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { InitialState, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider } from 'react-redux';
import { store } from './src/store/store';
import { hydrateState } from './src/store/foodSlice';
import { fetchOrdersFromDb, fetchUsersFromDb } from './src/api/api';
import {
  loadNavState,
  loadSavedState,
  saveNavState,
  saveState,
} from './src/store/storage';
import { RootStackParamList } from './src/types';
import HomeScreen from './src/screens/HomeScreen';
import DetailsScreen from './src/screens/DetailsScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import Toast from './src/components/Toast';
import colors from './src/theme/colors';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [initialState, setInitialState] = useState<InitialState | undefined>();

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    Promise.all([
      loadSavedState(),
      loadNavState(),
      fetchUsersFromDb(),
      fetchOrdersFromDb(),
    ]).then(([saved, savedNav, dbUsers, dbOrders]) => {
      if (!active) return;
      if (saved) {
        store.dispatch(hydrateState(saved));
      }
      if (dbUsers && dbUsers.length > 0) {
        store.dispatch(hydrateState({ registeredUsers: dbUsers }));
        const currentUser = saved?.user;
        if (currentUser) {
          const matched = dbUsers.find(
            (u) => u.email.toLowerCase() === currentUser.email.toLowerCase()
          );
          if (matched) {
            store.dispatch(hydrateState({ user: matched }));
          }
        }
      }
      if (dbOrders && dbOrders.length > 0) {
        store.dispatch(hydrateState({ orderHistory: dbOrders }));
      }
      if (savedNav) {
        setInitialState(savedNav);
      }

        let prev = store.getState().food;
        unsubscribe = store.subscribe(() => {
          const next = store.getState().food;
          if (
            next.registeredUsers !== prev.registeredUsers ||
            next.user !== prev.user ||
            next.rememberMe !== prev.rememberMe ||
            next.orderHistory !== prev.orderHistory ||
            next.favorites !== prev.favorites ||
            next.cart !== prev.cart ||
            next.authMode !== prev.authMode
          ) {
            prev = next;
            saveState({
              registeredUsers: next.registeredUsers,
              user: next.rememberMe ? next.user : null,
              rememberMe: next.rememberMe,
              orderHistory: next.orderHistory,
              favorites: next.favorites,
              cart: next.cart,
              authMode: next.authMode,
            });
          }
        });

        setIsReady(true);
      });

    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  if (!isReady) {
    return <View style={styles.root} />;
  }

  return (
    <Provider store={store}>
      <View style={styles.root}>
        <View style={styles.phoneFrame}>
          <NavigationContainer
            initialState={initialState}
            onStateChange={(state) => {
              if (state) saveNavState(state);
            }}
          >
            <StatusBar style="dark" />
            <Stack.Navigator
              initialRouteName="Home"
              screenOptions={{ headerShown: false }}
            >
              <Stack.Screen name="Home" component={HomeScreen} />
              <Stack.Screen name="Details" component={DetailsScreen} />
              <Stack.Screen name="Orders" component={OrdersScreen} />
              <Stack.Screen name="SignUp" component={SignUpScreen} />
            </Stack.Navigator>
          </NavigationContainer>
          <Toast />
        </View>
      </View>
    </Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? colors.outerBg : colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    backgroundColor: colors.bg,
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.1,
          shadowRadius: 30,
        }
      : {}),
  },
});
