import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldName = 'email' | 'password' | 'repeatPassword';

interface FormErrors {
  email?: string;
  password?: string;
  repeatPassword?: string;
}

function validateForm(
  email: string,
  password: string,
  repeatPassword: string
): FormErrors {
  const errors: FormErrors = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = 'Please enter your e-mail address.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid e-mail address.';
  }

  if (!password) {
    errors.password = 'Please enter a password.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!repeatPassword) {
    errors.repeatPassword = 'Please repeat your password.';
  } else if (repeatPassword !== password) {
    errors.repeatPassword = 'Passwords do not match.';
  }

  return errors;
}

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

  const errors = useMemo(
    () => validateForm(email, password, repeatPassword),
    [email, password, repeatPassword]
  );

  const showError = (field: FieldName) =>
    (touched[field] || submitted) && Boolean(errors[field]);

  const handleBlur = (field: FieldName) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSignUp = () => {
    setSubmitted(true);
    setTouched({ email: true, password: true, repeatPassword: true });
    setSuccessMessage(null);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setSuccessMessage(`Account created for ${email.trim()}`);
  };

  return (
    <LinearGradient
      colors={['#0A7BB3', '#10A2C4', '#088EBB']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.outerBackground}
    >
      <StatusBar style="light" />
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <LinearGradient
              colors={['#DDE3E7', '#EAEFF2', '#FFFFFF', '#FFFFFF']}
              locations={[0, 0.35, 0.7, 1]}
              style={styles.card}
            >
              <View style={styles.topSection}>
                <Text style={styles.title}>Sign Up</Text>

                <View style={styles.formGroup}>
                  <View style={styles.fieldWrapper}>
                    <TextInput
                      value={email}
                      onChangeText={(text) => {
                        setEmail(text);
                        setSuccessMessage(null);
                      }}
                      onBlur={() => handleBlur('email')}
                      placeholder="e-mail"
                      placeholderTextColor="#8B9199"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      textContentType="emailAddress"
                      style={[
                        styles.input,
                        showError('email') && styles.inputError,
                      ]}
                      accessibilityLabel="e-mail"
                    />
                    {showError('email') && (
                      <Text style={styles.errorText}>{errors.email}</Text>
                    )}
                  </View>

                  <View style={styles.fieldWrapper}>
                    <TextInput
                      value={password}
                      onChangeText={(text) => {
                        setPassword(text);
                        setSuccessMessage(null);
                      }}
                      onBlur={() => handleBlur('password')}
                      placeholder="password"
                      placeholderTextColor="#8B9199"
                      secureTextEntry
                      autoCapitalize="none"
                      textContentType="newPassword"
                      style={[
                        styles.input,
                        showError('password') && styles.inputError,
                      ]}
                      accessibilityLabel="password"
                    />
                    {showError('password') && (
                      <Text style={styles.errorText}>{errors.password}</Text>
                    )}
                  </View>

                  <View style={styles.fieldWrapper}>
                    <TextInput
                      value={repeatPassword}
                      onChangeText={(text) => {
                        setRepeatPassword(text);
                        setSuccessMessage(null);
                      }}
                      onBlur={() => handleBlur('repeatPassword')}
                      placeholder="repeat password"
                      placeholderTextColor="#8B9199"
                      secureTextEntry
                      autoCapitalize="none"
                      textContentType="newPassword"
                      style={[
                        styles.input,
                        showError('repeatPassword') && styles.inputError,
                      ]}
                      accessibilityLabel="repeat password"
                    />
                    {showError('repeatPassword') && (
                      <Text style={styles.errorText}>
                        {errors.repeatPassword}
                      </Text>
                    )}
                  </View>
                </View>

                {successMessage && (
                  <View style={styles.successBanner}>
                    <Text style={styles.successText}>{successMessage}</Text>
                  </View>
                )}
              </View>

              <View style={styles.bottomSection}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleSignUp}
                  style={styles.buttonShadow}
                  accessibilityRole="button"
                  accessibilityLabel="Sign up"
                >
                  <LinearGradient
                    colors={['#1486E4', '#0AC5CF']}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.signUpButton}
                  >
                    <Text style={styles.signUpButtonText}>Sign up</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <Pressable
                  onPress={() => setLicenseVisible(true)}
                  hitSlop={8}
                  style={styles.licenseLinkWrapper}
                >
                  <Text style={styles.licenseLink}>
                    Read User License Agreement
                  </Text>
                </Pressable>
              </View>
            </LinearGradient>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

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
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setLicenseVisible(false)}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  outerBackground: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 20,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    minHeight: 680,
    borderRadius: 34,
    paddingHorizontal: 32,
    paddingTop: 52,
    paddingBottom: 34,
    justifyContent: 'space-between',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    elevation: 12,
  },
  topSection: {
    width: '100%',
  },
  title: {
    fontSize: 38,
    fontWeight: '800',
    color: '#119CA4',
    textAlign: 'center',
    marginBottom: 42,
    letterSpacing: 0.4,
  },
  formGroup: {
    width: '100%',
    gap: 16,
  },
  fieldWrapper: {
    width: '100%',
  },
  input: {
    width: '100%',
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F1F3F5',
    paddingHorizontal: 24,
    fontSize: 15.5,
    fontWeight: '500',
    color: '#374151',
    borderWidth: 1.5,
    borderColor: 'transparent',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}),
  },
  inputError: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
  },
  errorText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 5,
    paddingLeft: 18,
  },
  successBanner: {
    marginTop: 20,
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  successText: {
    color: '#047857',
    fontSize: 13.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  bottomSection: {
    width: '100%',
    alignItems: 'center',
    marginTop: 40,
  },
  buttonShadow: {
    width: '100%',
    borderRadius: 27,
    shadowColor: '#0D9ED8',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  signUpButton: {
    width: '100%',
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signUpButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  licenseLinkWrapper: {
    marginTop: 18,
  },
  licenseLink: {
    color: '#1AA3AB',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#119CA4',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalBody: {
    fontSize: 14,
    lineHeight: 20,
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalCloseButton: {
    backgroundColor: '#119CA4',
    borderRadius: 20,
    paddingVertical: 10,
    alignItems: 'center',
  },
  modalCloseText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
