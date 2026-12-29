import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Category } from '../types';
import colors from '../theme/colors';

type Props = {
  item: Category;
  selected: boolean;
  onPress: () => void;
};

export default function CategoryCard({ item, selected, onPress }: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.card,
        selected ? styles.cardSelected : styles.cardDefault,
      ]}
    >
      <View style={styles.imageWrap}>
        <Image source={item.image} style={styles.image} resizeMode="contain" />
      </View>

      <Text style={[styles.title, selected && styles.titleSelected]}>
        {item.title}
      </Text>

      <View
        style={[
          styles.arrowWrap,
          { backgroundColor: selected ? colors.white : colors.secondary },
        ]}
      >
        <Feather
          name="chevron-right"
          size={12}
          color={selected ? colors.text : colors.white}
        />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 100,
    borderRadius: 20,
    marginRight: 14,
    paddingTop: 14,
    paddingBottom: 14,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark,
  },
  cardDefault: {
    backgroundColor: colors.white,
    borderColor: colors.border,
  },
  imageWrap: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  image: {
    width: 44,
    height: 44,
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  titleSelected: {
    fontWeight: '700',
  },
  arrowWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
