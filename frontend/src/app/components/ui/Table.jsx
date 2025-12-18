// src/app/components/ui/Table.jsx
import { colors, fontStyles } from '../../../../styles/theme.js';

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  ...fontStyles,
};

const thStyle = {
  textAlign: 'left',
  padding: '12px 15px',
  backgroundColor: colors.background,
  borderBottom: `2px solid ${colors.border}`,
  fontWeight: 'bold',
};

const tdStyle = {
  padding: '12px 15px',
  borderBottom: `1px solid ${colors.border}`,
};

export default function Table({ headers, data }) {
  return (
    <table style={tableStyle}>
      <thead>
        <tr>
          {headers.map((header, index) => (
            <th key={index} style={thStyle}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, cellIndex) => (
              <td key={cellIndex} style={tdStyle}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}