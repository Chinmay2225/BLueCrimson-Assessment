import React, { useState, useMemo } from 'react';
import { useUsers } from '../contexts/UserContext.js';
import { useAvailability } from '../contexts/AvailabilityContext.js';
import type { DayOfWeek, TimeSlot } from '../types.js';
import Select from '../components/Select.js';
import Button from '../components/Button.js';
import Modal from '../components/Modal.js';
import { Plus, Trash2, Clock, Calendar, Edit2, User, Sparkles } from 'lucide-react';
import { validateTimeSlot, checkTimeSlotOverlap } from '../utils/validation.js';

const DAYS_OF_WEEK: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

// Color palette for days - modern, vibrant colors
const DAY_COLORS: Record<DayOfWeek, { bg: string; border: string; text: string; hover: string; slot: string }> = {
  Monday: { bg: '#EFF6FF', border: '#3B82F6', text: '#1E40AF', hover: '#DBEAFE', slot: '#60A5FA' },
  Tuesday: { bg: '#F0FDF4', border: '#10B981', text: '#065F46', hover: '#DCFCE7', slot: '#34D399' },
  Wednesday: { bg: '#FEF3C7', border: '#F59E0B', text: '#92400E', hover: '#FDE68A', slot: '#FBBF24' },
  Thursday: { bg: '#FCE7F3', border: '#EC4899', text: '#9F1239', hover: '#FBCFE8', slot: '#F472B6' },
  Friday: { bg: '#F3E8FF', border: '#A855F7', text: '#6B21A8', hover: '#E9D5FF', slot: '#C084FC' },
  Saturday: { bg: '#FFEDD5', border: '#F97316', text: '#9A3412', hover: '#FED7AA', slot: '#FB923C' },
  Sunday: { bg: '#FEE2E2', border: '#EF4444', text: '#991B1B', hover: '#FECACA', slot: '#F87171' },
};

interface EditSlotData {
  availabilityId: string;
  slotId: string;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
}

const DoctorAvailability: React.FC = () => {
  const { getDoctors } = useUsers();
  const { availabilities, addAvailability, deleteAvailability, updateTimeSlot } = useAvailability();
  const doctors = getDoctors();

  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editSlotData, setEditSlotData] = useState<EditSlotData | null>(null);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Monday');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [error, setError] = useState('');
  const [hoveredSlot, setHoveredSlot] = useState<string | null>(null);

  const addMinutesToTime = (time: string, minutesToAdd: number) => {
    const [h, m] = time.split(':').map(Number);
    const base = h * 60 + m;
    const total = Math.max(0, Math.min(23 * 60 + 59, base + minutesToAdd));
    const hh = String(Math.floor(total / 60)).padStart(2, '0');
    const mm = String(total % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  };

  const computeDurationMinutes = (start: string, end: string) => {
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    return (eh * 60 + em) - (sh * 60 + sm);
  };

  const formatDuration = (mins: number) => {
    if (mins <= 0) return '0m';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h${m > 0 ? ` ${m}m` : ''}` : `${m}m`;
  };

  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId);
  const doctorAvailabilities = useMemo(
    () => availabilities.filter((a) => a.doctorId === selectedDoctorId),
    [availabilities, selectedDoctorId]
  );

  const openAddModal = (day?: DayOfWeek) => {
    setIsEditMode(false);
    setEditSlotData(null);
    setSelectedDay(day ?? 'Monday');
    setStartTime('09:00');
    setEndTime('17:00');
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (availabilityId: string, slot: TimeSlot, day: DayOfWeek) => {
    setIsEditMode(true);
    setEditSlotData({
      availabilityId,
      slotId: slot.id,
      day,
      startTime: slot.startTime,
      endTime: slot.endTime,
    });
    setSelectedDay(day);
    setStartTime(slot.startTime);
    setEndTime(slot.endTime);
    setError('');
    setIsModalOpen(true);
  };

  const handleSaveTimeSlot = () => {
    setError('');

    // Validate time slot
    const timeError = validateTimeSlot(startTime, endTime);
    if (timeError) {
      setError(timeError);
      return;
    }

    if (isEditMode && editSlotData) {
      // EDIT MODE
      const dayAvailability = doctorAvailabilities.find((a) => a.dayOfWeek === selectedDay);
      
      if (!dayAvailability) {
        setError('Availability not found for this day');
        return;
      }

      // Check for overlapping slots (excluding the current slot being edited)
      const otherSlots = dayAvailability.timeSlots.filter(s => s.id !== editSlotData.slotId);
      const hasOverlap = checkTimeSlotOverlap({ startTime, endTime }, otherSlots);

      if (hasOverlap) {
        setError('This time slot overlaps with an existing slot');
        return;
      }

      // Update the time slot
      const updatedSlot: TimeSlot = {
        id: editSlotData.slotId,
        startTime,
        endTime,
      };

      // If day changed, move slot to new day
      if (selectedDay !== editSlotData.day) {
        // Remove from old day
        const oldDayAvail = doctorAvailabilities.find((a) => a.dayOfWeek === editSlotData.day);
        if (oldDayAvail) {
          if (oldDayAvail.timeSlots.length === 1) {
            deleteAvailability(oldDayAvail.id);
          } else {
            const updatedOldAvail = {
              ...oldDayAvail,
              timeSlots: oldDayAvail.timeSlots.filter(s => s.id !== editSlotData.slotId),
            };
            deleteAvailability(oldDayAvail.id);
            addAvailability(updatedOldAvail);
          }
        }

        // Add to new day
        if (dayAvailability) {
          const updatedNewAvail = {
            ...dayAvailability,
            timeSlots: [...dayAvailability.timeSlots, updatedSlot].sort((a, b) =>
              a.startTime.localeCompare(b.startTime)
            ),
          };
          deleteAvailability(dayAvailability.id);
          addAvailability(updatedNewAvail);
        } else {
          // Create new availability for new day
          const newAvailability = {
            id: `${selectedDoctorId}-${selectedDay}-${Date.now()}`,
            doctorId: selectedDoctorId,
            doctorName: selectedDoctor?.firstName || '',
            dayOfWeek: selectedDay,
            timeSlots: [updatedSlot],
          };
          addAvailability(newAvailability);
        }
      } else {
        // Same day, just update the slot
        updateTimeSlot(dayAvailability.id, editSlotData.slotId, updatedSlot);
      }
    } else {
      // ADD MODE
      const dayAvailability = doctorAvailabilities.find((a) => a.dayOfWeek === selectedDay);

      if (dayAvailability) {
        const hasOverlap = checkTimeSlotOverlap({ startTime, endTime }, dayAvailability.timeSlots);

        if (hasOverlap) {
          setError('This time slot overlaps with an existing slot');
          return;
        }

        const newSlot: TimeSlot = {
          id: `${dayAvailability.id}-${Date.now()}`,
          startTime,
          endTime,
        };

        const updatedAvailability = {
          ...dayAvailability,
          timeSlots: [...dayAvailability.timeSlots, newSlot].sort((a, b) =>
            a.startTime.localeCompare(b.startTime)
          ),
        };

        deleteAvailability(dayAvailability.id);
        addAvailability(updatedAvailability);
      } else {
        const newAvailability = {
          id: `${selectedDoctorId}-${selectedDay}-${Date.now()}`,
          doctorId: selectedDoctorId,
          doctorName: selectedDoctor?.firstName || '',
          dayOfWeek: selectedDay,
          timeSlots: [
            {
              id: `slot-${Date.now()}`,
              startTime,
              endTime,
            },
          ],
        };

        addAvailability(newAvailability);
      }
    }

    // Reset and close
    setStartTime('09:00');
    setEndTime('17:00');
    setIsModalOpen(false);
    setIsEditMode(false);
    setEditSlotData(null);
  };

  const handleDeleteSlot = (availabilityId: string, slotId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this time slot?')) {
      const availability = availabilities.find((a) => a.id === availabilityId);
      if (availability) {
        if (availability.timeSlots.length === 1) {
          deleteAvailability(availabilityId);
        } else {
          const updatedAvailability = {
            ...availability,
            timeSlots: availability.timeSlots.filter((s) => s.id !== slotId),
          };
          deleteAvailability(availabilityId);
          addAvailability(updatedAvailability);
        }
      }
    }
  };

  const getAvailabilityForDay = (day: DayOfWeek) => {
    return doctorAvailabilities.find((a) => a.dayOfWeek === day);
  };

  const doctorOptions = doctors.map((doctor) => ({
    value: doctor.id,
    label: `${doctor.firstName} - ${doctor.doctorDetails?.speciality}`,
  }));

  return (
    <div className="page-container">
      <style>
        {`
          .time-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
          @media (max-width: 640px) { .time-grid { grid-template-columns: 1fr; } }
          .time-input { border: 1.5px solid #e2e8f0; border-radius: 0.5rem; padding: 0.625rem 0.75rem; font-size: 1rem; background: #fff; width: 100%; box-sizing: border-box; }
          .time-input:focus { border-color: #667eea; box-shadow: 0 0 0 3px rgba(102,126,234,0.1); outline: none; }
          .time-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
          .chip { background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 9999px; padding: 0.375rem 0.75rem; font-size: 0.8125rem; color: #475569; cursor: pointer; }
          .chip:hover { background: #e2e8f0; }
          .link-btn { background: transparent; border: none; color: #667eea; font-weight: 600; cursor: pointer; padding: 0; }
          .day-card { transition: transform .2s ease, box-shadow .2s ease; }
          .day-card:hover { transform: translateY(-2px); box-shadow: 0 6px 12px -4px rgba(0,0,0,.12); }
          .day-header-btn { background: transparent; border: 1px dashed currentColor; border-radius: .5rem; padding: .25rem .5rem; font-size: .75rem; cursor: pointer; color: inherit; }
          .day-header-btn:hover { background: rgba(255,255,255,.4); }
        `}
      </style>
      {/* Header */}
      <div className="page-header" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', borderRadius: '1rem', padding: '2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
          <Calendar size={32} />
          <h1 style={{ fontSize: '2rem', fontWeight: 700, margin: 0 }}>Doctor Availability Management</h1>
        </div>
        <p style={{ margin: 0, opacity: 0.9 }}>Manage doctor schedules with an intuitive weekly calendar view</p>
      </div>

      {/* Doctor Selection Card */}
      <div className="card" style={{ marginBottom: '2rem', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', transition: 'all 0.3s' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '300px' }}>
            <Select
              label="Select Doctor"
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              options={doctorOptions}
              required
            />
          </div>
          {selectedDoctorId && (
            <div style={{ display: 'flex', gap: '.5rem' }}>
              <Button onClick={() => openAddModal()} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}>
              <Plus size={18} />
              Add Time Slot
              </Button>
              <Button variant="secondary" onClick={() => setSelectedDoctorId('')}>
                Clear
              </Button>
            </div>
          )}
        </div>

        {selectedDoctor && (
          <div style={{ 
            marginTop: '1.5rem', 
            padding: '1.5rem', 
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', 
            borderRadius: '0.75rem',
            border: '2px solid #e2e8f0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <User size={24} color="#667eea" />
              <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600 }}>Doctor Information</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600 }}>Name</span>
                <span style={{ fontWeight: 600, color: '#1e293b' }}>{selectedDoctor.firstName}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600 }}>Speciality</span>
                <span style={{ fontWeight: 600, color: '#1e293b' }}>{selectedDoctor.doctorDetails?.speciality}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600 }}>Qualification</span>
                <span style={{ fontWeight: 600, color: '#1e293b' }}>{selectedDoctor.doctorDetails?.qualification}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600 }}>Experience</span>
                <span style={{ fontWeight: 600, color: '#1e293b' }}>{selectedDoctor.doctorDetails?.yearsOfExperience} years</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Weekly Calendar */}
      {selectedDoctorId && (
        <div className="card" style={{ boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '2px solid #e2e8f0' }}>
            <Sparkles size={24} color="#667eea" />
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>Weekly Schedule</h2>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
            gap: '1.5rem'
          }}>
            {DAYS_OF_WEEK.map((day) => {
              const availability = getAvailabilityForDay(day);
              const hasSlots = availability && availability.timeSlots.length > 0;
              const colors = DAY_COLORS[day];

              return (
                <div
                  key={day}
                  style={{
                    border: `3px solid ${colors.border}`,
                    borderRadius: '1rem',
                    padding: '1.25rem',
                    backgroundColor: colors.bg,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: hasSlots ? '0 4px 6px -1px rgb(0 0 0 / 0.1)' : 'none',
                  }}
                  className="day-card"
                >
                  {/* Day Header */}
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: '1.125rem',
                      color: colors.text,
                      marginBottom: '1rem',
                      paddingBottom: '0.75rem',
                      borderBottom: `2px solid ${colors.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>{day}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                      {hasSlots && (
                        <span style={{ 
                          fontSize: '0.75rem', 
                          backgroundColor: colors.border, 
                          color: 'white', 
                          padding: '0.25rem 0.5rem', 
                          borderRadius: '9999px',
                          fontWeight: 600
                        }}>
                          {availability.timeSlots.length} {availability.timeSlots.length === 1 ? 'slot' : 'slots'}
                        </span>
                      )}
                      <button className="day-header-btn" onClick={() => openAddModal(day)} title="Add slot for this day">+ Add</button>
                    </div>
                  </div>

                  {/* Time Slots */}
                  {hasSlots ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {availability.timeSlots.map((slot) => (
                        <div
                          key={slot.id}
                          onMouseEnter={() => setHoveredSlot(slot.id)}
                          onMouseLeave={() => setHoveredSlot(null)}
                          onClick={() => openEditModal(availability.id, slot, day)}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '0.875rem',
                            backgroundColor: 'white',
                            borderRadius: '0.75rem',
                            border: `2px solid ${hoveredSlot === slot.id ? colors.border : '#e2e8f0'}`,
                            cursor: 'pointer',
                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                            transform: hoveredSlot === slot.id ? 'translateY(-2px)' : 'translateY(0)',
                            boxShadow: hoveredSlot === slot.id ? '0 4px 6px -1px rgb(0 0 0 / 0.1)' : 'none',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                            <div style={{ 
                              backgroundColor: colors.slot, 
                              borderRadius: '0.5rem', 
                              padding: '0.5rem',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}>
                              <Clock size={16} color="white" />
                            </div>
                            <span style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#1e293b' }}>
                              {slot.startTime} - {slot.endTime}
                            </span>
                          <span style={{ fontSize: '.75rem', color: '#64748b' }}>
                            {formatDuration(computeDurationMinutes(slot.startTime, slot.endTime))}
                          </span>
                          </div>
                          
                          {/* Quick Actions */}
                          {hoveredSlot === slot.id && (
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openEditModal(availability.id, slot, day);
                                }}
                                style={{
                                  background: colors.border,
                                  border: 'none',
                                  borderRadius: '0.5rem',
                                  padding: '0.5rem',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  transition: 'all 0.2s',
                                }}
                                title="Edit"
                              >
                                <Edit2 size={14} color="white" />
                              </button>
                              <button
                                onClick={(e) => handleDeleteSlot(availability.id, slot.id, e)}
                                style={{
                                  background: '#ef4444',
                                  border: 'none',
                                  borderRadius: '0.5rem',
                                  padding: '0.5rem',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  transition: 'all 0.2s',
                                }}
                                title="Delete"
                              >
                                <Trash2 size={14} color="white" />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '2rem 1rem',
                        color: colors.text,
                        opacity: 0.6,
                        fontSize: '0.875rem',
                        fontWeight: 500,
                      }}
                    >
                      No slots available
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!selectedDoctorId && (
        <div className="card" style={{ boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
          <div
            style={{
              textAlign: 'center',
              padding: '4rem 2rem',
              color: '#64748b',
            }}
          >
            <Calendar size={64} color="#cbd5e1" style={{ margin: '0 auto 1.5rem' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem', color: '#475569' }}>
              No Doctor Selected
            </h3>
            <p style={{ fontSize: '1rem', fontWeight: 400 }}>
              Select a doctor from the dropdown above to view and manage their availability
            </p>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setIsEditMode(false);
          setEditSlotData(null);
        }} 
        title={isEditMode ? 'Edit Time Slot' : 'Add Time Slot'}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Select
            label="Day of Week"
            value={selectedDay}
            onChange={(e) => setSelectedDay(e.target.value as DayOfWeek)}
            options={DAYS_OF_WEEK.map((day) => ({ value: day, label: day }))}
            required
          />

          <div className="time-grid">
            <div className="form-group">
              <label className="form-label required">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="time-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label required">End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="time-input"
              />
            </div>
          </div>

          <div className="time-actions">
            <button
              className="link-btn"
              onClick={() => {
                const s = endTime;
                const e = startTime;
                setStartTime(s);
                setEndTime(e);
              }}
              title="Swap times"
            >
              Swap start/end
            </button>
            <span style={{ color: '#94a3b8', fontSize: '0.8125rem' }}>|</span>
            <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>Quick set duration:</span>
            <button className="chip" onClick={() => setEndTime(addMinutesToTime(startTime, 15))}>15m</button>
            <button className="chip" onClick={() => setEndTime(addMinutesToTime(startTime, 30))}>30m</button>
            <button className="chip" onClick={() => setEndTime(addMinutesToTime(startTime, 45))}>45m</button>
            <button className="chip" onClick={() => setEndTime(addMinutesToTime(startTime, 60))}>60m</button>
          </div>

          {error && (
            <div
              style={{
                padding: '1rem',
                backgroundColor: '#fee2e2',
                color: '#991b1b',
                borderRadius: '0.75rem',
                fontSize: '0.875rem',
                fontWeight: 500,
                border: '2px solid #fecaca',
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <Button 
              variant="secondary" 
              onClick={() => {
                setIsModalOpen(false);
                setIsEditMode(false);
                setEditSlotData(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveTimeSlot} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}>
              {isEditMode ? <Edit2 size={18} /> : <Plus size={18} />}
              {isEditMode ? 'Update Slot' : 'Add Slot'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DoctorAvailability;