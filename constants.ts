import { User, UserRole, Car, Booking, BookingStatus } from './types';

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Andi Staff (Employee)',
    role: UserRole.EMPLOYEE,
    department: 'Sales',
    avatar: 'https://picsum.photos/id/1011/200/200'
  },
  {
    id: 'u2',
    name: 'Budi Boss (Manager)',
    role: UserRole.MANAGER,
    department: 'Sales',
    avatar: 'https://picsum.photos/id/1005/200/200'
  },
  {
    id: 'u3',
    name: 'Citra Director (GM)',
    role: UserRole.GM,
    department: 'Executive',
    avatar: 'https://picsum.photos/id/1027/200/200'
  },
  {
    id: 'u4',
    name: 'Dedi Admin (GA)',
    role: UserRole.GA,
    department: 'General Affairs',
    avatar: 'https://picsum.photos/id/1012/200/200'
  },
  {
    id: 'u5',
    name: 'Eko Satpam (Security)',
    role: UserRole.SECURITY,
    department: 'Security',
    avatar: 'https://picsum.photos/id/1025/200/200'
  }
];

export const MOCK_CARS: Car[] = [
  {
    id: 'c1',
    name: 'Toyota Innova Zenix',
    plateNumber: 'B 1234 OMI',
    type: 'VAN',
    imageUrl: 'https://picsum.photos/id/183/400/300',
    status: 'AVAILABLE'
  },
  {
    id: 'c2',
    name: 'Mitsubishi Pajero',
    plateNumber: 'B 5678 OMI',
    type: 'SUV',
    imageUrl: 'https://picsum.photos/id/111/400/300',
    status: 'AVAILABLE'
  },
  {
    id: 'c3',
    name: 'Daihatsu Gran Max',
    plateNumber: 'B 9012 OMI',
    type: 'TRUCK',
    imageUrl: 'https://picsum.photos/id/133/400/300',
    status: 'IN_USE'
  }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'b1',
    userId: 'u1',
    userName: 'Andi Staff',
    userDepartment: 'Sales',
    carId: 'c1',
    destination: 'Client Meeting - Cikarang',
    purpose: 'Quarterly review with key client.',
    startDate: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '14:00',
    status: BookingStatus.PENDING_MANAGER,
    createdAt: new Date().toISOString()
  },
  {
    id: 'b2',
    userId: 'u2',
    userName: 'Budi Boss',
    userDepartment: 'Sales',
    carId: null, // Car not assigned yet
    destination: 'Site Visit - Tangerang',
    purpose: 'Inspection of new warehouse facility.',
    startDate: new Date().toISOString().split('T')[0],
    startTime: '08:00',
    endTime: '12:00',
    status: BookingStatus.PENDING_GA, // Managers might skip to GA or need higher approval? Assuming typical flow.
    createdAt: new Date().toISOString()
  }
];