import type { Customer, PurchaseRecord, ReturnRecord, FollowUpNote } from '@/types';

export const mockCustomers: Customer[] = [
  {
    id: 'c1',
    name: '张小姐',
    phone: '138****1234',
    avatar: 'https://picsum.photos/id/64/200/200',
    createdAt: '2026-05-10'
  },
  {
    id: 'c2',
    name: '李先生',
    phone: '139****5678',
    avatar: 'https://picsum.photos/id/91/200/200',
    createdAt: '2026-05-15'
  },
  {
    id: 'c3',
    name: '王女士',
    phone: '137****9012',
    avatar: 'https://picsum.photos/id/177/200/200',
    createdAt: '2026-05-20'
  },
  {
    id: 'c4',
    name: '陈先生',
    phone: '136****3456',
    avatar: 'https://picsum.photos/id/338/200/200',
    createdAt: '2026-06-01'
  },
  {
    id: 'c5',
    name: '刘小姐',
    phone: '135****7890',
    avatar: 'https://picsum.photos/id/1027/200/200',
    createdAt: '2026-06-05'
  },
  {
    id: 'c6',
    name: '赵先生',
    phone: '134****2345',
    avatar: 'https://picsum.photos/id/1005/200/200',
    createdAt: '2026-06-10'
  }
];

export const mockPurchaseRecords: PurchaseRecord[] = [
  {
    id: 'p1',
    customerId: 'c1',
    plantName: '绿萝',
    quantity: 3,
    price: 35,
    totalAmount: 105,
    purchaseDate: '2026-06-10',
    careAdvice: '喜半阴环境，避免阳光直射，3-5天浇一次水'
  },
  {
    id: 'p2',
    customerId: 'c1',
    plantName: '虎皮兰',
    quantity: 1,
    price: 78,
    totalAmount: 78,
    purchaseDate: '2026-06-12',
    careAdvice: '耐旱，2周浇一次水，喜充足散射光'
  },
  {
    id: 'p3',
    customerId: 'c2',
    plantName: '发财树',
    quantity: 2,
    price: 198,
    totalAmount: 396,
    purchaseDate: '2026-06-08',
    careAdvice: '喜温暖湿润，10天浇一次水，避免积水'
  },
  {
    id: 'p4',
    customerId: 'c3',
    plantName: '多肉组合',
    quantity: 1,
    price: 58,
    totalAmount: 58,
    purchaseDate: '2026-06-15',
    careAdvice: '喜充足阳光，7-10天少量浇水'
  },
  {
    id: 'p5',
    customerId: 'c4',
    plantName: '龟背竹',
    quantity: 1,
    price: 288,
    totalAmount: 288,
    purchaseDate: '2026-06-05',
    careAdvice: '喜湿润环境，7天浇一次水，可叶面喷水'
  },
  {
    id: 'p6',
    customerId: 'c5',
    plantName: '蝴蝶兰',
    quantity: 2,
    price: 128,
    totalAmount: 256,
    purchaseDate: '2026-06-14',
    careAdvice: '喜半阴，5天浇一次水，保持通风'
  }
];

export const mockReturnRecords: ReturnRecord[] = [
  {
    id: 'r1',
    customerId: 'c2',
    plantName: '发财树',
    reason: '购买后一周出现黄叶',
    type: 'exchange',
    status: 'pending',
    createdAt: '2026-06-16'
  },
  {
    id: 'r2',
    customerId: 'c5',
    plantName: '蝴蝶兰',
    reason: '花朵提前凋谢',
    type: 'return',
    status: 'processed',
    createdAt: '2026-06-15',
    processedAt: '2026-06-16'
  }
];

export const mockFollowUpNotes: FollowUpNote[] = [
  {
    id: 'f1',
    customerId: 'c1',
    content: '客户反馈绿萝长势良好，询问施肥方法',
    createdAt: '2026-06-14',
    nextFollowUp: '2026-06-21'
  },
  {
    id: 'f2',
    customerId: 'c3',
    content: '新客户，对多肉养护不熟悉，需回访指导',
    createdAt: '2026-06-16',
    nextFollowUp: '2026-06-18'
  }
];
