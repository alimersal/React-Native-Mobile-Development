import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { clearError, login, signUp, useAppDispatch, useAppSelector } from '../store';
import { colors } from '../theme';
import {
  getPasswordStrength,
  LIMITS,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validation';
import { loadLastEmail } from '../utils/storage';

function getInitials(name: string, email: string) {
  const source = name.trim() || email.trim();
  if (!source) return 'TD';
  const parts = source.split(/[\s.@_-]+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

type FieldErrors = {
  name?: string;
  email?: string;
  password?: string;
};

export default function SignUp() {
  const dispatch = useAppDispatch();
  const {
    error: serverError,
    loading,
    lockoutUntil,
    failedLoginAttempts,
  } = useAppSelector((state) => state.app);

  const [mode, setMode] = useState<'signup' | 'login'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(() => loadLastEmail());
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [lockSeconds, setLockSeconds] = useState(0);

  const isSignUp = mode === 'signup';
  const strength = getPasswordStrength(password);

  // Live countdown when login is temporarily locked
  useEffect(() => {
    if (!lockoutUntil) {
      setLockSeconds(0);
      return;
    }
    const update = () => {
      const rem = Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));
      setLockSeconds(rem);
    };
    update();
    const timer = setInterval(update, 500);
    return () => clearInterval(timer);
  }, [lockoutUntil]);

  const isLocked = !isSignUp && lockSeconds > 0;

  const switchMode = (nextMode: 'signup' | 'login') => {
    setMode(nextMode);
    setFieldErrors({});
    dispatch(clearError());
  };

  const clearFieldError = (field: keyof FieldErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (serverError) dispatch(clearError());
  };

  const handleSubmit = () => {
    if (isLocked || loading) return;

    const nextErrors: FieldErrors = {};
    const emailRes = validateEmail(email);
    if (!emailRes.valid) nextErrors.email = emailRes.error;

    const passRes = validatePassword(password, isSignUp);
    if (!passRes.valid) nextErrors.password = passRes.error;

    let cleanName = '';
    if (isSignUp) {
      const nameRes = validateName(name);
      if (!nameRes.valid) nextErrors.name = nameRes.error;
      cleanName = nameRes.value;
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    dispatch(clearError());

    if (isSignUp) {
      dispatch(
        signUp({ name: cleanName, email: emailRes.value, password: passRes.value, rememberMe })
      );
    } else {
      dispatch(login({ email: emailRes.value, password: passRes.value, rememberMe }));
    }
  };

  const strengthColor =
    strength.score <= 1
      ? colors.danger
      : strength.score === 2
        ? '#e5b567'
        : strength.score === 3
          ? colors.teal
          : colors.green;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.brandRow}>
            <View style={styles.avatarPreview}>
              <Text style={styles.avatarText}>{getInitials(name, email)}</Text>
            </View>
            <View style={styles.brandInfo}>
              <Text style={styles.brandLabel}>To Do List</Text>
              <Text style={styles.subtitle}>
                {isSignUp
                  ? 'Create an account to save and sync your tasks'
                  : 'Welcome back — log in to your workspace'}
              </Text>
            </View>
          </View>

          {/* Segmented Switcher: Log In / Sign Up */}
          <View style={styles.modeTabs}>
            <Pressable
              style={[styles.modeTab, !isSignUp && styles.modeTabActive]}
              onPress={() => switchMode('login')}
            >
              <Text style={[styles.modeTabText, !isSignUp && styles.modeTabTextActive]}>
                Log In
              </Text>
            </Pressable>
            <Pressable
              style={[styles.modeTab, isSignUp && styles.modeTabActive]}
              onPress={() => switchMode('signup')}
            >
              <Text style={[styles.modeTabText, isSignUp && styles.modeTabTextActive]}>
                Sign Up
              </Text>
            </Pressable>
          </View>

          {/* Name (Sign Up only) */}
          {isSignUp && (
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Full Name</Text>
              <View style={[styles.inputRow, fieldErrors.name && styles.inputRowError]}>
                <Ionicons name="person-outline" size={18} color={colors.muted} />
                <TextInput
                  style={styles.input}
                  placeholder="Mohamed Lotfy"
                  placeholderTextColor={colors.subtle}
                  value={name}
                  maxLength={LIMITS.NAME_MAX}
                  onChangeText={(text) => {
                    setName(text);
                    clearFieldError('name');
                  }}
                  returnKeyType="next"
                />
              </View>
              {!!fieldErrors.name && <Text style={styles.fieldError}>{fieldErrors.name}</Text>}
            </View>
          )}

          {/* Email */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email</Text>
            <View style={[styles.inputRow, fieldErrors.email && styles.inputRowError]}>
              <Ionicons name="mail-outline" size={18} color={colors.muted} />
              <TextInput
                style={styles.input}
                placeholder="name@example.com"
                placeholderTextColor={colors.subtle}
                value={email}
                maxLength={LIMITS.EMAIL_MAX}
                onChangeText={(text) => {
                  setEmail(text);
                  clearFieldError('email');
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
            </View>
            {!!fieldErrors.email && <Text style={styles.fieldError}>{fieldErrors.email}</Text>}
          </View>

          {/* Password */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={[styles.inputRow, fieldErrors.password && styles.inputRowError]}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.muted} />
              <TextInput
                style={styles.input}
                placeholder={isSignUp ? 'Min 8 chars, letters & numbers' : 'Enter your password'}
                placeholderTextColor={colors.subtle}
                value={password}
                maxLength={LIMITS.PASSWORD_MAX}
                onChangeText={(text) => {
                  setPassword(text);
                  clearFieldError('password');
                }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                onSubmitEditing={handleSubmit}
                returnKeyType="done"
              />
              <Pressable onPress={() => setShowPassword((prev) => !prev)} hitSlop={8}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={colors.muted}
                />
              </Pressable>
            </View>

            {/* Password Strength Meter (Sign Up) */}
            {isSignUp && password.length > 0 && (
              <View style={styles.strengthWrap}>
                <View style={styles.strengthTrack}>
                  {[1, 2, 3, 4].map((lvl) => (
                    <View
                      key={lvl}
                      style={[
                        styles.strengthSegment,
                        {
                          backgroundColor:
                            strength.score >= lvl ? strengthColor : colors.searchBorder,
                        },
                      ]}
                    />
                  ))}
                </View>
                <Text style={[styles.strengthLabel, { color: strengthColor }]}>
                  {strength.label}
                </Text>
              </View>
            )}

            {!!fieldErrors.password && (
              <Text style={styles.fieldError}>{fieldErrors.password}</Text>
            )}
          </View>

          {/* Remember Me Toggle */}
          <Pressable
            style={styles.rememberRow}
            onPress={() => setRememberMe((prev) => !prev)}
            hitSlop={6}
          >
            <Ionicons
              name={rememberMe ? 'checkbox' : 'square-outline'}
              size={18}
              color={rememberMe ? colors.accent : colors.muted}
            />
            <Text style={styles.rememberText}>Keep me logged in (Remember me)</Text>
          </Pressable>

          {/* Remaining Attempts Hint */}
          {!isSignUp && !isLocked && failedLoginAttempts > 0 && (
            <Text style={styles.attemptsHint}>
              {LIMITS.MAX_LOGIN_ATTEMPTS - failedLoginAttempts} attempt(s) remaining before
              temporary lockout.
            </Text>
          )}

          {/* Server / Lockout Error */}
          {(!!serverError || isLocked) && (
            <View style={styles.errorBox}>
              <Ionicons
                name={isLocked ? 'shield-outline' : 'alert-circle-outline'}
                size={16}
                color={colors.danger}
              />
              <Text style={styles.errorText}>
                {isLocked
                  ? `Too many failed attempts. Try again in ${lockSeconds}s.`
                  : serverError}
              </Text>
            </View>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.button,
              (pressed || isLocked) && styles.buttonPressed,
              isLocked && styles.buttonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={loading || isLocked}
          >
            {loading ? (
              <ActivityIndicator color={colors.text} size="small" />
            ) : (
              <Text style={styles.buttonText}>
                {isLocked
                  ? `Locked (${lockSeconds}s)`
                  : isSignUp
                    ? 'Create Account'
                    : 'Log In'}
              </Text>
            )}
          </Pressable>

          {/* Footer Toggle Link */}
          <Pressable
            style={styles.switchLink}
            onPress={() => switchMode(isSignUp ? 'login' : 'signup')}
          >
            <Text style={styles.switchText}>
              {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
              <Text style={styles.switchAccent}>{isSignUp ? 'Log In' : 'Sign Up'}</Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.sidebar,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.sidebarBorder,
    padding: 24,
    gap: 15,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarPreview: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: colors.accent,
    fontSize: 18,
    fontWeight: '700',
  },
  brandInfo: {
    flex: 1,
    gap: 2,
  },
  brandLabel: {
    color: colors.accent,
    fontSize: 26,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: colors.bg,
    borderRadius: 8,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.sidebarBorder,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  modeTabActive: {
    backgroundColor: colors.sidebarActive,
  },
  modeTabText: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '600',
  },
  modeTabTextActive: {
    color: colors.text,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.searchBg,
    borderWidth: 1,
    borderColor: colors.searchBorder,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  inputRowError: {
    borderColor: colors.danger,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    paddingVertical: 11,
  },
  fieldError: {
    color: colors.danger,
    fontSize: 12,
  },
  strengthWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  strengthTrack: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  strengthSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  strengthLabel: {
    fontSize: 11,
    fontWeight: '600',
    minWidth: 42,
    textAlign: 'right',
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rememberText: {
    color: colors.muted,
    fontSize: 13,
  },
  attemptsHint: {
    color: '#e5b567',
    fontSize: 12,
    textAlign: 'center',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(229, 115, 115, 0.12)',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  errorText: {
    flex: 1,
    color: colors.danger,
    fontSize: 13,
  },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 8,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 2,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    backgroundColor: colors.sidebarActive,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  switchLink: {
    alignItems: 'center',
    paddingTop: 2,
  },
  switchText: {
    color: colors.muted,
    fontSize: 13,
  },
  switchAccent: {
    color: colors.accent,
    fontWeight: '600',
  },
});
