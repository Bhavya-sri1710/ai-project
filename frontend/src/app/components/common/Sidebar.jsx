// src/app/components/common/Sidebar.jsx
import { colors, fontStyles } from '../../../styles/theme.js';

const sidebarStyle = {
  width: '250px',
  backgroundColor: colors.surface,
  height: '100vh',
  padding: '20px',
  boxShadow: '2px 0 5px rgba(0,0,0,0.1)',
  ...fontStyles,
};

const navLinkStyle = {
  display: 'block',
  padding: '10px 0',
  textDecoration: 'none',
  color: colors.text,
  fontWeight: 'bold',
  transition: 'color 0.3s ease',
};

export default function Sidebar() {
  return (
    <aside style={sidebarStyle}>
      <h3 style={{ marginBottom: '20px' }}>Navigation</h3>
      <a href="/" style={navLinkStyle}>Dashboard</a>
      <a href="/admin" style={navLinkStyle}>Admin Panel</a>
    </aside>
  );
}