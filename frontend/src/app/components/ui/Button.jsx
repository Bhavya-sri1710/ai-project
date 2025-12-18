// src/app/components/ui/Button.jsx
import { colors, fontStyles } from '../../../../styles/theme.js';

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

const secondaryStyle = {
  backgroundColor: colors.secondary,
};

export default function Button({ children, onClick, variant = 'primary' }) {
  const finalStyle = variant === 'secondary' ? { ...buttonStyle, ...secondaryStyle } : buttonStyle;
  
  return (
    <button onClick={onClick} style={finalStyle}>
      {children}
    </button>
  );
}