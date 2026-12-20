import React from 'react';
import { StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fontSize, spacing, shadows } from '../theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
}) => {
  if (variant === 'secondary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        style={[styles.secondaryButton, disabled && styles.disabled, style]}
        activeOpacity={0.7}
        accessibilityRole="button"
      >
        <Text style={styles.secondaryText}>{title}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[styles.buttonWrapper, disabled && styles.disabled, style]}
      activeOpacity={0.85}
      accessibilityRole="button"
    >
      <LinearGradient
        colors={disabled ? ['#D1D5DB', '#9CA3AF'] as const : colors.accent.gradient}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.primaryButton}
      >
        <Text style={styles.primaryText}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  buttonWrapper: {
    width: '100%',
    borderRadius: 27,
    ...shadows.button,
  },
  primaryButton: {
    width: '100%',
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    color: colors.neutral.white,
    fontSize: fontSize.xl,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  secondaryButton: {
    width: '100%',
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.neutral.lighter,
    borderWidth: 1.5,
    borderColor: colors.neutral.medium,
  },
  secondaryText: {
    color: colors.neutral.darkest,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.5,
  },
});
