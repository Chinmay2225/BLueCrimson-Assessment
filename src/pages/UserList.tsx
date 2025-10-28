import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUsers } from '../contexts/UserContext.js';
import type { User, UserRole } from '../types.js';
import Button from '../components/Button.js';
import Modal from '../components/Modal.js';
import { Edit, Trash2, Search, UserPlus, Mail, Phone, Users as UsersIcon, Stethoscope, AlertCircle, User as UserIcon, Eye, Trash } from 'lucide-react';

const UserList: React.FC = () => {
  const { users, deleteUser } = useUsers();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [userToView, setUserToView] = useState<User | null>(null);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch = user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = !roleFilter || user.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, searchTerm, roleFilter]);

  const handleView = (id: string) => {
    const user = users.find(u => u.id === id);
    if (user) {
      setUserToView(user);
      setViewModalOpen(true);
    }
  };

  const handleEdit = (id: string) => {
    navigate(`/users/edit/${id}`);
  };

  const handleDelete = (user: User) => {
    setUserToDelete(user);
    setDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (userToDelete) {
      deleteUser(userToDelete.id);
      setDeleteModalOpen(false);
      setUserToDelete(null);
    }
  };

  const getRoleBadgeStyle = (role: UserRole) => {
    const styleMap: Record<UserRole, { bg: string; text: string; border: string }> = {
      'Admin': { bg: '#fef2f2', text: '#991b1b', border: '#fecaca' },
      'Doctor': { bg: '#eff6ff', text: '#1e40af', border: '#bfdbfe' },
      'Nurse': { bg: '#f0fdf4', text: '#065f46', border: '#bbf7d0' },
      'Front-desk': { bg: '#fef3c7', text: '#92400e', border: '#fde68a' },
      'Lab tech': { bg: '#f3e8ff', text: '#6b21a8', border: '#e9d5ff' },
      'Scan tech': { bg: '#ffedd5', text: '#9a3412', border: '#fed7aa' },
    };
    return styleMap[role] || styleMap['Doctor'];
  };

  return (
    <div style={{
      flex: 1,
      width: '100%',
      minHeight: '100vh',
      background: '#f8fafc',
      padding: '2rem',
      boxSizing: 'border-box',
      overflowX: 'clip',
      overflowY: 'auto',
    }}>

      <style>
        {`
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          .user-row {
            animation: fadeInUp 0.3s ease-out;
          }
          
          .action-button {
            transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
          }
          
          .action-button:hover {
            transform: translateY(-1px);
          }
          
          .action-button:active {
            transform: scale(0.95);
          }
        `}
      </style>

      {/* Header */}
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        color: 'white', 
        borderRadius: '1rem', 
        padding: '2rem', 
        marginBottom: '2rem',
        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <UsersIcon size={32} />
              <h1 style={{ fontSize: '2rem', fontWeight: 700, margin: 0 }}>User Management</h1>
            </div>
            <p style={{ margin: 0, opacity: 0.9, fontSize: '1rem' }}>Manage all registered users in the healthcare system</p>
          </div>
          <Button 
            onClick={() => navigate('/users/register')}
            style={{ 
              background: 'white', 
              color: '#667eea', 
              border: 'none',
              fontWeight: 600,
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
            }}
          >
            <UserPlus size={18} />
            Add New User
          </Button>
        </div>
      </div>

      {/* Filters Card */}
      <div className="card" style={{ marginBottom: '1.5rem', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search Input */}
          <div style={{ flex: '1 1 300px', maxWidth: '320px', minWidth: '260px', position: 'relative' }}>
            <Search
              size={18}
              style={{
                position: 'absolute',
                left: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94a3b8',
                pointerEvents: 'none',
                zIndex: 1,
              }}
            />
            <input
              type="text"
              placeholder="Search by name, username, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
              style={{
                width: '100%',
                padding: '0.6rem 0.9rem',
                paddingLeft: '2.75rem',
                fontSize: '0.9375rem',
                border: '1.5px solid #e2e8f0',
                borderRadius: '0.75rem',
                transition: 'all 0.2s',
                backgroundColor: '#f8fafc',
                minHeight: '44px',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#667eea';
                e.currentTarget.style.backgroundColor = '#ffffff';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.backgroundColor = '#f8fafc';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </div>

          {/* Role Filter */}
          <div style={{ flex: '1 1 300px', maxWidth: '320px', minWidth: '260px' }}>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as UserRole | '')}
              className="form-select"
              style={{
                width: '100%',
                fontSize: '0.9375rem',
                border: '1.5px solid #e2e8f0',
                borderRadius: '0.75rem',
                backgroundColor: '#f8fafc',
                transition: 'all 0.2s',
                padding: '0.6rem 0.9rem',
                minHeight: '44px',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#667eea';
                e.currentTarget.style.backgroundColor = '#ffffff';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.backgroundColor = '#f8fafc';
              }}
            >
              <option value="">All Roles</option>
              <option value="Admin">Admin</option>
              <option value="Doctor">Doctor</option>
              <option value="Nurse">Nurse</option>
              <option value="Front-desk">Front-desk</option>
              <option value="Lab tech">Lab tech</option>
              <option value="Scan tech">Scan tech</option>
            </select>
          </div>

          {/* Results Count */}
          <div style={{
            padding: '0.625rem 1rem',
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
            borderRadius: '0.75rem',
            fontSize: '0.875rem',
            fontWeight: 600,
            color: '#475569',
            border: '1px solid #e2e8f0',
          }}>
            {filteredUsers.length} {filteredUsers.length === 1 ? 'user' : 'users'}
          </div>
        </div>
      </div>

      {/* Users Table */}
      {filteredUsers.length === 0 ? (
        <div className="card" style={{ boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
          <div style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            color: '#64748b',
          }}>
            <UsersIcon size={64} color="#cbd5e1" style={{ margin: '0 auto 1.5rem' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem', color: '#475569' }}>
              No Users Found
            </h3>
            <p style={{ fontSize: '1rem', fontWeight: 400, marginBottom: '1.5rem' }}>
              {searchTerm || roleFilter ? 'Try adjusting your search or filter criteria' : 'Get started by adding your first user'}
            </p>
            {!searchTerm && !roleFilter && (
              <Button onClick={() => navigate('/users/register')}>
                <UserPlus size={18} />
                Add First User
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div style={{
          background: 'white',
          borderRadius: '1rem',
          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
          overflow: 'hidden',
        }}>
          {/* Table Container with horizontal scroll for mobile */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              minWidth: '800px',
            }}>
              {/* Table Header */}
              <thead>
                <tr style={{
                  background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
                  borderBottom: '2px solid #e2e8f0',
                }}>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'left',
                    fontSize: '0.875rem',
                    fontWeight: 700,
                    color: '#374151',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    whiteSpace: 'nowrap',
                  }}>
                    Name
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'left',
                    fontSize: '0.875rem',
                    fontWeight: 700,
                    color: '#374151',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    whiteSpace: 'nowrap',
                  }}>
                    Username
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'left',
                    fontSize: '0.875rem',
                    fontWeight: 700,
                    color: '#374151',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    whiteSpace: 'nowrap',
                  }}>
                    Email
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'left',
                    fontSize: '0.875rem',
                    fontWeight: 700,
                    color: '#374151',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    whiteSpace: 'nowrap',
                  }}>
                    Phone
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'left',
                    fontSize: '0.875rem',
                    fontWeight: 700,
                    color: '#374151',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    whiteSpace: 'nowrap',
                  }}>
                    Gender
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'left',
                    fontSize: '0.875rem',
                    fontWeight: 700,
                    color: '#374151',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    whiteSpace: 'nowrap',
                  }}>
                    Specialization
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'left',
                    fontSize: '0.875rem',
                    fontWeight: 700,
                    color: '#374151',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    whiteSpace: 'nowrap',
                  }}>
                    Role
                  </th>
                  <th style={{
                    padding: '1rem',
                    textAlign: 'center',
                    fontSize: '0.875rem',
                    fontWeight: 700,
                    color: '#374151',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    whiteSpace: 'nowrap',
                  }}>
                    Actions
                  </th>
                </tr>
              </thead>
              
              {/* Table Body */}
              <tbody>
                {filteredUsers.map((user, index) => {
                  const roleStyle = getRoleBadgeStyle(user.role);
                  const isEvenRow = index % 2 === 0;
                  
                  return (
                    <tr
                      key={user.id}
                      className="user-row"
                      style={{
                        backgroundColor: isEvenRow ? '#ffffff' : '#f9fafb',
                        borderBottom: '1px solid #f1f5f9',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#f0f9ff';
                        e.currentTarget.style.transform = 'scale(1.005)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = isEvenRow ? '#ffffff' : '#f9fafb';
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                    >
                      {/* Name Column with Avatar */}
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{
                            width: '2.5rem',
                            height: '2.5rem',
                            borderRadius: '0.5rem',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '0.875rem',
                            fontWeight: 700,
                            flexShrink: 0,
                          }}>
                            {user.firstName.charAt(0).toUpperCase()}
                          </div>
                          <span style={{
                            fontSize: '0.875rem',
                            fontWeight: 600,
                            color: '#0f172a',
                          }}>
                            {user.firstName}
                          </span>
                        </div>
                      </td>
                      
                      {/* Username Column */}
                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          fontSize: '0.875rem',
                          color: '#64748b',
                          fontFamily: 'monospace',
                        }}>
                          @{user.username}
                        </span>
                      </td>
                      
                      {/* Email Column */}
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Mail size={14} color="#64748b" style={{ flexShrink: 0 }} />
                          <span style={{
                            fontSize: '0.875rem',
                            color: '#475569',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            maxWidth: '200px',
                          }}>
                            {user.email}
                          </span>
                        </div>
                      </td>
                      
                      {/* Phone Column */}
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Phone size={14} color="#64748b" style={{ flexShrink: 0 }} />
                          <span style={{
                            fontSize: '0.875rem',
                            color: '#475569',
                            fontFamily: 'monospace',
                          }}>
                            {user.contact}
                          </span>
                        </div>
                      </td>
                      
                      {/* Gender Column */}
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <UserIcon size={14} color="#64748b" style={{ flexShrink: 0 }} />
                          <span style={{
                            fontSize: '0.875rem',
                            color: '#475569',
                          }}>
                            {user.gender}
                          </span>
                        </div>
                      </td>
                      
                      {/* Specialization Column */}
                      <td style={{ padding: '1rem' }}>
                        {user.doctorDetails ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Stethoscope size={14} color="#667eea" style={{ flexShrink: 0 }} />
                            <span style={{
                              fontSize: '0.875rem',
                              color: '#667eea',
                              fontWeight: 500,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              maxWidth: '150px',
                            }}>
                              {user.doctorDetails.speciality}
                            </span>
                          </div>
                        ) : (
                          <span style={{
                            fontSize: '0.875rem',
                            color: '#94a3b8',
                            fontStyle: 'italic',
                          }}>
                            N/A
                          </span>
                        )}
                      </td>
                      
                      {/* Role Column */}
                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          padding: '0.25rem 0.5rem',
                          borderRadius: '0.375rem',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          backgroundColor: roleStyle.bg,
                          color: roleStyle.text,
                          border: `1px solid ${roleStyle.border}`,
                          whiteSpace: 'nowrap',
                        }}>
                          {user.role}
                        </span>
                      </td>
                      
                      {/* Actions Column */}
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                          {/* View Button - Blue */}
                          <button
                            onClick={() => handleView(user.id)}
                            title="View User Details"
                            style={{
                              padding: '0.5rem',
                              backgroundColor: '#dbeafe', // bg-blue-100
                              borderRadius: '0.75rem', // rounded-xl
                              color: '#2563eb', // text-blue-600
                              border: 'none',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s ease',
                              minWidth: '2.5rem',
                              minHeight: '2.5rem',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#bfdbfe'; // hover:bg-blue-200
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#dbeafe';
                            }}
                          >
                            <Eye size={18} strokeWidth={2} style={{ display: 'block' }} />
                          </button>
                          
                          {/* Edit Button - Green */}
                          <button
                            onClick={() => handleEdit(user.id)}
                            title="Edit User"
                            style={{
                              padding: '0.5rem',
                              backgroundColor: '#dcfce7', // bg-green-100
                              borderRadius: '0.75rem', // rounded-xl
                              color: '#16a34a', // text-green-600
                              border: 'none',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s ease',
                              minWidth: '2.5rem',
                              minHeight: '2.5rem',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#bbf7d0'; // hover:bg-green-200
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#dcfce7';
                            }}
                          >
                            <Edit size={18} strokeWidth={2} style={{ display: 'block' }} />
                          </button>
                          
                          {/* Delete Button - Red */}
                          <button
                            onClick={() => handleDelete(user)}
                            title="Delete User"
                            style={{
                              padding: '0.5rem',
                              backgroundColor: '#fee2e2', // bg-red-100
                              borderRadius: '0.75rem', // rounded-xl
                              color: '#dc2626', // text-red-600
                              border: 'none',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s ease',
                              minWidth: '2.5rem',
                              minHeight: '2.5rem',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#fecaca'; // hover:bg-red-200
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#fee2e2';
                            }}
                          >
                            <Trash size={18} strokeWidth={2} style={{ display: 'block' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View User Details Modal */}
      <Modal
        isOpen={viewModalOpen}
        onClose={() => {
          setViewModalOpen(false);
          setUserToView(null);
        }}
        title="User Details"
      >
        {userToView && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* User Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{
                width: '4rem',
                height: '4rem',
                borderRadius: '1rem',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '1.5rem',
                fontWeight: 700,
                flexShrink: 0,
              }}>
                {userToView.firstName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 600, color: '#0f172a', margin: 0, marginBottom: '0.25rem' }}>
                  {userToView.firstName}
                </h3>
                <p style={{ fontSize: '1rem', color: '#64748b', margin: 0, fontFamily: 'monospace' }}>
                  @{userToView.username}
                </p>
              </div>
              <div style={{ marginLeft: 'auto' }}>
                {(() => {
                  const roleStyle = getRoleBadgeStyle(userToView.role);
                  return (
                    <span style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      backgroundColor: roleStyle.bg,
                      color: roleStyle.text,
                      border: `1px solid ${roleStyle.border}`,
                    }}>
                      {userToView.role}
                    </span>
                  );
                })()}
              </div>
            </div>

            {/* User Details Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
              {/* Contact Information */}
              <div style={{ padding: '1.5rem', backgroundColor: '#f8fafc', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                <h4 style={{ fontSize: '1.125rem', fontWeight: 600, color: '#374151', margin: 0, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Mail size={20} color="#667eea" />
                  Contact Information
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div>
                    <label style={{ fontSize: '0.875rem', fontWeight: 500, color: '#6b7280', display: 'block', marginBottom: '0.25rem' }}>Email</label>
                    <p style={{ fontSize: '0.875rem', color: '#374151', margin: 0, wordBreak: 'break-all' }}>{userToView.email}</p>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.875rem', fontWeight: 500, color: '#6b7280', display: 'block', marginBottom: '0.25rem' }}>Phone</label>
                    <p style={{ fontSize: '0.875rem', color: '#374151', margin: 0, fontFamily: 'monospace' }}>{userToView.contact}</p>
                  </div>
                </div>
              </div>

              {/* Personal Information */}
              <div style={{ padding: '1.5rem', backgroundColor: '#f8fafc', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                <h4 style={{ fontSize: '1.125rem', fontWeight: 600, color: '#374151', margin: 0, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <UserIcon size={20} color="#667eea" />
                  Personal Information
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div>
                    <label style={{ fontSize: '0.875rem', fontWeight: 500, color: '#6b7280', display: 'block', marginBottom: '0.25rem' }}>Gender</label>
                    <p style={{ fontSize: '0.875rem', color: '#374151', margin: 0 }}>{userToView.gender}</p>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.875rem', fontWeight: 500, color: '#6b7280', display: 'block', marginBottom: '0.25rem' }}>Date of Birth</label>
                    <p style={{ fontSize: '0.875rem', color: '#374151', margin: 0 }}>{userToView.dateOfBirth || 'Not provided'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Professional Information */}
            {userToView.doctorDetails && (
              <div style={{ padding: '1.5rem', backgroundColor: '#f0f9ff', borderRadius: '0.75rem', border: '1px solid #bfdbfe' }}>
                <h4 style={{ fontSize: '1.125rem', fontWeight: 600, color: '#374151', margin: 0, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Stethoscope size={20} color="#667eea" />
                  Professional Information
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.875rem', fontWeight: 500, color: '#6b7280', display: 'block', marginBottom: '0.25rem' }}>Specialization</label>
                    <p style={{ fontSize: '0.875rem', color: '#667eea', fontWeight: 500, margin: 0 }}>{userToView.doctorDetails.speciality}</p>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.875rem', fontWeight: 500, color: '#6b7280', display: 'block', marginBottom: '0.25rem' }}>License Number</label>
                    <p style={{ fontSize: '0.875rem', color: '#374151', margin: 0, fontFamily: 'monospace' }}>{userToView.doctorDetails.licenseNumber || 'Not provided'}</p>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.875rem', fontWeight: 500, color: '#6b7280', display: 'block', marginBottom: '0.25rem' }}>Years of Experience</label>
                    <p style={{ fontSize: '0.875rem', color: '#374151', margin: 0 }}>{userToView.doctorDetails.yearsOfExperience || 'Not provided'} years</p>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
              <Button
                onClick={() => {
                  setViewModalOpen(false);
                  setUserToView(null);
                  handleEdit(userToView.id);
                }}
                style={{ flex: 1, backgroundColor: '#22c55e', color: 'white' }}
              >
                <Edit size={18} />
                Edit User
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setViewModalOpen(false);
                  setUserToView(null);
                }}
                style={{ flex: 1 }}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setUserToDelete(null);
        }}
        title="Delete User"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Warning Icon */}
          <div style={{
            width: '3.5rem',
            height: '3.5rem',
            borderRadius: '50%',
            background: '#fef2f2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto',
          }}>
            <AlertCircle size={32} color="#ef4444" />
          </div>

          {/* Message */}
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: '1rem', color: '#475569', margin: 0, marginBottom: '0.5rem' }}>
              Are you sure you want to delete
            </p>
            <p style={{ fontSize: '1.125rem', fontWeight: 600, color: '#0f172a', margin: 0 }}>
              {userToDelete?.firstName} (@{userToDelete?.username})?
            </p>
            <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0, marginTop: '0.75rem' }}>
              This action cannot be undone.
            </p>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <Button
              variant="secondary"
              onClick={() => {
                setDeleteModalOpen(false);
                setUserToDelete(null);
              }}
              style={{ flex: 1 }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={confirmDelete}
              style={{ flex: 1 }}
            >
              <Trash2 size={18} />
              Delete User
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default UserList;