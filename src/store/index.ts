import { create } from 'zustand';
import type { Plant, MaintenanceRecord, Customer, CalendarTask, PurchaseRecord, ReturnRecord, FollowUpNote, MaintenanceCycle, StatisticsData } from '@/types';
import { mockPlants } from '@/data/inventory';
import { mockMaintenanceRecords, mockMaintenanceCycles } from '@/data/maintenance';
import { mockCustomers, mockPurchaseRecords, mockReturnRecords, mockFollowUpNotes } from '@/data/customer';
import { mockCalendarTasks } from '@/data/calendar';
import { mockStatistics } from '@/data/statistics';

interface AppState {
  plants: Plant[];
  maintenanceRecords: MaintenanceRecord[];
  maintenanceCycles: Record<string, MaintenanceCycle>;
  customers: Customer[];
  purchaseRecords: PurchaseRecord[];
  returnRecords: ReturnRecord[];
  followUpNotes: FollowUpNote[];
  calendarTasks: CalendarTask[];
  statistics: StatisticsData;
  addPlant: (plant: Plant) => void;
  updatePlant: (plant: Plant) => void;
  deletePlant: (id: string) => void;
  completeMaintenance: (id: string, note?: string, photo?: string) => void;
  addCustomer: (customer: Customer) => void;
  addReturnRecord: (record: ReturnRecord) => void;
  processReturn: (id: string) => void;
  addFollowUpNote: (note: FollowUpNote) => void;
  completeTask: (id: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  plants: mockPlants,
  maintenanceRecords: mockMaintenanceRecords,
  maintenanceCycles: mockMaintenanceCycles,
  customers: mockCustomers,
  purchaseRecords: mockPurchaseRecords,
  returnRecords: mockReturnRecords,
  followUpNotes: mockFollowUpNotes,
  calendarTasks: mockCalendarTasks,
  statistics: mockStatistics,

  addPlant: (plant) => set((state) => ({
    plants: [...state.plants, plant]
  })),

  updatePlant: (plant) => set((state) => ({
    plants: state.plants.map((p) => (p.id === plant.id ? plant : p))
  })),

  deletePlant: (id) => set((state) => ({
    plants: state.plants.filter((p) => p.id !== id)
  })),

  completeMaintenance: (id, note, photo) => set((state) => ({
    maintenanceRecords: state.maintenanceRecords.map((r) =>
      r.id === id
        ? { ...r, status: 'completed' as const, completedAt: new Date().toISOString().slice(0, 16).replace('T', ' '), note, photo }
        : r
    ),
    calendarTasks: state.calendarTasks.map((t) =>
      t.title.includes(state.maintenanceRecords.find((r) => r.id === id)?.plantName || '') &&
      t.type === 'maintenance' && t.status === 'pending'
        ? { ...t, status: 'completed' as const }
        : t
    )
  })),

  addCustomer: (customer) => set((state) => ({
    customers: [...state.customers, customer]
  })),

  addReturnRecord: (record) => set((state) => ({
    returnRecords: [...state.returnRecords, record]
  })),

  processReturn: (id) => set((state) => ({
    returnRecords: state.returnRecords.map((r) =>
      r.id === id
        ? { ...r, status: 'processed' as const, processedAt: new Date().toISOString().slice(0, 10) }
        : r
    )
  })),

  addFollowUpNote: (note) => set((state) => ({
    followUpNotes: [...state.followUpNotes, note]
  })),

  completeTask: (id) => set((state) => ({
    calendarTasks: state.calendarTasks.map((t) =>
      t.id === id ? { ...t, status: 'completed' as const } : t
    )
  }))
}));
