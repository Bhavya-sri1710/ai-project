// src/app/components/admin/ThreatIntelConfig.jsx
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

const inputStyle = {
  width: '100%',
  padding: '10px 15px',
  fontSize: fontStyles.fontSize,
  borderRadius: '5px',
  border: `1px solid ${colors.border}`,
  marginBottom: '10px',
  boxSizing: 'border-box',
};

const buttonContainerStyle = {
  display: 'flex',
  gap: '10px',
  marginTop: '10px',
};

const buttonStyle = {
  padding: '10px 20px',
  fontSize: fontStyles.fontSize,
  color: colors.surface,
  backgroundColor: colors.primary,
  border: 'none',
  borderRadius: '5px',
  cursor: 'pointer',
  transition: 'background-color 0.3s ease',
};

const secondaryButtonStyle = {
  ...buttonStyle,
  backgroundColor: colors.secondary,
};

const statusStyle = {
  ...fontStyles,
  fontSize: '14px',
  marginTop: '10px',
  color: colors.secondary,
};

export default function ThreatIntelConfig() {
  const [url, setUrl] = useState('');

  const handleAdd = () => {
    if (url) {
      console.log(`Adding to blacklist: ${url}`);
      setUrl('');
    }
  };

  const handleClear = () => {
    console.log('Clearing custom blacklist...');
  };

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>Threat Intelligence Management</h2>
      <p style={statusStyle}>Status: VirusTotal and Whois feeds are **Active**.</p>
      
      <label style={{...fontStyles, display: 'block', marginBottom: '5px'}}>Add URL to Custom Blacklist</label>
      <input
        type="text"
        placeholder="e.g., bad-site.com"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        style={inputStyle}
      />
      <div style={buttonContainerStyle}>
        <button onClick={handleAdd} style={buttonStyle}>Add to Blacklist</button>
        <button onClick={handleClear} style={secondaryButtonStyle}>Clear Blacklist</button>
      </div>
    </div>
  );
}