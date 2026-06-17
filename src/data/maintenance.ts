import type { MaintenanceRecord, MaintenanceCycle } from '@/types';

export const mockMaintenanceCycles: Record<string, MaintenanceCycle> = {
  '1': { watering: 3, pruning: 30, repotting: 180, fertilizing: 60 },
  '2': { watering: 7, pruning: 60, repotting: 365, fertilizing: 90 },
  '3': { watering: 10, pruning: 60, repotting: 365, fertilizing: 90 },
  '4': { watering: 7, pruning: 90, repotting: 365, fertilizing: 60 },
  '5': { watering: 14, pruning: 60, repotting: 365, fertilizing: 120 },
  '6': { watering: 5, pruning: 30, repotting: 180, fertilizing: 30 },
  '7': { watering: 3, pruning: 60, repotting: 180, fertilizing: 60 },
  '8': { watering: 14, pruning: 90, repotting: 365, fertilizing: 90 },
  '9': { watering: 21, pruning: 180, repotting: 365, fertilizing: 180 },
  '10': { watering: 7, pruning: 30, repotting: 90, fertilizing: 30 },
  '11': { watering: 4, pruning: 30, repotting: 180, fertilizing: 60 },
  '12': { watering: 5, pruning: 30, repotting: 180, fertilizing: 30 }
};

export const mockMaintenanceRecords: MaintenanceRecord[] = [
  {
    id: 'm1',
    plantId: '1',
    plantName: '绿萝',
    type: 'watering',
    typeName: '浇水',
    scheduledAt: '2026-06-17 09:00',
    status: 'pending',
    note: ''
  },
  {
    id: 'm2',
    plantId: '3',
    plantName: '发财树',
    type: 'watering',
    typeName: '浇水',
    scheduledAt: '2026-06-17 10:00',
    status: 'pending',
    note: ''
  },
  {
    id: 'm3',
    plantId: '4',
    plantName: '龟背竹',
    type: 'fertilizing',
    typeName: '施肥',
    scheduledAt: '2026-06-17 14:00',
    status: 'pending',
    note: '使用缓释肥'
  },
  {
    id: 'm4',
    plantId: '2',
    plantName: '多肉组合',
    type: 'watering',
    typeName: '浇水',
    scheduledAt: '2026-06-16 09:00',
    completedAt: '2026-06-16 09:30',
    status: 'completed',
    note: '少量浇水',
    photo: 'https://picsum.photos/id/150/400/300'
  },
  {
    id: 'm5',
    plantId: '6',
    plantName: '蝴蝶兰',
    type: 'watering',
    typeName: '浇水',
    scheduledAt: '2026-06-15 10:00',
    status: 'overdue',
    note: ''
  },
  {
    id: 'm6',
    plantId: '12',
    plantName: '红掌',
    type: 'pruning',
    typeName: '修剪',
    scheduledAt: '2026-06-18 15:00',
    status: 'pending',
    note: '剪除黄叶'
  },
  {
    id: 'm7',
    plantId: '7',
    plantName: '文竹',
    type: 'watering',
    typeName: '浇水',
    scheduledAt: '2026-06-17 11:00',
    completedAt: '2026-06-17 11:20',
    status: 'completed',
    note: ''
  },
  {
    id: 'm8',
    plantId: '10',
    plantName: '富贵竹',
    type: 'repotting',
    typeName: '换盆',
    scheduledAt: '2026-06-20 14:00',
    status: 'pending',
    note: '更换营养液'
  },
  {
    id: 'm9',
    plantId: '5',
    plantName: '虎皮兰',
    type: 'watering',
    typeName: '浇水',
    scheduledAt: '2026-06-14 09:00',
    status: 'overdue',
    note: ''
  },
  {
    id: 'm10',
    plantId: '11',
    plantName: '吊兰',
    type: 'fertilizing',
    typeName: '施肥',
    scheduledAt: '2026-06-25 10:00',
    status: 'pending',
    note: ''
  }
];
