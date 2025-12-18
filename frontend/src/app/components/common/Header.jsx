// src/app/components/common/Header.js
import React from 'react';
import styles from './Header.module.css';

export default function Header() {
  return (
    <header className={`${styles.header} animate-fade-in`}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>🛡️</div>
        <div className={styles.logoContent}>
          <span className={styles.logoText}>Phishing Guard</span>
          <p className={styles.logoSubtitle}>Advanced URL Threat Detection & Analysis Platform</p>
        </div>
      </div>
      <div className={styles.userSection}>
        <div className={styles.userAvatar}>A</div>
        <span className={styles.userName}>Admin</span>
        <div className={styles.statusIndicator}></div>
      </div>
    </header>
  );
}