import { Alert } from 'react-native';
import type { ShopItemModel } from '../components/shop/ShopItemCard';
import { isDecorationItem } from '../data/shopCatalog';
import { useCurrencyStore } from '../store/useCurrencyStore';
import { useWardrobeStore } from '../store/useWardrobeStore';
import { formatCurrency } from '../utils/formatCurrency';

export function purchaseShopItem(item: ShopItemModel): boolean {
  if (item.category === '충전소') {
    Alert.alert('충전', `${item.name} 구매 (결제 연동 예정)`);
    return false;
  }

  if (item.category === '아이템') {
    Alert.alert('아이템', `${item.name} 사용 기능은 준비 중이에요.`);
    return false;
  }

  if (!isDecorationItem(item)) {
    return false;
  }

  const wardrobe = useWardrobeStore.getState();
  if (wardrobe.ownsItem(item.id)) {
    Alert.alert('이미 보유 중', '이 아이템은 옷장에 있어요. 옷장에서 착용해 보세요!');
    return false;
  }

  const currency = useCurrencyStore.getState();
  const priceLabel =
    item.priceLabel ??
    `${formatCurrency(item.price)} ${item.currency === 'coin' ? '코인' : '젬'}`;
  const balance = item.currency === 'coin' ? currency.coin : currency.gem;

  if (balance < item.price) {
    Alert.alert(
      '재화 부족',
      `${item.name} 구매에 ${priceLabel}이 필요해요.`
    );
    return false;
  }

  Alert.alert('구매하기', `${item.name}\n${priceLabel}을 사용할까요?`, [
    { text: '취소', style: 'cancel' },
    {
      text: '구매',
      onPress: () => {
        const spent =
          item.currency === 'coin'
            ? useCurrencyStore.getState().spendCoin(item.price)
            : useCurrencyStore.getState().spendGem(item.price);

        if (!spent) {
          Alert.alert('구매 실패', '재화가 부족해요.');
          return;
        }

        useWardrobeStore.getState().addOwnedItem(item.id);
        Alert.alert('구매 완료', `${item.name}이(가) 옷장에 보관됐어요!`);
      },
    },
  ]);

  return true;
}
