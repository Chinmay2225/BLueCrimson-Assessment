import type { User, DoctorAvailability } from '../types.js';

export const dummyUsers: User[] = [
  {
    id: '1',
    firstName: 'Dr. John Doe',
    username: 'johndoe',
    gender: 'Male',
    contact: '9876543210',
    email: 'john.doe@hospital.com',
    password: 'Password@123',
    role: 'Doctor',
    doctorDetails: {
      speciality: 'Cardiology',
      qualification: 'MD, DM Cardiology',
      registrationNo: 'MCI12345',
      yearsOfExperience: 15
    },
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15')
  },
  {
    id: '2',
    firstName: 'Dr. Sarah Smith',
    username: 'sarahsmith',
    gender: 'Female',
    contact: '9876543211',
    email: 'sarah.smith@hospital.com',
    password: 'Password@123',
    role: 'Doctor',
    doctorDetails: {
      speciality: 'Pediatrics',
      qualification: 'MBBS, MD Pediatrics',
      registrationNo: 'MCI12346',
      yearsOfExperience: 10
    },
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16')
  },
  {
    id: '3',
    firstName: 'Dr. Rajesh Kumar',
    username: 'rajeshkumar',
    gender: 'Male',
    contact: '9876543212',
    email: 'rajesh.kumar@hospital.com',
    password: 'Password@123',
    role: 'Doctor',
    doctorDetails: {
      speciality: 'Orthopedics',
      qualification: 'MBBS, MS Orthopedics',
      registrationNo: 'MCI12347',
      yearsOfExperience: 12
    },
    createdAt: new Date('2024-01-17'),
    updatedAt: new Date('2024-01-17')
  },
  {
    id: '4',
    firstName: 'Mike Johnson',
    username: 'mikejohnson',
    gender: 'Male',
    contact: '9876543213',
    email: 'mike.johnson@hospital.com',
    password: 'Password@123',
    role: 'Nurse',
    createdAt: new Date('2024-01-18'),
    updatedAt: new Date('2024-01-18')
  },
  {
    id: '5',
    firstName: 'Emily Davis',
    username: 'emilydavis',
    gender: 'Female',
    contact: '9876543214',
    email: 'emily.davis@hospital.com',
    password: 'Password@123',
    role: 'Admin',
    createdAt: new Date('2024-01-19'),
    updatedAt: new Date('2024-01-19')
  },
  {
    id: '6',
    firstName: 'Robert Brown',
    username: 'robertbrown',
    gender: 'Male',
    contact: '9876543215',
    email: 'robert.brown@hospital.com',
    password: 'Password@123',
    role: 'Lab tech',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20')
  },
  {
    id: '7',
    firstName: 'Lisa Anderson',
    username: 'lisaanderson',
    gender: 'Female',
    contact: '9876543216',
    email: 'lisa.anderson@hospital.com',
    password: 'Password@123',
    role: 'Front-desk',
    createdAt: new Date('2024-01-21'),
    updatedAt: new Date('2024-01-21')
  },
  {
    id: '8',
    firstName: 'David Wilson',
    username: 'davidwilson',
    gender: 'Male',
    contact: '9876543217',
    email: 'david.wilson@hospital.com',
    password: 'Password@123',
    role: 'Scan tech',
    createdAt: new Date('2024-01-22'),
    updatedAt: new Date('2024-01-22')
  }
];

export const dummyAvailability: DoctorAvailability[] = [
  {
    id: '1',
    doctorId: '1',
    doctorName: 'Dr. John Doe',
    dayOfWeek: 'Monday',
    timeSlots: [
      { id: '1-1', startTime: '09:00', endTime: '12:00' },
      { id: '1-2', startTime: '14:00', endTime: '17:00' }
    ]
  },
  {
    id: '2',
    doctorId: '1',
    doctorName: 'Dr. John Doe',
    dayOfWeek: 'Wednesday',
    timeSlots: [
      { id: '2-1', startTime: '09:00', endTime: '13:00' }
    ]
  },
  {
    id: '3',
    doctorId: '1',
    doctorName: 'Dr. John Doe',
    dayOfWeek: 'Friday',
    timeSlots: [
      { id: '3-1', startTime: '10:00', endTime: '16:00' }
    ]
  },
  {
    id: '4',
    doctorId: '2',
    doctorName: 'Dr. Sarah Smith',
    dayOfWeek: 'Tuesday',
    timeSlots: [
      { id: '4-1', startTime: '10:00', endTime: '14:00' },
      { id: '4-2', startTime: '15:00', endTime: '18:00' }
    ]
  },
  {
    id: '5',
    doctorId: '2',
    doctorName: 'Dr. Sarah Smith',
    dayOfWeek: 'Thursday',
    timeSlots: [
      { id: '5-1', startTime: '09:00', endTime: '12:00' }
    ]
  },
  {
    id: '6',
    doctorId: '3',
    doctorName: 'Dr. Rajesh Kumar',
    dayOfWeek: 'Monday',
    timeSlots: [
      { id: '6-1', startTime: '11:00', endTime: '15:00' }
    ]
  },
  {
    id: '7',
    doctorId: '3',
    doctorName: 'Dr. Rajesh Kumar',
    dayOfWeek: 'Wednesday',
    timeSlots: [
      { id: '7-1', startTime: '10:00', endTime: '13:00' },
      { id: '7-2', startTime: '14:00', endTime: '17:00' }
    ]
  }
];