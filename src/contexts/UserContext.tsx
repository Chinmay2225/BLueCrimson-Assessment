import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from '../types.js';
import { dummyUsers } from '../utils/dummyData.js';

interface UserContextType {
  users: User[];
  addUser: (user: User) => void;
  updateUser: (id: string, user: User) => void;
  deleteUser: (id: string) => void;
  getUserById: (id: string) => User | undefined;
  getDoctors: () => User[];
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(dummyUsers);

  const addUser = (user: User) => {
    setUsers((prev) => [...prev, user]);
  };

  const updateUser = (id: string, updatedUser: User) => {
    setUsers((prev) =>
      prev.map((user) => (user.id === id ? updatedUser : user))
    );
  };

  const deleteUser = (id: string) => {
    setUsers((prev) => prev.filter((user) => user.id !== id));
  };

  const getUserById = (id: string) => {
    return users.find((user) => user.id === id);
  };

  const getDoctors = () => {
    return users.filter((user) => user.role === 'Doctor');
  };

  return (
    <UserContext.Provider
      value={{
        users,
        addUser,
        updateUser,
        deleteUser,
        getUserById,
        getDoctors,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUsers = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUsers must be used within a UserProvider');
  }
  return context;
};