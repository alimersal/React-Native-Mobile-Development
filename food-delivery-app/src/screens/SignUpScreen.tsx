import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useDispatch, useSelector } from 'react-redux';
import {
  logout,
  registerUser,
  setAuthMode,
  setRememberMe,
  setUser,
  showToast,
  updateAvatar,
} from '../store/foodSlice';
import { createUserInDb, updateUserAvatarInDb } from '../api/api';
import { popularItems } from '../data/foodData';
import { AppDispatch, RootState } from '../store/store';
import { RootStackParamList } from '../types';
import colors from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'SignUp'>;

type Errors = {
  name?: string;
  email?: string;
  password?: string;
  confirm?: string;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_REGEX = /^[A-Za-z\s]+$/;

const compressAvatarWeb = (src: string, size = 180): Promise<string> =>
  new Promise((resolve) => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      resolve(src);
      return;
    }
    const img = new (window as unknown as { Image: new () => HTMLImageElement }).Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(src);
        return;
      }
      const min = Math.min(img.width, img.height);
      const sx = (img.width - min) / 2;
      const sy = (img.height - min) / 2;
      ctx.drawImage(img, sx, sy, min, min, 0, 0, size, size);
      resolve(canvas.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });

export default function SignUpScreen({ navigation }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.food.user);
  const registeredUsers = useSelector(
    (state: RootState) => state.food.registeredUsers
  );
  const orderHistory = useSelector((state: RootState) =>
    user
      ? state.food.orderHistory.filter(
          (order) => order.userEmail.toLowerCase() === user.email.toLowerCase()
        )
      : []
  );

  const mode = useSelector((state: RootState) => state.food.authMode);
  const rememberMe = useSelector((state: RootState) => state.food.rememberMe);
  const setMode = (next: 'signup' | 'login') => dispatch(setAuthMode(next));
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [avatar, setAvatar] = useState<string | undefined>(undefined);
  const [errors, setErrors] = useState<Errors>({});
  const [showMatch, setShowMatch] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const errorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const matchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (navTimer.current) clearTimeout(navTimer.current);
      if (errorTimer.current) clearTimeout(errorTimer.current);
      if (matchTimer.current) clearTimeout(matchTimer.current);
    };
  }, []);

  const flashMatch = () => {
    if (matchTimer.current) clearTimeout(matchTimer.current);
    setShowMatch(true);
    matchTimer.current = setTimeout(() => {
      setShowMatch(false);
    }, 1500);
  };

  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const rawUri = asset.base64
        ? `data:image/jpeg;base64,${asset.base64}`
        : asset.uri;
      const uri = await compressAvatarWeb(rawUri);
      setAvatar(uri);
      dispatch(
        showToast({
          message: 'Profile photo updated!',
          type: 'success',
          position: 'bottom',
        })
      );
    }
  };

  const pickProfileAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const rawUri = asset.base64
        ? `data:image/jpeg;base64,${asset.base64}`
        : asset.uri;
      const uri = await compressAvatarWeb(rawUri);
      dispatch(updateAvatar(uri));
      if (user) {
        updateUserAvatarInDb(user.email, uri);
      }
      dispatch(
        showToast({
          message: 'Profile photo updated!',
          type: 'success',
          position: 'bottom',
        })
      );
    }
  };

  const validateField = (
    field: keyof Errors,
    value: string,
    currentPassword = password
  ): string | undefined => {
    const trimmed = value.trim();

    if (field === 'name' && mode === 'signup') {
      if (!trimmed) return 'Full name is required';
      if (trimmed.length < 3) return 'Name must be at least 3 characters';
      if (!NAME_REGEX.test(trimmed)) return 'Use English letters only';
    }

    if (field === 'email') {
      const cleanEmail = trimmed.toLowerCase();
      if (!cleanEmail) return 'Email is required';
      if (!EMAIL_REGEX.test(cleanEmail)) return 'Enter a valid email address';
      const isRegistered = registeredUsers.some(
        (u) => u.email.toLowerCase() === cleanEmail
      );
      if (mode === 'signup' && isRegistered) {
        return 'This email is already registered';
      }
      if (mode === 'login' && !isRegistered) {
        return 'Account not found. Please sign up first';
      }
    }

    if (field === 'password') {
      if (!value) return 'Password is required';
      if (mode === 'signup') {
        if (value.length < 6) return 'Password must be at least 6 characters';
        if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
          return 'Include at least one letter and one number';
        }
      }
    }

    if (field === 'confirm' && mode === 'signup') {
      if (!value) return 'Please confirm your password';
      if (value !== currentPassword) return 'Passwords do not match';
    }

    return undefined;
  };

  const handleChange = (field: keyof Errors, value: string) => {
    if (field === 'name') setName(value);
    if (field === 'email') setEmail(value);
    if (field === 'password') setPassword(value);
    if (field === 'confirm') setConfirm(value);

    if (
      mode === 'signup' &&
      (field === 'confirm' || (field === 'password' && confirm.length > 0))
    ) {
      const nextConfirm = field === 'confirm' ? value : confirm;
      const nextPassword = field === 'password' ? value : password;
      const isMatched =
        nextConfirm.length > 0 &&
        nextPassword.length > 0 &&
        nextConfirm === nextPassword;
      if (isMatched) {
        flashMatch();
      } else {
        if (matchTimer.current) clearTimeout(matchTimer.current);
        setShowMatch(false);
      }
    }

    setErrors((prev) => {
      const next: Errors = { ...prev };
      let changed = false;

      if (prev[field]) {
        const msg = validateField(
          field,
          value,
          field === 'password' ? value : password
        );
        if (msg !== prev[field]) {
          if (msg) next[field] = msg;
          else delete next[field];
          changed = true;
        }
      }

      if (
        mode === 'signup' &&
        (field === 'confirm' || (field === 'password' && confirm.length > 0))
      ) {
        const nextConfirm = field === 'confirm' ? value : confirm;
        const nextPassword = field === 'password' ? value : password;
        const confirmMsg = nextConfirm
          ? nextConfirm !== nextPassword
            ? 'Passwords do not match'
            : undefined
          : undefined;
        if (confirmMsg !== prev.confirm) {
          if (confirmMsg) next.confirm = confirmMsg;
          else delete next.confirm;
          changed = true;
        }
      }

      return changed ? next : prev;
    });
  };

  const handleBlur = (field: keyof Errors) => {
    if (field === 'email' && email.trim().length > 0) {
      const msg = validateField('email', email);
      setErrors((prev) => {
        const next = { ...prev };
        if (msg) next.email = msg;
        else delete next.email;
        return next;
      });
    }

    if (field === 'confirm' && mode === 'signup' && confirm.length > 0) {
      const msg = validateField('confirm', confirm, password);
      setErrors((prev) => {
        const next = { ...prev };
        if (msg) next.confirm = msg;
        else delete next.confirm;
        return next;
      });
    }
  };

  const validate = () => {
    const next: Errors = {};
    const fields: (keyof Errors)[] =
      mode === 'signup'
        ? ['name', 'email', 'password', 'confirm']
        : ['email', 'password'];
    const values: Record<keyof Errors, string> = {
      name,
      email,
      password,
      confirm,
    };

    for (const field of fields) {
      const msg = validateField(field, values[field]);
      if (msg) next[field] = msg;
    }

    setErrors(next);

    if (errorTimer.current) clearTimeout(errorTimer.current);
    const hasEmptyError = fields.some((field) => !values[field].trim());
    if (hasEmptyError) {
      errorTimer.current = setTimeout(() => {
        setErrors((prev) => {
          const updated: Errors = { ...prev };
          for (const field of fields) {
            if (!values[field].trim() && updated[field] === next[field]) {
              delete updated[field];
            }
          }
          return updated;
        });
      }, 2000);
    }

    return Object.keys(next).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const cleanEmail = email.trim().toLowerCase();

    if (mode === 'signup') {
      const newUser = {
        name: name.trim(),
        email: cleanEmail,
        password,
        avatar,
      };
      dispatch(
        showToast({
          message: 'Account created successfully!',
          type: 'success',
          position: 'bottom',
        })
      );
      if (navTimer.current) clearTimeout(navTimer.current);
      navTimer.current = setTimeout(() => {
        dispatch(registerUser(newUser));
        createUserInDb(newUser);
        navigation.navigate('Home');
      }, 1500);
      return;
    }

    const found = registeredUsers.find(
      (entry) => entry.email.toLowerCase() === cleanEmail
    );
    if (!found) {
      setErrors({ email: 'Account not found. Please sign up first' });
      return;
    }
    if (found.password !== password) {
      setErrors({ password: 'Incorrect password' });
      return;
    }

    dispatch(
      showToast({
        message: 'Signed in successfully!',
        type: 'success',
        position: 'bottom',
      })
    );
    if (navTimer.current) clearTimeout(navTimer.current);
    navTimer.current = setTimeout(() => {
      dispatch(setUser(found));
      navigation.navigate('Home');
    }, 1500);
  };

  if (user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Feather name="chevron-left" size={18} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={styles.spacer} />
        </View>

        <View style={styles.profileCard}>
          <View style={styles.profileAvatarWrap}>
            <TouchableOpacity activeOpacity={0.85} onPress={pickProfileAvatar}>
              <Image
                source={
                  user.avatar && !user.avatar.startsWith('blob:')
                    ? { uri: user.avatar }
                    : require('../../Assets/default-avatar.png')
                }
                style={styles.profileAvatar}
              />
              <View style={styles.profileCameraBadge}>
                <Feather name="camera" size={13} color={colors.text} />
              </View>
            </TouchableOpacity>

            {user.avatar && (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  dispatch(updateAvatar(undefined));
                  updateUserAvatarInDb(user.email, undefined);
                }}
                style={styles.profileDeleteBadge}
              >
                <Feather name="trash-2" size={12} color={colors.white} />
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.profileName}>{user.name}</Text>
          <Text style={styles.profileEmail}>{user.email}</Text>

          <View style={styles.profileActions}>
            <TouchableOpacity
              onPress={() => navigation.navigate('Orders')}
              style={styles.actionBtn}
            >
              <Feather name="shopping-bag" size={15} color={colors.text} />
              <Text style={styles.actionBtnText}>My Orders</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => dispatch(logout())}
              style={styles.logoutBtn}
            >
              <Feather name="log-out" size={15} color={colors.secondary} />
              <Text style={styles.logoutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.historyTitle}>Order History</Text>
        <FlatList
          data={orderHistory}
          keyExtractor={(order) => order.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.historyList}
          ListEmptyComponent={
            <View style={styles.historyEmpty}>
              <Feather name="clock" size={28} color={colors.textLight} />
              <Text style={styles.historyEmptyText}>No past orders yet</Text>
            </View>
          }
          renderItem={({ item: order }) => {
            const isExpanded = expandedOrderId === order.id;
            const totalItems = order.items.reduce((sum, i) => sum + i.qty, 0);

            return (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() =>
                  setExpandedOrderId(isExpanded ? null : order.id)
                }
                style={[
                  styles.historyCard,
                  isExpanded && styles.historyCardExpanded,
                ]}
              >
                <View style={styles.historyTop}>
                  <View style={styles.historyMeta}>
                    <View style={styles.historyIconBox}>
                      <Feather
                        name="shopping-bag"
                        size={15}
                        color={colors.text}
                      />
                    </View>
                    <View>
                      <Text style={styles.historyId}>
                        Order #{order.id.slice(-4)}
                      </Text>
                      <Text style={styles.historyDate}>
                        {order.date} · {totalItems}{' '}
                        {totalItems === 1 ? 'item' : 'items'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.historyRight}>
                    <Text style={styles.historyTotal}>
                      ${order.total.toFixed(2)}
                    </Text>
                    <Feather
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color={colors.textMuted}
                    />
                  </View>
                </View>

                {isExpanded && (
                  <View style={styles.historyDetails}>
                    <View style={styles.historyDivider} />
                    {order.items.map((entry) => {
                      const matched = popularItems.find(
                        (p) => p.id === entry.id
                      );
                      return (
                        <View key={entry.id} style={styles.historyItemRow}>
                          <Image
                            source={matched?.image ?? entry.image}
                            style={styles.historyItemImg}
                            resizeMode="contain"
                          />
                          <View style={styles.historyItemInfo}>
                            <Text style={styles.historyItemName}>
                              {entry.title}
                            </Text>
                            <Text style={styles.historyItemMeta}>
                              Qty {entry.qty} × ${entry.price}
                            </Text>
                          </View>
                          <Text style={styles.historyItemPrice}>
                            ${(Number(entry.price) * entry.qty).toFixed(2)}
                          </Text>
                        </View>
                      );
                    })}

                    <View style={styles.historyFooter}>
                      <View style={styles.statusPill}>
                        <Feather
                          name="check-circle"
                          size={12}
                          color={colors.success}
                        />
                        <Text style={styles.statusText}>Completed</Text>
                      </View>
                      <Text style={styles.historySummary}>
                        Total: ${order.total.toFixed(2)}
                      </Text>
                    </View>
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Feather name="chevron-left" size={18} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          <Text style={styles.subtitle}>
            {mode === 'signup' ? 'Create account' : 'Welcome back'}
          </Text>
          <Text style={styles.title}>
            {mode === 'signup' ? 'Sign Up' : 'Login'}
          </Text>

          <View style={styles.tabs}>
            <TouchableOpacity
              onPress={() => {
                setMode('signup');
                setErrors({});
              }}
              style={[styles.tab, mode === 'signup' && styles.tabActive]}
            >
              <Text
                style={[
                  styles.tabText,
                  mode === 'signup' && styles.tabTextActive,
                ]}
              >
                Sign Up
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setMode('login');
                setErrors({});
              }}
              style={[styles.tab, mode === 'login' && styles.tabActive]}
            >
              <Text
                style={[
                  styles.tabText,
                  mode === 'login' && styles.tabTextActive,
                ]}
              >
                Login
              </Text>
            </TouchableOpacity>
          </View>

          {mode === 'signup' && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={pickAvatar}
              style={styles.avatarWrap}
            >
              <Image
                source={
                  avatar
                    ? { uri: avatar }
                    : require('../../Assets/default-avatar.png')
                }
                style={styles.uploadAvatar}
              />
              <View style={styles.cameraBadge}>
                <Feather name="camera" size={13} color={colors.text} />
              </View>
              <Text style={styles.avatarHint}>Optional photo</Text>
            </TouchableOpacity>
          )}

          {mode === 'signup' && (
            <View style={styles.field}>
              <TextInput
                value={name}
                onChangeText={(value) => handleChange('name', value)}
                placeholder="Full name"
                placeholderTextColor={colors.textMuted}
                style={[styles.input, errors.name && styles.inputError]}
              />
              {errors.name && <Text style={styles.error}>{errors.name}</Text>}
            </View>
          )}

          <View style={styles.field}>
            <TextInput
              value={email}
              onChangeText={(value) => handleChange('email', value)}
              onBlur={() => handleBlur('email')}
              placeholder="Email address"
              placeholderTextColor={colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              style={[styles.input, errors.email && styles.inputError]}
            />
            {errors.email && <Text style={styles.error}>{errors.email}</Text>}
          </View>

          <View style={styles.field}>
            <TextInput
              value={password}
              onChangeText={(value) => handleChange('password', value)}
              placeholder="Password"
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              style={[styles.input, errors.password && styles.inputError]}
            />
            {errors.password && (
              <Text style={styles.error}>{errors.password}</Text>
            )}
          </View>

          {mode === 'signup' && (
            <View style={styles.field}>
              <TextInput
                value={confirm}
                onChangeText={(value) => handleChange('confirm', value)}
                onBlur={() => handleBlur('confirm')}
                placeholder="Confirm password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                style={[
                  styles.input,
                  errors.confirm && styles.inputError,
                  showMatch && styles.inputSuccess,
                ]}
              />
              {errors.confirm ? (
                <Text style={styles.error}>{errors.confirm}</Text>
              ) : (
                showMatch && (
                  <Text style={styles.successText}>Passwords match</Text>
                )
              )}
            </View>
          )}

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => dispatch(setRememberMe(!rememberMe))}
            style={styles.rememberRow}
          >
            <View
              style={[styles.checkbox, rememberMe && styles.checkboxChecked]}
            >
              {rememberMe && (
                <Feather name="check" size={12} color={colors.text} />
              )}
            </View>
            <Text style={styles.rememberText}>
              Keep me logged in (Remember me)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleSubmit}
            style={styles.btn}
          >
            <Text style={styles.btnText}>
              {mode === 'signup' ? 'Create Account' : 'Sign In'}
            </Text>
            <Feather name="chevron-right" size={18} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  spacer: {
    width: 40,
  },
  body: {
    paddingHorizontal: 20,
    marginTop: 14,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '500',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 14,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 13,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
  },
  tab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.text,
    fontWeight: '700',
  },
  avatarWrap: {
    alignSelf: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  uploadAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: colors.white,
  },
  cameraBadge: {
    position: 'absolute',
    right: 2,
    top: 48,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarHint: {
    marginTop: 4,
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '500',
  },
  field: {
    marginBottom: 10,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.text,
    ...(Platform.OS === 'web'
      ? ({ outlineStyle: 'none', outlineWidth: 0 } as object)
      : {}),
  },
  inputError: {
    borderColor: colors.danger,
  },
  inputSuccess: {
    borderColor: colors.success,
  },
  error: {
    marginTop: 4,
    marginLeft: 6,
    fontSize: 11,
    color: colors.danger,
    fontWeight: '500',
  },
  successText: {
    marginTop: 4,
    marginLeft: 6,
    fontSize: 11,
    color: colors.success,
    fontWeight: '600',
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  checkbox: {
    width: 19,
    height: 19,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.textLight,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark,
  },
  rememberText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 50,
    paddingVertical: 15,
    marginTop: 8,
    width: '100%',
  },
  btnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  profileCard: {
    marginHorizontal: 20,
    marginTop: 18,
    padding: 20,
    borderRadius: 22,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  profileAvatarWrap: {
    position: 'relative',
    marginBottom: 10,
  },
  profileAvatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 2,
    borderColor: colors.border,
  },
  profileCameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileDeleteBadge: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.secondary,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileName: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.text,
  },
  profileEmail: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
    marginBottom: 16,
  },
  profileActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: 50,
    paddingVertical: 12,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  logoutBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: colors.secondary,
  },
  logoutText: {
    color: colors.secondary,
    fontSize: 13,
    fontWeight: '700',
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    paddingHorizontal: 20,
    marginTop: 22,
    marginBottom: 10,
  },
  historyList: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  historyCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  historyCardExpanded: {
    borderColor: colors.primary,
  },
  historyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  historyIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#FFF7D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyId: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  historyDate: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textMuted,
    marginTop: 2,
  },
  historyRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  historyTotal: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.price,
  },
  historyDetails: {
    marginTop: 12,
  },
  historyDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 12,
  },
  historyItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  historyItemImg: {
    width: 44,
    height: 34,
  },
  historyItemInfo: {
    flex: 1,
    marginLeft: 10,
  },
  historyItemName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  historyItemMeta: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  historyItemPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  historyFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.successLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.success,
  },
  historySummary: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.text,
  },
  historyEmpty: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  historyEmptyText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
});
