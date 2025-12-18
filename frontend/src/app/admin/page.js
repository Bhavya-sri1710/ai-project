// src/app/admin/page.js
import { colors, fontStyles } from '../../styles/theme.js';
import ModelManagement from '../components/admin/ModelManagement';
import ThreatIntelConfig from '../components/admin/ThreatIntelConfig';
import UserManagement from '../components/admin/UserManagement';
import Header from '../components/common/Header';

const pageStyle = {
  ...fontStyles,
  backgroundColor: colors.background,
  minHeight: '100vh',
  padding: '20px',
};

const mainStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
  maxWidth: '1200px',
  margin: '0 auto',
};

const sectionTitleStyle = {
  ...fontStyles,
  fontSize: '24px',
  fontWeight: 'bold',
  marginTop: '20px',
  marginBottom: '10px',
  color: colors.primary,
};

export default function AdminPage() {
  return (
    <div style={pageStyle}>
      <Header />
      <main style={mainStyle}>
        <h1 style={sectionTitleStyle}>Administrative Panel</h1>
        <ModelManagement />
        <ThreatIntelConfig />
        <UserManagement />
      </main>
    </div>
  );
}