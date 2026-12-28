import { useEffect } from 'react';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { store, useAppSelector } from './src/store';
import SignUp from './src/screens/SignUp';
import Home from './src/screens/Home';
import { colors } from './src/theme';

function useWebThemeStyles() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const styleId = 'todo-app-web-theme';
    if (document.getElementById(styleId)) return;

    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      html, body, #root {
        background-color: ${colors.bg};
        color: ${colors.text};
        margin: 0;
        padding: 0;
      }

      /* Remove harsh browser default focus outline on inputs & textareas */
      input, textarea {
        outline: none !important;
        box-shadow: none !important;
      }

      input:focus, textarea:focus {
        outline: none !important;
        box-shadow: none !important;
      }

      /* Clean dark minimal scrollbar (hidden until hovered / super subtle) */
      * {
        scrollbar-width: thin;
        scrollbar-color: transparent transparent;
      }

      *:hover {
        scrollbar-color: #3a3f4d transparent;
      }

      ::-webkit-scrollbar {
        width: 6px;
        height: 6px;
      }

      ::-webkit-scrollbar-track {
        background: transparent;
      }

      ::-webkit-scrollbar-thumb {
        background-color: transparent;
        border-radius: 6px;
      }

      *:hover::-webkit-scrollbar-thumb {
        background-color: #3a3f4d;
      }

      ::-webkit-scrollbar-thumb:hover {
        background-color: #555c70;
      }

      ::-webkit-scrollbar-button {
        display: none;
        width: 0;
        height: 0;
      }
    `;
    document.head.appendChild(style);
  }, []);
}

function Main() {
  useWebThemeStyles();
  const user = useAppSelector((state) => state.app.user);
  return user ? <Home /> : <SignUp />;
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
          <StatusBar style="light" />
          <Main />
        </SafeAreaView>
      </SafeAreaProvider>
    </Provider>
  );
}
