import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useUsers } from '../contexts/UserContext.js';
import type { User, Gender, UserRole, ValidationErrors } from '../types.js';
import Input from '../components/Input.js';
import Select from '../components/Select.js';
import FileUpload from '../components/FileUpload.js';
import Button from '../components/Button.js';
import { Save, ArrowLeft, User as UserIcon, Stethoscope, Heart, Shield, Activity } from 'lucide-react';
import {
  validateEmail,
  validatePhone,
  validatePassword,
  validateFile,
  validateRequired,
} from '../utils/validation.js';

const UserRegistration: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addUser, updateUser, getUserById } = useUsers();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    firstName: '',
    username: '',
    gender: '' as Gender | '',
    contact: '',
    email: '',
    password: '',
    role: '' as UserRole | '',
    profilePhoto: null as File | null,
    speciality: '',
    qualification: '',
    registrationNo: '',
    yearsOfExperience: '',
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [currentPhotoUrl, setCurrentPhotoUrl] = useState<string>('');

  useEffect(() => {
    if (isEditMode && id) {
      const user = getUserById(id);
      if (user) {
        setFormData({
          firstName: user.firstName,
          username: user.username,
          gender: user.gender,
          contact: user.contact,
          email: user.email,
          password: user.password,
          role: user.role,
          profilePhoto: null,
          speciality: user.doctorDetails?.speciality || '',
          qualification: user.doctorDetails?.qualification || '',
          registrationNo: user.doctorDetails?.registrationNo || '',
          yearsOfExperience: user.doctorDetails?.yearsOfExperience.toString() || '',
        });
        if (user.profilePhoto) {
          setCurrentPhotoUrl(user.profilePhoto);
        }
      }
    }
  }, [id, isEditMode, getUserById]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.currentTarget.name === 'firstName') {
      const allowed = /^[A-Za-z\s]*$/;
      if (!allowed.test(e.key) && e.key.length === 1) {
        e.preventDefault();
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name } = e.target;
    let { value } = e.target;

    if (name === 'firstName') {
      value = value.replace(/[^A-Za-z\s]/g, '');
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (file: File | null) => {
    setFormData((prev) => ({ ...prev, profilePhoto: file }));
    if (errors.profilePhoto) {
      setErrors((prev) => ({ ...prev, profilePhoto: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    newErrors.firstName = validateRequired(formData.firstName, 'First Name');
    newErrors.username = validateRequired(formData.username, 'Username');
    newErrors.gender = validateRequired(formData.gender, 'Gender');
    newErrors.role = validateRequired(formData.role, 'User Role');
    newErrors.email = validateEmail(formData.email);
    newErrors.contact = validatePhone(formData.contact);

    if (!isEditMode || formData.password) {
      newErrors.password = validatePassword(formData.password);
    }

    if (formData.profilePhoto) {
      newErrors.profilePhoto = validateFile(formData.profilePhoto);
    }

    if (formData.role === 'Doctor') {
      newErrors.speciality = validateRequired(formData.speciality, 'Speciality');
      newErrors.qualification = validateRequired(formData.qualification, 'Qualification');
      newErrors.registrationNo = validateRequired(formData.registrationNo, 'Registration No.');
      newErrors.yearsOfExperience = validateRequired(formData.yearsOfExperience, 'Years of Experience');

      if (formData.yearsOfExperience && isNaN(Number(formData.yearsOfExperience))) {
        newErrors.yearsOfExperience = 'Years of Experience must be a number';
      } else if (Number(formData.yearsOfExperience) < 0) {
        newErrors.yearsOfExperience = 'Years of Experience cannot be negative';
      }
    }

    const filteredErrors = Object.entries(newErrors).reduce(
      (acc, [key, value]) => {
        if (value) acc[key] = value;
        return acc;
      },
      {} as ValidationErrors
    );

    setErrors(filteredErrors);
    return Object.keys(filteredErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const processUser = (photoUrl?: string) => {
      const user: User = {
        id: isEditMode ? id! : Date.now().toString(),
        firstName: formData.firstName,
        username: formData.username,
        gender: formData.gender as Gender,
        contact: formData.contact,
        email: formData.email,
        password: formData.password,
        role: formData.role as UserRole,
        profilePhoto: photoUrl || currentPhotoUrl,
        createdAt: isEditMode ? getUserById(id!)?.createdAt || new Date() : new Date(),
        updatedAt: new Date(),
      };

      if (formData.role === 'Doctor') {
        user.doctorDetails = {
          speciality: formData.speciality,
          qualification: formData.qualification,
          registrationNo: formData.registrationNo,
          yearsOfExperience: Number(formData.yearsOfExperience),
        };
      }

      if (isEditMode) {
        updateUser(id!, user);
      } else {
        addUser(user);
      }

      navigate('/users');
    };

    if (formData.profilePhoto) {
      const reader = new FileReader();
      reader.onloadend = () => {
        processUser(reader.result as string);
      };
      reader.readAsDataURL(formData.profilePhoto);
    } else {
      processUser();
    }
  };

  const genderOptions = [
    { value: 'Male', label: 'Male' },
    { value: 'Female', label: 'Female' },
    { value: 'Other', label: 'Other' },
  ];

  const roleOptions = [
    { value: 'Admin', label: 'Admin' },
    { value: 'Front-desk', label: 'Front-desk' },
    { value: 'Doctor', label: 'Doctor' },
    { value: 'Nurse', label: 'Nurse' },
    { value: 'Lab tech', label: 'Lab tech' },
    { value: 'Scan tech', label: 'Scan tech' },
  ];

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      width: '100%',
      boxSizing: 'border-box',
      overflow: 'hidden',
      flex: 1,
    }}>
      <style>
        {`
          @keyframes slideInLeft {
            from {
              opacity: 0;
              transform: translateX(-20px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
          
          @keyframes slideInRight {
            from {
              opacity: 0;
              transform: translateX(20px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
          
          @keyframes float {
            0%, 100% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(-10px);
            }
          }
          
          .left-panel {
            animation: slideInLeft 0.6s cubic-bezier(0.16, 1, 0.3, 1);
          }
          
          .right-panel {
            animation: slideInRight 0.6s cubic-bezier(0.16, 1, 0.3, 1);
          }
          
          .floating-icon {
            animation: float 3s ease-in-out infinite;
          }
          
          @media (max-width: 768px) {
            .left-panel {
              display: none !important;
            }
          }

          /* Register page input borders */
          .right-panel .form-input,
          .right-panel .form-select {
            border: 1.5px solid #e2e8f0;
            border-radius: 0.5rem;
            background-color: #ffffff;
          }

          .right-panel .form-input:focus,
          .right-panel .form-select:focus {
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
            outline: none;
            background-color: #ffffff;
          }

          .right-panel .form-input.error,
          .right-panel .form-select.error {
            border-color: #ef4444;
          }
        `}
      </style>

      {/* Left Panel - Brand Section */}
      <div 
        className="left-panel"
        style={{
          flex: '0 0 45%',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '3rem',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background Pattern */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: 0.1,
          backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 80%, white 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: '500px', textAlign: 'center' }}>
          {/* Logo/Icon */}
          <div className="floating-icon" style={{
            width: '5rem',
            height: '5rem',
            borderRadius: '1.5rem',
            background: 'rgba(255, 255, 255, 0.2)',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 2rem',
            backdropFilter: 'blur(10px)',
          }}>
            <Heart size={40} />
          </div>

          <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem', lineHeight: 1.2 }}>
            Welcome to SentiaCare
          </h1>
          <p style={{ fontSize: '1.125rem', opacity: 0.95, marginBottom: '3rem', lineHeight: 1.6 }}>
            Join our healthcare platform and manage your practice smarter with advanced tools and seamless workflows.
          </p>

          {/* Feature List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'left' }}>
            {[
              { icon: <Shield size={24} />, title: 'Secure & Compliant', desc: 'HIPAA-compliant data protection' },
              { icon: <Activity size={24} />, title: 'Real-time Updates', desc: 'Instant synchronization across devices' },
              { icon: <Stethoscope size={24} />, title: 'Professional Tools', desc: 'Everything you need in one place' },
            ].map((feature, index) => (
              <div key={index} style={{
                display: 'flex',
                gap: '1rem',
                alignItems: 'flex-start',
                padding: '1rem',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '0.75rem',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
              }}>
                <div style={{
                  flexShrink: 0,
                  width: '2.5rem',
                  height: '2.5rem',
                  borderRadius: '0.5rem',
                  background: 'rgba(255, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  {feature.icon}
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                    {feature.title}
                  </h3>
                  <p style={{ fontSize: '0.875rem', opacity: 0.9, margin: 0 }}>
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form Section */}
      <div 
        className="right-panel"
        style={{
          flex: 1,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: '#f8fafc',
          overflowY: 'auto',
          boxSizing: 'border-box',
        }}
      >
        {/* Header with Back Button */}
        <div style={{
          padding: '1.5rem 2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          borderBottom: '1px solid #e2e8f0',
          background: 'white',
        }}>
          <button
            onClick={() => navigate('/users')}
            style={{
              background: '#f1f5f9',
              border: '1px solid #e2e8f0',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: '#64748b',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#e2e8f0';
              e.currentTarget.style.color = '#475569';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#f1f5f9';
              e.currentTarget.style.color = '#64748b';
            }}
            aria-label="Go back"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0, color: '#0f172a' }}>
              {isEditMode ? 'Edit User Profile' : 'Create Your Account'}
            </h2>
            <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>
              {isEditMode ? 'Update user information' : 'Fill in your details to get started'}
            </p>
          </div>
        </div>

        {/* Form Container */}
        <div style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          boxSizing: 'border-box',
          width: '100%',
        }}>
          <div style={{
            width: '100%',
            background: 'white',
            borderRadius: '1.25rem',
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
            padding: '2.5rem',
            border: '1px solid #e2e8f0',
          }}>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <Input
  label="First Name"
  name="firstName"
  value={formData.firstName}
  onChange={handleChange}
  onKeyDown={handleKeyDown}
  error={errors.firstName}
  required
/>

                <Input
                  label="Username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  error={errors.username}
                  required
                />

                <Select
                  label="Gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  options={genderOptions}
                  error={errors.gender}
                  required
                />

                <Input
                  label="Contact Number"
                  name="contact"
                  type="tel"
                  value={formData.contact}
                  onChange={handleChange}
                  error={errors.contact}
                  placeholder="10-digit number"
                  required
                />

                <Input
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  error={errors.email}
                  required
                />

                <Input
                  label="Password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  error={errors.password}
                  required={!isEditMode}
                  placeholder={isEditMode ? 'Leave blank to keep current' : ''}
                />

                <Select
                  label="User Role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  options={roleOptions}
                  error={errors.role}
                  required
                />

                <div style={{ marginTop: '0.5rem' }}>
                  <FileUpload
                    label="Profile Photo (Optional)"
                    onChange={handleFileChange}
                    error={errors.profilePhoto}
                    currentFile={currentPhotoUrl}
                  />
                </div>

                {formData.role === 'Doctor' && (
                  <>
                    <div style={{ 
                      marginTop: '1rem', 
                      paddingTop: '1.5rem', 
                      borderTop: '2px solid #f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      marginBottom: '0.5rem'
                    }}>
                      <div style={{
                        width: '2rem',
                        height: '2rem',
                        borderRadius: '0.5rem',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        <Stethoscope size={16} color="white" />
                      </div>
                      <div>
                        <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0, color: '#0f172a' }}>
                          Doctor Details
                        </h3>
                        <p style={{ fontSize: '0.8125rem', color: '#64748b', margin: 0 }}>
                          Professional information
                        </p>
                      </div>
                    </div>

                    <Input
                      label="Speciality"
                      name="speciality"
                      value={formData.speciality}
                      onChange={handleChange}
                      error={errors.speciality}
                      required
                    />

                    <Input
                      label="Qualification"
                      name="qualification"
                      value={formData.qualification}
                      onChange={handleChange}
                      error={errors.qualification}
                      required
                    />

                    <Input
                      label="Registration No."
                      name="registrationNo"
                      value={formData.registrationNo}
                      onChange={handleChange}
                      error={errors.registrationNo}
                      required
                    />

                    <Input
                      label="Years of Experience"
                      name="yearsOfExperience"
                      type="number"
                      value={formData.yearsOfExperience}
                      onChange={handleChange}
                      error={errors.yearsOfExperience}
                      min="0"
                      required
                    />
                  </>
                )}
              </div>

              <div style={{ 
                marginTop: '2rem', 
                display: 'flex', 
                gap: '1rem',
              }}>
                <Button 
                  type="button" 
                  variant="secondary" 
                  onClick={() => navigate('/users')}
                  style={{ flex: 1 }}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  style={{ 
                    flex: 1,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none',
                    color: 'white',
                  }}
                >
                  <Save size={18} color="white" />
                  {isEditMode ? 'Update' : 'Register'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserRegistration;