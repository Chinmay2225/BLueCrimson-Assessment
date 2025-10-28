import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { DoctorAvailability, TimeSlot, DayOfWeek } from '../types.js';
import { dummyAvailability } from '../utils/dummyData.js';

interface AvailabilityContextType {
  availabilities: DoctorAvailability[];
  addAvailability: (availability: DoctorAvailability) => void;
  updateAvailability: (id: string, availability: DoctorAvailability) => void;
  deleteAvailability: (id: string) => void;
  getAvailabilityByDoctor: (doctorId: string) => DoctorAvailability[];
  addTimeSlot: (availabilityId: string, timeSlot: TimeSlot) => void;
  updateTimeSlot: (availabilityId: string, slotId: string, timeSlot: TimeSlot) => void;
  deleteTimeSlot: (availabilityId: string, slotId: string) => void;
}

const AvailabilityContext = createContext<AvailabilityContextType | undefined>(undefined);

export const AvailabilityProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [availabilities, setAvailabilities] = useState<DoctorAvailability[]>(dummyAvailability);

  const addAvailability = (availability: DoctorAvailability) => {
    setAvailabilities((prev) => [...prev, availability]);
  };

  const updateAvailability = (id: string, updatedAvailability: DoctorAvailability) => {
    setAvailabilities((prev) =>
      prev.map((avail) => (avail.id === id ? updatedAvailability : avail))
    );
  };

  const deleteAvailability = (id: string) => {
    setAvailabilities((prev) => prev.filter((avail) => avail.id !== id));
  };

  const getAvailabilityByDoctor = (doctorId: string) => {
    return availabilities.filter((avail) => avail.doctorId === doctorId);
  };

  const addTimeSlot = (availabilityId: string, timeSlot: TimeSlot) => {
    setAvailabilities((prev) =>
      prev.map((avail) =>
        avail.id === availabilityId
          ? { ...avail, timeSlots: [...avail.timeSlots, timeSlot] }
          : avail
      )
    );
  };

  const updateTimeSlot = (availabilityId: string, slotId: string, updatedSlot: TimeSlot) => {
    setAvailabilities((prev) =>
      prev.map((avail) =>
        avail.id === availabilityId
          ? {
              ...avail,
              timeSlots: avail.timeSlots.map((slot) =>
                slot.id === slotId ? updatedSlot : slot
              ),
            }
          : avail
      )
    );
  };

  const deleteTimeSlot = (availabilityId: string, slotId: string) => {
    setAvailabilities((prev) =>
      prev.map((avail) =>
        avail.id === availabilityId
          ? {
              ...avail,
              timeSlots: avail.timeSlots.filter((slot) => slot.id !== slotId),
            }
          : avail
      )
    );
  };

  return (
    <AvailabilityContext.Provider
      value={{
        availabilities,
        addAvailability,
        updateAvailability,
        deleteAvailability,
        getAvailabilityByDoctor,
        addTimeSlot,
        updateTimeSlot,
        deleteTimeSlot,
      }}
    >
      {children}
    </AvailabilityContext.Provider>
  );
};

export const useAvailability = () => {
  const context = useContext(AvailabilityContext);
  if (!context) {
    throw new Error('useAvailability must be used within an AvailabilityProvider');
  }
  return context;
};