import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import NetworkingScreen from './NetworkingScreen';
import { Button } from './components/Button';
import { Input } from './components/Input';
import { validateForm } from './utils/validation';
import { colors, spacing, fontSize, shadows } from './theme';

type FieldName = 'email' | 'password' | 'repeatPassword';

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [touched, setTouched] = useState<Record<FieldName, boolean>>({
    email: false,
    password: false,
    repeatPassword: false,
  });
  const [submitted, setSubmitted] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [licenseVisible, setLicenseVisible] = useState(false);
  const [showNetworking, setShowNetworking] = useState(false);

  const errors = useMemo(
    () => validateForm(email, password, repeatPassword),
    [email, password, repeatPassword]
  );

  const isFormValid = Object.keys(errors).length === 0;

  const handleBlur = (field: FieldName) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSignUp = () => {
    setSubmitted(true);
    setTouched({ email: true, password: true, repeatPassword: true });
    setSuccessMessage(null);

    if (!isFormValid) return;

    setSuccessMessage(`Account created for ${email.trim()}`);
    
    setTimeout(() => {
      setEmail('');
      setPassword('');
      setRepeatPassword('');
      setSubmitted(false);
      setTouched({ email: false, password: false, repeatPassword: false });
      setSuccessMessage(null);
    }, 2500);
  };

  if (showNetworking) {
    return <NetworkingScreen onBack={() => setShowNetworking(false)} />;
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={colors.primary.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.background}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardView}
        >
          <View style={styles.content}>
            <LinearGradient
              colors={colors.card.gradient}
              locations={[0, 0.35, 0.7, 1]}
              style={styles.card}
            >
              <Text style={styles.title}>Sign Up</Text>

              <View style={styles.formGroup}>
                <Input
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    setSuccessMessage(null);
                  }}
                  onBlur={() => handleBlur('email')}
                  placeholder="e-mail"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="emailAddress"
                  error={errors.email}
                  touched={touched.email || submitted}
                />

                <Input
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    setSuccessMessage(null);
                  }}
                  onBlur={() => handleBlur('password')}
                  placeholder="password"
                  secureTextEntry
                  autoCapitalize="none"
                  textContentType="newPassword"
                  error={errors.password}
                  touched={touched.password || submitted}
                />

                <Input
                  value={repeatPassword}
                  onChangeText={(text) => {
                    setRepeatPassword(text);
                    setSuccessMessage(null);
                  }}
                  onBlur={() => handleBlur('repeatPassword')}
                  placeholder="repeat password"
                  secureTextEntry
                  autoCapitalize="none"
                  textContentType="newPassword"
                  error={errors.repeatPassword}
                  touched={touched.repeatPassword || submitted}
                />
              </View>

              {successMessage && (
                <View style={styles.successBanner}>
                  <Text style={styles.successText}>{successMessage}</Text>
                </View>
              )}

              <Button
                title="Sign up"
                onPress={handleSignUp}
                disabled={submitted && !isFormValid}
              />

              <Pressable
                onPress={() => setLicenseVisible(true)}
                hitSlop={8}
                style={styles.licenseLinkWrapper}
              >
                <Text style={styles.licenseLink}>Read User License Agreement</Text>
              </Pressable>

              <Button
                title="View Networking Demo"
                onPress={() => setShowNetworking(true)}
                variant="secondary"
                style={styles.networkingButton}
              />
            </LinearGradient>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>

      <Modal
        visible={licenseVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLicenseVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>User License Agreement</Text>
            <Text style={styles.modalBody}>
              By creating an account, you agree to use this application in
              accordance with applicable laws and respect our terms of service
              and privacy guidelines.
            </Text>
            <Button
              title="Close"
              onPress={() => setLicenseVisible(false)}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg + 2,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 34,
    paddingHorizontal: spacing.xxxl,
    paddingVertical: 52,
    ...shadows.card,
  },
  title: {
    fontSize: 38,
    fontWeight: '800',
    color: colors.primary.main,
    textAlign: 'center',
    marginBottom: 42,
    letterSpacing: 0.4,
  },
  formGroup: {
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  successBanner: {
    backgroundColor: colors.success.bg,
    borderColor: colors.success.border,
    borderWidth: 1,
    borderRadius: spacing.lg,
    paddingVertical: 10,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  successText: {
    color: colors.success.text,
    fontSize: fontSize.sm + 0.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  licenseLinkWrapper: {
    marginTop: spacing.lg + 2,
    marginBottom: spacing.sm,
  },
  licenseLink: {
    color: colors.primary.main,
    fontSize: fontSize.sm,
    fontWeight: '500',
    textAlign: 'center',
  },
  networkingButton: {
    marginTop: spacing.sm,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.neutral.white,
    borderRadius: spacing.xxl,
    padding: spacing.xxxl,
    ...shadows.card,
  },
  modalTitle: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.primary.main,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  modalBody: {
    fontSize: fontSize.base,
    lineHeight: 20,
    color: colors.neutral.darker,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
});
