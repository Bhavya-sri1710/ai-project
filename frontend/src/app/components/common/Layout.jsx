// src/app/components/common/Layout.jsx
import { colors, fontStyles } from '../../../styles/theme.js';
import Sidebar from './Sidebar';

const layoutStyle = {
  display: 'flex',
  ...fontStyles, // Added to ensure font styles are applied
};

const contentStyle = {
  flexGrow: '1',
  padding: '20px',
};

export default function Layout({ children }) {
  return (
    <div style={layoutStyle}>
      <Sidebar />
      <div style={contentStyle}>
        {children}
      </div>
    </div>
  );
}