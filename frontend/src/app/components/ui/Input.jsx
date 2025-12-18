// src/app/components/ui/Input.jsx
import { colors, fontStyles } from '../../../../styles/theme.js';

const inputStyle = {
  width: '100%',
  padding: '10px 15px',
  fontSize: fontStyles.fontSize,
  borderRadius: '5px',
  border: `1px solid ${colors.border}`,
  boxSizing: 'border-box',
};

export default function Input(props) {
  return (
    <input
      {...props}
      style={inputStyle}
    />
  );
}