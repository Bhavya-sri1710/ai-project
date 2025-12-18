// src/app/components/ui/LoadingSpinner.jsx
import React from 'react';
import styles from './LoadingSpinner.module.css';

export default function LoadingSpinner({ size = 'medium', color = 'primary' }) {
  return (
    <div className={`${styles.spinner} ${styles[size]} ${styles[color]}`}>
      <div className={styles.spinnerInner}>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
      </div>
    </div>
  );
}