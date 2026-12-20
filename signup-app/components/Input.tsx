import React from 'react';
import { Platform, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors, fontSize, spacing, shadows } from '../theme';

interface InputProps extends TextInputProps {
  error?: string;
  touched?: boolean;
}

export const Input: React.FC<InputProps> = ({ error, touched, style, ...props }) => {
  const showError = touched && Boolean(error);

  return (
    <View style={styles.container}>
      <TextInput
        {...props}
        style={[styles.input, showError && styles.inputError, style]}
        placeholderTextColor={colors.input.placeholder}
      />
      {showError && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  input: {
    width: '100%',
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.input.bg,
    paddingHorizontal: 24,
    fontSize: fontSize.md + 0.5,
    fontWeight: '500',
    color: colors.input.text,
    borderWidth: 1.5,
    borderColor: colors.input.border,
    ...shadows.input,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}),
  },
  inputError: {
    borderColor: colors.input.errorBorder,
    backgroundColor: colors.input.errorBg,
  },
  errorText: {
    color: colors.error.text,
    fontSize: fontSize.xs,
    fontWeight: '500',
    marginTop: 5,
    paddingLeft: 18,
  },
});
