import { ImageSourcePropType } from 'react-native';

export type Category = {
  id: string;
  title: string;
  image: ImageSourcePropType;
};

export type Ingredient = {
  id: string;
  name: string;
  image: ImageSourcePropType;
};

export type FoodItem = {
  id: string;
  categoryId: string;
  title: string;
  weight: string;
  rating: string;
  price: string;
  sizeName: string;
  sizeNumber: number;
  crust: string;
  deliveryTime: number;
  image: ImageSourcePropType;
  ingredients: Ingredient[];
};

export type CartItem = FoodItem & {
  qty: number;
};

export type OrderRecord = {
  id: string;
  userEmail: string;
  items: CartItem[];
  total: number;
  date: string;
};

export type User = {
  name: string;
  email: string;
  password?: string;
  avatar?: string;
};

export type ToastType = 'success' | 'error' | 'info';

export type ToastMessage = {
  message: string;
  type: ToastType;
  position?: 'bottom' | 'aboveFooter';
};

export type RootStackParamList = {
  Home: undefined;
  Details: { item: FoodItem };
  Orders: undefined;
  SignUp: undefined;
};
