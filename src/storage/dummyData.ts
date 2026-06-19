import { storage } from './mmkv';

export type DeliveryStatus = 'Pending' | 'In Transit' | 'Delivered' | 'Failed' | 'Pending Sync';
export type PriorityTag = 'Express' | 'Standard';

export interface DeliveryItem {
  id: string;
  customerName: string;
  address: string;
  priority: PriorityTag;
  status: DeliveryStatus;
  items: string[];
  instructions: string;
}

export const RUN_SHEET_KEY = 'run_sheet_data';

export const initialRunSheet: DeliveryItem[] = [
  { 
    id: 'PR-9082', 
    customerName: 'Alice Johnson', 
    address: '123 Tech Park, Block A', 
    priority: 'Express', 
    status: 'In Transit',
    items: ['MacBook Pro 16"', 'USB-C Hub Multiport', 'Laptop Stand'],
    instructions: 'Leave with reception on the 4th floor. Request signature.'
  },
  { 
    id: 'PR-9083', 
    customerName: 'Bob Smith', 
    address: '456 StartUp Ave, Floor 3', 
    priority: 'Standard', 
    status: 'Pending',
    items: ['Mechanical Keyboard 75%', 'Ergonomic Bluetooth Mouse'],
    instructions: 'Ring doorbell. If no answer, place in parcel locker near elevators.'
  },
  { 
    id: 'PR-9084', 
    customerName: 'Charlie Davis', 
    address: '789 Innovation Blvd', 
    priority: 'Express', 
    status: 'Pending',
    items: ['iPad Pro 11-inch', 'Apple Pencil Pro', 'Smart Folio Case'],
    instructions: 'Hand directly to customer. Do not leave at the door under any circumstances.'
  },
  { 
    id: 'PR-9085', 
    customerName: 'Diana Prince', 
    address: '101 Server Rack St', 
    priority: 'Standard', 
    status: 'Pending',
    items: ['Cat6 Ethernet Cable 50ft', 'Gigabit Network Switch'],
    instructions: 'Leave at front gate mailbox. Text photo upon drop-off.'
  },
  { 
    id: 'PR-9086', 
    customerName: 'Evan Wright', 
    address: '202 Legacy Code Ln', 
    priority: 'Standard', 
    status: 'Pending',
    items: ['Noise Cancelling Headphones', 'Coffee Mug (Keep Coding)'],
    instructions: 'Leave on porch. Back house, entrance is through side gate.'
  },
  { 
    id: 'PR-9087', 
    customerName: 'Fiona Gallagher', 
    address: '303 Syntax Error Way', 
    priority: 'Express', 
    status: 'Pending',
    items: ['Dual Monitor Desktop Stand', 'LED Desk Light Bar'],
    instructions: 'Deliver to apartment 3B. Ring buzzer 103.'
  },
  { 
    id: 'PR-9088', 
    customerName: 'George Harrison', 
    address: '404 Not Found Dr', 
    priority: 'Standard', 
    status: 'Pending',
    items: ['Webcam 4K Ultra HD', 'USB Microphone with Arm'],
    instructions: 'Leave inside screen door. Watch out for the dog.'
  },
  { 
    id: 'PR-9089', 
    customerName: 'Hannah Abbott', 
    address: '505 Gateway Timeout Cir', 
    priority: 'Standard', 
    status: 'Pending',
    items: ['Wireless Charger 3-in-1', 'Leather Wallet Case'],
    instructions: 'Leave on side door table. Doorbell is broken.'
  },
  { 
    id: 'PR-9090', 
    customerName: 'Ian Malcolm', 
    address: '606 Chaos Theory Pl', 
    priority: 'Express', 
    status: 'Pending',
    items: ['Smart Home Starter Kit', 'LED Smart Bulbs (4-pack)'],
    instructions: 'Call driver upon arrival at intercom number 4410.'
  },
  { 
    id: 'PR-9091', 
    customerName: 'Jane Doe', 
    address: '707 Null Pointer Ave', 
    priority: 'Standard', 
    status: 'Pending',
    items: ['Vertical Laptop Stand', 'Screwdriver Repair Tool Kit'],
    instructions: 'Leave with concierge. Open 24/7.'
  },
];

export const initializeDummyData = () => {
  // Overwrite MMKV on startup to reset statuses to default (Pending / In Transit) for testing
  storage.set(RUN_SHEET_KEY, JSON.stringify(initialRunSheet));
};
