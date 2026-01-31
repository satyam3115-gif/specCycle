
import { SpecItem, ItemCondition, RefurbishmentStatus } from './types';

export const MOCK_ITEMS: SpecItem[] = [
  {
    id: '1',
    brand: 'Ray-Ban',
    model: 'Aviator Classic',
    type: 'Sunglasses',
    condition: ItemCondition.EXCELLENT,
    description: 'Iconic gold frame with green lenses. Minor scratches on the tips.',
    sellerPrice: 3500,
    resalePrice: 6500,
    imageUrl: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&q=80&w=400',
    status: RefurbishmentStatus.READY_FOR_SALE
  },
  {
    id: '2',
    brand: 'Oakley',
    model: 'Holbrook',
    type: 'Sunglasses',
    condition: ItemCondition.GOOD,
    description: 'Matte black frame, Prizm Sapphire lenses. Very sturdy.',
    sellerPrice: 2500,
    resalePrice: 5000,
    imageUrl: 'https://images.unsplash.com/photo-1511499767390-a73c2331bbf3?auto=format&fit=crop&q=80&w=400',
    status: RefurbishmentStatus.READY_FOR_SALE
  },
  {
    id: '3',
    brand: 'Gucci',
    model: 'GG0006O',
    type: 'Spectacles',
    condition: ItemCondition.NEW,
    description: 'Black acetate frame with signature web detail. Never used.',
    sellerPrice: 8500,
    resalePrice: 15500,
    imageUrl: 'https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&q=80&w=400',
    status: RefurbishmentStatus.READY_FOR_SALE
  }
];
