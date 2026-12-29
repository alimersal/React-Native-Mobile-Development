import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { hideToast } from '../store/foodSlice';
import { AppDispatch, RootState } from '../store/store';
import colors from '../theme/colors';

export default function Toast() {
  const dispatch = useDispatch<AppDispatch>();
  const toast = useSelector((state: RootState) => state.food.toast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      dispatch(hideToast());
    }, 1500);
    return () => clearTimeout(timer);
  }, [toast, dispatch]);

  if (!toast) return null;

  const isError = toast.type === 'error';
  const isSuccess = toast.type === 'success';
  const bg = isError
    ? colors.danger
    : isSuccess
    ? colors.success
    : colors.text;

  const icon = isError
    ? 'alert-circle'
    : isSuccess
    ? 'check-circle'
    : 'info';

  const bottomOffset = toast.position === 'aboveFooter' ? 138 : 0;

  return (
    <View
      style={[styles.wrap, { bottom: bottomOffset }]}
      pointerEvents="box-none"
    >
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={() => dispatch(hideToast())}
        style={[styles.toast, { backgroundColor: bg }]}
      >
        <Feather name={icon} size={18} color={colors.white} />
        <Text style={styles.text} numberOfLines={2}>
          {toast.message}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 999,
  },
  toast: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    paddingHorizontal: 20,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 8,
  },
  text: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
  },
});
