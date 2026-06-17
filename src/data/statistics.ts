import type { StatisticsData } from '@/types';

export const mockStatistics: StatisticsData = {
  hotSales: [
    { name: '绿萝', count: 56, amount: 1960 },
    { name: '虎皮兰', count: 38, amount: 2964 },
    { name: '仙人掌', count: 32, amount: 1024 },
    { name: '吊兰', count: 28, amount: 1064 },
    { name: '多肉组合', count: 24, amount: 1392 }
  ],
  loss: [
    { name: '蝴蝶兰', count: 5, reason: '花期养护不当' },
    { name: '红掌', count: 3, reason: '温度过低' },
    { name: '文竹', count: 2, reason: '浇水过多' },
    { name: '富贵竹', count: 4, reason: '水质问题' }
  ],
  afterSales: [
    { problem: '叶片发黄', count: 12 },
    { problem: '烂根', count: 5 },
    { problem: '虫害', count: 3 },
    { problem: '掉叶', count: 4 },
    { problem: '不开花', count: 2 }
  ],
  workload: [
    { day: '周一', count: 12 },
    { day: '周二', count: 8 },
    { day: '周三', count: 15 },
    { day: '周四', count: 10 },
    { day: '周五', count: 6 },
    { day: '周六', count: 18 },
    { day: '周日', count: 4 }
  ]
};
