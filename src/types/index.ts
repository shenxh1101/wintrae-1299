export interface Plant {
  id: string;
  name: string;
  species: string;
  spec: string;
  purchasePrice: number;
  sellingPrice: number;
  location: string;
  quantity: number;
  minQuantity: number;
  barcode: string;
  image: string;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceCycle {
  watering: number;
  pruning: number;
  repotting: number;
  fertilizing: number;
}

export interface MaintenanceRecord {
  id: string;
  plantId: string;
  plantName: string;
  type: 'watering' | 'pruning' | 'repotting' | 'fertilizing';
  typeName: string;
  scheduledAt: string;
  completedAt?: string;
  status: 'pending' | 'completed' | 'overdue';
  note?: string;
  photo?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  createdAt: string;
}

export interface PurchaseRecord {
  id: string;
  customerId: string;
  plantName: string;
  quantity: number;
  price: number;
  totalAmount: number;
  purchaseDate: string;
  careAdvice: string;
}

export interface ReturnRecord {
  id: string;
  customerId: string;
  plantName: string;
  reason: string;
  type: 'return' | 'exchange';
  status: 'pending' | 'processed';
  createdAt: string;
  processedAt?: string;
}

export interface FollowUpNote {
  id: string;
  customerId: string;
  content: string;
  createdAt: string;
  nextFollowUp?: string;
}

export interface CalendarTask {
  id: string;
  title: string;
  type: 'todo' | 'delivery' | 'maintenance';
  date: string;
  time: string;
  status: 'pending' | 'completed' | 'overdue';
  description?: string;
}

export interface StatisticsData {
  hotSales: { name: string; count: number; amount: number }[];
  loss: { name: string; count: number; reason: string }[];
  afterSales: { problem: string; count: number }[];
  workload: { day: string; count: number }[];
}
