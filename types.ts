export enum UserRole {
  EMPLOYEE = 'EMPLOYEE',
  MANAGER = 'MANAGER',
  GM = 'GM',
  GA = 'GA', // General Affairs
  SECURITY = 'SECURITY'
}

export enum BookingStatus {
  DRAFT = 'DRAFT',
  PENDING_MANAGER = 'PENDING_MANAGER', // Waiting for Manager/GM
  PENDING_GA = 'PENDING_GA',           // Waiting for General Affairs
  APPROVED = 'APPROVED',               // Approved by GA (Notify Security)
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  department: string;
}

export interface Car {
  id: string;
  name: string;
  plateNumber: string;
  type: 'SUV' | 'SEDAN' | 'VAN' | 'TRUCK';
  imageUrl: string;
  status: 'AVAILABLE' | 'MAINTENANCE' | 'IN_USE';
}

export interface Booking {
  id: string;
  userId: string;
  userName: string;
  userDepartment: string;
  carId: string | null;
  destination: string;
  purpose: string;
  startDate: string; // ISO String
  startTime: string;
  endTime: string;
  status: BookingStatus;
  rejectionReason?: string;
  createdAt: string;
}