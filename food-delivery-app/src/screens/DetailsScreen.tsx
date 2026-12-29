import React from 'react';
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
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { toggleCartItem, toggleFavorite } from '../store/foodSlice';
import { popularItems } from '../data/foodData';
import { AppDispatch, RootState } from '../store/store';
import { RootStackParamList } from '../types';
import colors from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Details'>;

export default function DetailsScreen({ route, navigation }: Props) {
  const item =
    popularItems.find((entry) => entry.id === route.params.item.id) ??
    route.params.item;
  const dispatch = useDispatch<AppDispatch>();
  const isFav = useSelector((state: RootState) =>
    state.food.favorites.includes(item.id)
  );
  const inCart = useSelector((state: RootState) =>
    state.food.cart.some((entry) => entry.id === item.id)
  );

  const isPizza = item.categoryId === '1';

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

          <TouchableOpacity
            onPress={() => dispatch(toggleFavorite(item.id))}
            style={styles.favBtn}
          >
            <MaterialCommunityIcons
              name={isFav ? 'star' : 'star-outline'}
              size={18}
              color={colors.white}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.titleWrap}>
          <Text style={styles.title}>{item.title.replace(' ', '\n')}</Text>
          <Text style={styles.price}>${item.price}</Text>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.infoLeft}>
            <View style={styles.infoBlock}>
              <Text style={styles.infoLabel}>Size</Text>
              <Text style={styles.infoValue}>
                {item.sizeName} {isPizza ? `${item.sizeNumber}"` : ''}
              </Text>
            </View>

            <View style={styles.infoBlock}>
              <Text style={styles.infoLabel}>
                {isPizza ? 'Crust' : 'Serving'}
              </Text>
              <Text style={styles.infoValue}>{item.crust}</Text>
            </View>

            <View style={styles.infoBlock}>
              <Text style={styles.infoLabel}>Delivery in</Text>
              <Text style={styles.infoValue}>{item.deliveryTime} min</Text>
            </View>

            <View style={styles.infoBlockLast}>
              <Text style={styles.infoLabel}>Weight</Text>
              <Text style={styles.infoValue}>{item.weight}</Text>
            </View>
          </View>

          <View style={styles.imageWrap}>
            <Image
              source={item.image}
              style={styles.foodImage}
              resizeMode="contain"
            />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Ingredients</Text>
        <View>
          <FlatList
            data={item.ingredients}
            keyExtractor={(ing) => ing.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.ingredientList}
            renderItem={({ item: ing }) => (
              <View style={styles.ingredientCard}>
                <Image
                  source={ing.image}
                  style={styles.ingredientImg}
                  resizeMode="contain"
                />
                <Text style={styles.ingredientName}>{ing.name}</Text>
              </View>
            )}
          />
        </View>

        <View style={styles.bottomWrap}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => dispatch(toggleCartItem(item))}
            style={[styles.orderBtn, inCart && styles.orderBtnAdded]}
          >
            <Text style={[styles.orderText, inCart && styles.orderTextAdded]}>
              {inCart ? 'Added to order' : 'Place an order'}
            </Text>
            <Feather
              name={inCart ? 'check' : 'chevron-right'}
              size={18}
              color={inCart ? colors.white : colors.text}
            />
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
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  favBtn: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    paddingHorizontal: 20,
    marginTop: 18,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    lineHeight: 34,
  },
  price: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.price,
    marginTop: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingHorizontal: 20,
    gap: 10,
  },
  infoLeft: {
    width: 118,
  },
  infoBlock: {
    marginBottom: 12,
  },
  infoBlockLast: {
    marginBottom: 0,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '500',
  },
  infoValue: {
    marginTop: 2,
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  imageWrap: {
    flex: 1,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  foodImage: {
    width: '100%',
    height: '100%',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    paddingHorizontal: 20,
    marginTop: 22,
  },
  ingredientList: {
    paddingLeft: 20,
    paddingRight: 8,
    paddingVertical: 12,
  },
  ingredientCard: {
    width: 82,
    height: 84,
    borderRadius: 15,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    padding: 8,
  },
  ingredientImg: {
    width: 46,
    height: 40,
  },
  ingredientName: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
    marginTop: 4,
  },
  bottomWrap: {
    marginTop: 'auto',
    paddingHorizontal: 20,
    paddingTop: 12,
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
  orderBtnAdded: {
    backgroundColor: colors.success,
  },
  orderText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  orderTextAdded: {
    color: colors.white,
  },
});
