// src/app/components/admin/UserManagement.jsx
'use client';

import { useState } from 'react';
import { colors, fontStyles } from '../../../../styles/theme.js';

const containerStyle = {
  padding: '20px',
  border: `1px solid ${colors.border}`,
  borderRadius: '8px',
  backgroundColor: colors.surface,
  boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
  ...fontStyles,
  marginBottom: '20px',
};

const titleStyle = {
  ...fontStyles,
  fontSize: '20px',
  fontWeight: 'bold',
  marginBottom: '15px',
};

const userListStyle = {
  listStyle: 'none',
  padding: '0',
  margin: '0',
};

const userItemStyle = {
  padding: '10px 0',
  borderBottom: `1px solid ${colors.border}`,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const buttonStyle = {
  padding: '8px 15px',
  fontSize: fontStyles.fontSize,
  color: colors.surface,
  backgroundColor: colors.primary,
  border: 'none',
  borderRadius: '5px',
  cursor: 'pointer',
  transition: 'background-color 0.3s ease',
};

const users = [
  { id: 1, name: 'Admin User', role: 'Admin', apiKey: 'ab12cd34ef56...' },
  { id: 2, name: 'Analyst Jane', role: 'Analyst', apiKey: 'gh78ij90kl12...' },
];

export default function UserManagement() {
  const [newUser, setNewUser] = useState('');

  const handleAddUser = () => {
    if (newUser) {
      console.log(`Adding new user: ${newUser}`);
      setNewUser('');
    }
  };

  const handleGenerateApiKey = (userId) => {
    console.log(`Generating new API key for user ID: ${userId}`);
  };

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>User Management</h2>
      <ul style={userListStyle}>
        {users.map((user) => (
          <li key={user.id} style={userItemStyle}>
            <div style={{...fontStyles}}>
              <strong>{user.name}</strong> ({user.role})
              <p style={{margin: '5px 0 0 0', fontSize: '12px', color: colors.secondary}}>API Key: {user.apiKey}</p>
            </div>
            <button onClick={() => handleGenerateApiKey(user.id)} style={buttonStyle}>
              Generate New Key
            </button>
          </li>
        ))}
      </ul>
      <div style={{...fontStyles, marginTop: '20px'}}>
        <input
          type="text"
          placeholder="New User Name"
          value={newUser}
          onChange={(e) => setNewUser(e.target.value)}
          style={{...inputStyle, width: 'calc(100% - 100px)'}}
        />
        <button onClick={handleAddUser} style={{...buttonStyle, marginLeft: '10px'}}>
          Add User
        </button>
      </div>
    </div>
  );
}