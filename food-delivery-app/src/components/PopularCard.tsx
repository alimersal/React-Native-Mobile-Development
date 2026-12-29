import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { FoodItem } from '../types';
import colors from '../theme/colors';

type Props = {
  item: FoodItem;
  inCart: boolean;
  onPress: () => void;
  onToggleCart: () => void;
};

export default function PopularCard({
  item,
  inCart,
  onPress,
  onToggleCart,
}: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.92}
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.left}>
        <View style={styles.contentTop}>
          <View style={styles.topRow}>
            <MaterialCommunityIcons
              name="crown"
              size={13}
              color={colors.primaryDark}
            />
            <Text style={styles.topText}>top of the week</Text>
          </View>

          <Text style={styles.title} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.weight}>Weight {item.weight}</Text>
        </View>

        <View style={styles.bottomRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onToggleCart}
            style={[styles.addBtn, inCart && styles.addBtnActive]}
          >
            <Feather
              name={inCart ? 'check' : 'plus'}
              size={15}
              color={inCart ? colors.white : colors.text}
            />
          </TouchableOpacity>

          <View style={styles.rating}>
            <MaterialCommunityIcons name="star" size={12} color={colors.text} />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        </View>
      </View>

      <View style={styles.right}>
        <Image source={item.image} style={styles.image} resizeMode="contain" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 22,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    height: 126,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  left: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: 14,
  },
  contentTop: {
    paddingLeft: 16,
    paddingRight: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  topText: {
    marginLeft: 5,
    fontSize: 11,
    fontWeight: '600',
    color: colors.text,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  weight: {
    marginTop: 2,
    fontSize: 11,
    color: colors.textMuted,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 30,
    paddingVertical: 11,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnActive: {
    backgroundColor: colors.success,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 14,
  },
  ratingText: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
  },
  right: {
    width: 132,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: 10,
    paddingVertical: 10,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
