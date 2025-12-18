// src/app/components/admin/ModelManagement.jsx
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

const infoStyle = {
  ...fontStyles,
  color: colors.secondary,
  marginBottom: '10px',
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
  marginTop: '10px',
};

export default function ModelManagement() {
  const [isRetraining, setIsRetraining] = useState(false);

  const handleRetrain = () => {
    setIsRetraining(true);
    console.log('Initiating model retraining...');
    setTimeout(() => {
      setIsRetraining(false);
      console.log('Model retraining complete.');
    }, 3000);
  };

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>Model Management</h2>
      <div style={infoStyle}>
        <p>Current Model Version: XGBoost 1.2</p>
        <p>Last Retrained: 2024-08-01</p>
        <p>Performance: 99.2% Accuracy</p>
      </div>
      <button 
        onClick={handleRetrain} 
        style={buttonStyle} 
        disabled={isRetraining}
      >
        {isRetraining ? 'Retraining...' : 'Trigger Retraining'}
      </button>
    </div>
  );
}