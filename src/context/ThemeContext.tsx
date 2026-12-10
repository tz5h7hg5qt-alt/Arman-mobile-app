
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemeColors = {
  background: string;
  surface: string;
  primary: string;
  secondary: string;
  text: string;
  secondaryText: string;
  border: string;
  inputBackground: string;
  danger: string;
  tabBackground: string;
};

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => Promise<void>;
  colors: ThemeColors;
}

const lightColors: ThemeColors = {
  background: '#F5F8F5',
  surface: '#FFFFFF',
  primary: '#145C3A',
  secondary: '#E5F1E9',
  text: '#17251C',
  secondaryText: '#78847B',
  border: '#E1E9E3',
  inputBackground: '#F2F6F3',
  danger: '#D94A4A',
  tabBackground: '#FFFFFF',
};

const darkColors: ThemeColors = {
  background: '#101A15',
  surface: '#1B2921',
  primary: '#43A873',
  secondary: '#263B2E',
  text: '#F1F5F2',
  secondaryText: '#A5B3A9',
  border: '#34463A',
  inputBackground: '#26352C',
  danger: '#FF7777',
  tabBackground: '#1B2921',
};

const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined
);

export const ThemeProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('appTheme');
        setIsDark(savedTheme === 'dark');
      } catch (error) {
        console.log('Theme loading error:', error);
      }
    };

    loadTheme();
  }, []);

  const toggleTheme = async () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);

    try {
      await AsyncStorage.setItem(
        'appTheme',
        newIsDark ? 'dark' : 'light'
      );
    } catch (error) {
      console.log('Theme saving error:', error);
    }
  };

  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider
      value={{
        isDark,
        toggleTheme,
        colors,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useTheme must be used inside ThemeProvider'
    );
  }

  return context;
};
