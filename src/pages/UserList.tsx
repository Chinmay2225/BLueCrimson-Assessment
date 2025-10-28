import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUsers } from '../contexts/UserContext.js';
import type { User, UserRole } from '../types.js';
import Button from '../components/Button.js';
import Modal from '../components/Modal.js';
import { Edit, Trash2, Search, UserPlus, Mail, Phone, Users as UsersIcon, Stethoscope, AlertCircle, User as UserIcon } from 'lucide-react';

const UserList: React.FC = () => {
  const { users, deleteUser } = useUsers();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch = user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = !roleFilter || user.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, searchTerm, roleFilter]);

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
          
          .user-card {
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
          <div style={{ flex: 1, minWidth: '280px', position: 'relative' }}>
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
                width: '90%',
                paddingLeft: '2.75rem',
                fontSize: '0.9375rem',
                border: '1.5px solid #e2e8f0',
                borderRadius: '0.75rem',
                transition: 'all 0.2s',
                backgroundColor: '#f8fafc',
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
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as UserRole | '')}
            className="form-select"
            style={{
              minWidth: '200px',
              fontSize: '0.9375rem',
              border: '1.5px solid #e2e8f0',
              borderRadius: '0.75rem',
              backgroundColor: '#f8fafc',
              transition: 'all 0.2s',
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

      {/* Users Grid */}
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
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
          gap: '1.5rem',
        }}>
          {filteredUsers.map((user, index) => {
            const roleStyle = getRoleBadgeStyle(user.role);
            const isHovered = hoveredCard === user.id;

            return (
              <div
                key={user.id}
                className="user-card"
                onMouseEnter={() => setHoveredCard(user.id)}
                onMouseLeave={() => setHoveredCard(null)}
                style={{
                  background: 'white',
                  borderRadius: '1rem',
                  padding: '1.5rem',
                  border: `2px solid ${isHovered ? '#667eea' : '#e2e8f0'}`,
                  boxShadow: isHovered ? '0 10px 15px -3px rgb(0 0 0 / 0.1)' : '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  transform: isHovered ? 'translateY(-2px)' : 'translateY(0)',
                  animationDelay: `${index * 0.05}s`,
                }}
              >
                {/* User Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flex: 1 }}>
                    {/* Avatar */}
                    <div style={{
                      width: '3.5rem',
                      height: '3.5rem',
                      borderRadius: '0.75rem',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '1.25rem',
                      fontWeight: 700,
                      flexShrink: 0,
                    }}>
                      {user.firstName.charAt(0).toUpperCase()}
                    </div>

                    {/* Name and Username */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{
                        fontSize: '1.125rem',
                        fontWeight: 600,
                        color: '#0f172a',
                        margin: 0,
                        marginBottom: '0.25rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {user.firstName}
                      </h3>
                      <p style={{
                        fontSize: '0.875rem',
                        color: '#64748b',
                        margin: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        @{user.username}
                      </p>
                    </div>
                  </div>

                  {/* Role Badge */}
                  <span style={{
                    padding: '0.375rem 0.75rem',
                    borderRadius: '0.5rem',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    backgroundColor: roleStyle.bg,
                    color: roleStyle.text,
                    border: `1px solid ${roleStyle.border}`,
                    whiteSpace: 'nowrap',
                  }}>
                    {user.role}
                  </span>
                </div>

                {/* User Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  {/* Email */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                    <Mail size={16} color="#64748b" style={{ flexShrink: 0 }} />
                    <span style={{
                      fontSize: '0.875rem',
                      color: '#475569',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}>
                      {user.email}
                    </span>
                  </div>

                  {/* Phone */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                    <Phone size={16} color="#64748b" style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: '0.875rem', color: '#475569' }}>
                      {user.contact}
                    </span>
                  </div>

                  {/* Gender */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                    <UserIcon size={16} color="#64748b" style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: '0.875rem', color: '#475569' }}>
                      {user.gender}
                    </span>
                  </div>

                  {/* Doctor Speciality */}
                  {user.doctorDetails && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                      <Stethoscope size={16} color="#667eea" style={{ flexShrink: 0 }} />
                      <span style={{
                        fontSize: '0.875rem',
                        color: '#667eea',
                        fontWeight: 500,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {user.doctorDetails.speciality}
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                  <button
                    className="action-button"
                    onClick={() => handleEdit(user.id)}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      padding: '0.625rem 1rem',
                      background: '#f8fafc',
                      border: '1.5px solid #e2e8f0',
                      borderRadius: '0.625rem',
                      color: '#475569',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#667eea';
                      e.currentTarget.style.borderColor = '#667eea';
                      e.currentTarget.style.color = 'white';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#f8fafc';
                      e.currentTarget.style.borderColor = '#e2e8f0';
                      e.currentTarget.style.color = '#475569';
                    }}
                  >
                    <Edit size={16} />
                    Edit
                  </button>

                  <button
                    className="action-button"
                    onClick={() => handleDelete(user)}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      padding: '0.625rem 1rem',
                      background: '#fef2f2',
                      border: '1.5px solid #fecaca',
                      borderRadius: '0.625rem',
                      color: '#991b1b',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#ef4444';
                      e.currentTarget.style.borderColor = '#ef4444';
                      e.currentTarget.style.color = 'white';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#fef2f2';
                      e.currentTarget.style.borderColor = '#fecaca';
                      e.currentTarget.style.color = '#991b1b';
                    }}
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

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