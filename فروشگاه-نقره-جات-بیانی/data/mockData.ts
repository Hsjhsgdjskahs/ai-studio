
import { Product, Story } from '../types';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'گردنبند نقره‌ای ماه',
    price: 1250000,
    description: 'گردنبند نقره استرلینگ با آویز ماه درخشان، نمادی از زیبایی و آرامش شبانه.',
    imageUrl: 'https://picsum.photos/seed/moon-necklace/600/600',
    category: 'گردنبند',
    dateAdded: Date.now() - ONE_DAY_MS * 1, // 1 day ago
  },
  {
    id: '2',
    name: 'انگشتر نقره‌ای شاخ گوزن',
    price: 890000,
    description: 'انگشتری با طراحی منحصربه‌فرد شاخ گوزن، ساخته شده از نقره خالص برای استایلی خاص و طبیعی.',
    imageUrl: 'https://picsum.photos/seed/deer-ring/600/600',
    category: 'انگشتر',
    dateAdded: Date.now() - ONE_DAY_MS * 8, // 8 days ago
  },
  {
    id: '3',
    name: 'دستبند نقره‌ای بی‌نهایت',
    price: 950000,
    description: 'دستبند ظریف با نماد بی‌نهایت، هدیه‌ای عالی برای نشان دادن عشق و ارتباط ابدی.',
    imageUrl: 'https://picsum.photos/seed/infinity-bracelet/600/600',
    category: 'دستبند',
    dateAdded: Date.now() - ONE_DAY_MS * 15, // 15 days ago
  },
  {
    id: '4',
    name: 'گوشواره نقره‌ای ستاره‌ای',
    price: 720000,
    description: 'گوشواره‌های میخی به شکل ستاره، درخشان و زیبا، مناسب برای استفاده روزمره و مجالس.',
    imageUrl: 'https://picsum.photos/seed/star-earrings/600/600',
    category: 'گوشواره',
    dateAdded: Date.now() - ONE_DAY_MS * 4, // 4 days ago
  }
];

export const MOCK_STORIES: Story[] = [
    {
        id: 'story-1',
        imageUrl: 'https://picsum.photos/seed/story-one/540/960',
        headline: 'درخشش در هر لحظه',
        timestamp: Date.now() - 3600 * 1000 * 3, // 3 hours ago
    },
    {
        id: 'story-2',
        imageUrl: 'https://picsum.photos/seed/story-two/540/960',
        headline: 'کلکسیون جدید رسید!',
        timestamp: Date.now() - 3600 * 1000 * 8, // 8 hours ago
    },
    {
        id: 'story-3',
        imageUrl: 'https://picsum.photos/seed/story-three/540/960',
        headline: 'زیبایی در سادگی',
        timestamp: Date.now() - 3600 * 1000 * 15, // 15 hours ago
    },
];