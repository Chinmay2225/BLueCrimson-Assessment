// User-related types
export type UserRole = 'Admin' | 'Front-desk' | 'Doctor' | 'Nurse' | 'Lab tech' | 'Scan tech';

export type Gender = 'Male' | 'Female' | 'Other';

export interface DoctorDetails {
  speciality: string;
  qualification: string;
  registrationNo: string;
  yearsOfExperience: number;
}

export interface User {
  id: string;
  firstName: string;
  username: string;
  gender: Gender;
  contact: string;
  email: string;
  password: string;
  profilePhoto?: string;
  role: UserRole;
  doctorDetails?: DoctorDetails;
  createdAt: Date;
  updatedAt: Date;
}

// Availability-related types
export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
}

export interface DoctorAvailability {
  id: string;
  doctorId: string;
  doctorName: string;
  dayOfWeek: DayOfWeek;
  timeSlots: TimeSlot[];
}

// Form-related types
export interface ValidationErrors {
  [key: string]: string;
}

export interface UserFormData {
  firstName: string;
  username: string;
  gender: Gender | '';
  contact: string;
  email: string;
  password: string;
  profilePhoto?: File | null;
  role: UserRole | '';
  doctorDetails?: Partial<DoctorDetails>;
}

 