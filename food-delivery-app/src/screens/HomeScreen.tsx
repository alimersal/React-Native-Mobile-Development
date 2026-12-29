import React, { useEffect, useState } from 'react';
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
import { useDispatch, useSelector } from 'react-redux';
import CategoryCard from '../components/CategoryCard';
import PopularCard from '../components/PopularCard';
import { categories, popularItems } from '../data/foodData';
import { fetchFeaturedUser } from '../api/api';
import { setCategory, toggleCartItem } from '../store/foodSlice';
import { AppDispatch, RootState } from '../store/store';
import { FoodItem, RootStackParamList } from '../types';
import colors from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const selectedCategoryId = useSelector(
    (state: RootState) => state.food.selectedCategoryId
  );
  const cart = useSelector((state: RootState) => state.food.cart);
  const user = useSelector((state: RootState) => state.food.user);
  const [search, setSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const cartCount = cart.reduce((sum, entry) => sum + entry.qty, 0);

  useEffect(() => {
    fetchFeaturedUser();
  }, []);

  const filteredItems = popularItems.filter((item) => {
    const matchCategory = item.categoryId === selectedCategoryId;
    const matchSearch = item.title
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    return matchCategory && matchSearch;
  });

  const handleToggleCart = (item: FoodItem) => {
    dispatch(toggleCartItem(item));
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => navigation.navigate('SignUp')}
            style={styles.profileRow}
          >
            <Image
              source={
                user?.avatar && !user.avatar.startsWith('blob:')
                  ? { uri: user.avatar }
                  : require('../../Assets/default-avatar.png')
              }
              style={styles.avatar}
              resizeMode="cover"
            />
            <View style={styles.greetingWrap}>
              <Text style={styles.greeting} numberOfLines={1}>
                {user ? user.name : 'Guest'}
              </Text>
              <Text style={styles.greetingSub}>
                {user ? 'Profile' : 'Sign in'}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.headerRight}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Orders')}
              style={styles.iconBtn}
            >
              <Feather name="shopping-bag" size={18} color={colors.text} />
              {cartCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{cartCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => navigation.navigate('SignUp')}
              style={styles.iconBtn}
            >
              <Feather name="menu" size={19} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.titles}>
          <Text style={styles.subtitle}>Food</Text>
          <Text style={styles.title}>Delivery</Text>
        </View>

        <View style={[styles.searchRow, searchFocused && styles.searchRowFocused]}>
          <Feather
            name="search"
            size={15}
            color={searchFocused ? colors.primaryDark : colors.textMuted}
          />
          <TextInput
            value={search}
            onChangeText={setSearch}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Search..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Feather name="x" size={15} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.sectionTitle}>Categories</Text>
        <View>
          <FlatList
            data={categories}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
            renderItem={({ item }) => (
              <CategoryCard
                item={item}
                selected={item.id === selectedCategoryId}
                onPress={() => dispatch(setCategory(item.id))}
              />
            )}
          />
        </View>

        <Text style={[styles.sectionTitle, styles.popularTitle]}>Popular</Text>
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.popularList}
          renderItem={({ item }) => (
            <PopularCard
              item={item}
              inCart={cart.some((entry) => entry.id === item.id)}
              onPress={() => navigation.navigate('Details', { item })}
              onToggleCart={() => handleToggleCart(item)}
            />
          )}
        />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  profileRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginRight: 10,
  },
  greetingWrap: {
    flex: 1,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: colors.white,
  },
  greeting: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  greetingSub: {
    fontSize: 11,
    color: colors.textMuted,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '700',
  },
  titles: {
    marginTop: 14,
    paddingHorizontal: 20,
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
    lineHeight: 32,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    marginHorizontal: 20,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  searchRowFocused: {
    borderColor: colors.primary,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: colors.text,
    ...(Platform.OS === 'web'
      ? ({ outlineStyle: 'none', outlineWidth: 0 } as object)
      : {}),
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    paddingHorizontal: 20,
    marginTop: 16,
  },
  categoryList: {
    paddingLeft: 20,
    paddingRight: 6,
    paddingTop: 10,
    paddingBottom: 6,
  },
  popularTitle: {
    marginTop: 14,
    marginBottom: 8,
  },
  popularList: {
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
});
