import React, { useEffect, useRef } from 'react';
import {
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import {
  placeOrder,
  removeFromCart,
  showToast,
  updateQty,
} from '../store/foodSlice';
import { createOrderInDb } from '../api/api';
import { AppDispatch, RootState } from '../store/store';
import { RootStackParamList } from '../types';
import colors from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Orders'>;

export default function OrdersScreen({ navigation }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const cart = useSelector((state: RootState) => state.food.cart);
  const user = useSelector((state: RootState) => state.food.user);
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submitting = useRef(false);

  useEffect(() => {
    return () => {
      if (navTimer.current) clearTimeout(navTimer.current);
    };
  }, []);

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.qty,
    0
  );

  const handleCheckout = () => {
    if (submitting.current) return;
    submitting.current = true;

    if (!user) {
      dispatch(
        showToast({
          message: 'Please sign in to place your order.',
          type: 'error',
          position: 'aboveFooter',
        })
      );
      if (navTimer.current) clearTimeout(navTimer.current);
      navTimer.current = setTimeout(() => {
        submitting.current = false;
        navigation.navigate('SignUp');
      }, 1500);
      return;
    }

    dispatch(
      showToast({
        message: 'Order placed successfully!',
        type: 'success',
        position: 'aboveFooter',
      })
    );
    if (navTimer.current) clearTimeout(navTimer.current);
    navTimer.current = setTimeout(() => {
      const orderRecord = {
        id: String(Date.now()),
        userEmail: user.email,
        items: cart.map((entry) => ({ ...entry })),
        total,
        date: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      };
      dispatch(placeOrder({ userEmail: user.email, total }));
      createOrderInDb(orderRecord);
      submitting.current = false;
      navigation.navigate('Home');
    }, 1500);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Feather name="chevron-left" size={18} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Orders</Text>
        <View style={styles.spacer} />
      </View>

      {cart.length === 0 ? (
        <View style={styles.empty}>
          <Feather name="shopping-bag" size={48} color={colors.textLight} />
          <Text style={styles.emptyTitle}>Your order list is empty</Text>
          <Text style={styles.emptySub}>
            Tap + on any meal to add it here.
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Home')}
            style={styles.browseBtn}
          >
            <Text style={styles.browseText}>Browse Menu</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={cart}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <View style={styles.itemCard}>
                <Image
                  source={item.image}
                  style={styles.itemImg}
                  resizeMode="contain"
                />

                <View style={styles.itemInfo}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemPrice}>
                    ${(Number(item.price) * item.qty).toFixed(2)}
                  </Text>

                  <View style={styles.qtyRow}>
                    <TouchableOpacity
                      onPress={() =>
                        dispatch(updateQty({ id: item.id, delta: -1 }))
                      }
                      style={styles.qtyBtn}
                    >
                      <Feather name="minus" size={14} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.qty}</Text>
                    <TouchableOpacity
                      onPress={() =>
                        dispatch(updateQty({ id: item.id, delta: 1 }))
                      }
                      style={[styles.qtyBtn, styles.qtyBtnPlus]}
                    >
                      <Feather name="plus" size={14} color={colors.text} />
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() => dispatch(removeFromCart(item.id))}
                  style={styles.removeBtn}
                >
                  <Feather name="trash-2" size={16} color={colors.secondary} />
                </TouchableOpacity>
              </View>
            )}
          />

          <View style={styles.footer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleCheckout}
              style={styles.orderBtn}
            >
              <Text style={styles.orderText}>Confirm Order</Text>
              <Feather name="chevron-right" size={18} color={colors.text} />
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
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
  list: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    marginBottom: 12,
  },
  itemImg: {
    width: 74,
    height: 58,
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.price,
    marginTop: 2,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 10,
  },
  qtyBtn: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnPlus: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  qtyText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    minWidth: 18,
    textAlign: 'center',
  },
  removeBtn: {
    padding: 8,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 24,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  totalLabel: {
    fontSize: 15,
    color: colors.textMuted,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },
  orderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 50,
    gap: 6,
  },
  orderText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginTop: 16,
  },
  emptySub: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 6,
    textAlign: 'center',
  },
  browseBtn: {
    marginTop: 22,
    backgroundColor: colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 50,
  },
  browseText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
});
