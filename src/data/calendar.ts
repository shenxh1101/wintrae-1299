import type { CalendarTask } from '@/types';

export const mockCalendarTasks: CalendarTask[] = [
  {
    id: 't1',
    title: '给绿萝浇水',
    type: 'maintenance',
    date: '2026-06-17',
    time: '09:00',
    status: 'pending',
    description: 'A区-01架，共28盆'
  },
  {
    id: 't2',
    title: '给发财树浇水',
    type: 'maintenance',
    date: '2026-06-17',
    time: '10:00',
    status: 'pending',
    description: 'A区-05架，共12盆'
  },
  {
    id: 't3',
    title: '给李小姐送货',
    type: 'delivery',
    date: '2026-06-17',
    time: '14:00',
    status: 'pending',
    description: '龟背竹1盆，地址：朝阳区xxx路xxx号'
  },
  {
    id: 't4',
    title: '整理库存',
    type: 'todo',
    date: '2026-06-17',
    time: '16:00',
    status: 'pending',
    description: '核对本月进出库记录'
  },
  {
    id: 't5',
    title: '蝴蝶兰浇水（逾期）',
    type: 'maintenance',
    date: '2026-06-15',
    time: '10:00',
    status: 'overdue',
    description: 'D区-01架，共3盆'
  },
  {
    id: 't6',
    title: '虎皮兰浇水（逾期）',
    type: 'maintenance',
    date: '2026-06-14',
    time: '09:00',
    status: 'overdue',
    description: 'B区-01架，共35盆'
  },
  {
    id: 't7',
    title: '处理李先生退换申请',
    type: 'todo',
    date: '2026-06-17',
    time: '11:00',
    status: 'pending',
    description: '发财树黄叶问题'
  },
  {
    id: 't8',
    title: '给王先生送货',
    type: 'delivery',
    date: '2026-06-18',
    time: '10:00',
    status: 'pending',
    description: '多肉组合2盆，地址：海淀区xxx路xxx号'
  },
  {
    id: 't9',
    title: '红掌修剪',
    type: 'maintenance',
    date: '2026-06-18',
    time: '15:00',
    status: 'pending',
    description: '剪除黄叶'
  },
  {
    id: 't10',
    title: '回访王女士',
    type: 'todo',
    date: '2026-06-18',
    time: '14:00',
    status: 'pending',
    description: '多肉养护情况跟进'
  }
];
