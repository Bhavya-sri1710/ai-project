// src/app/page.js
import React from 'react';
import Header from './components/common/Header';
import StatsCards from './components/dashboard/StatsCards';
import UrlScanner from './components/dashboard/UrlScanner';
import RecentDetections from './components/dashboard/RecentDetections';
import styles from './page.module.css';

export default function Home() {
  return (
    <div className={styles.page}>
      {/* Floating background elements */}
      <div className={styles.floatingElements}>
        <div className={styles.floatingElement}>🛡️</div>
        <div className={styles.floatingElement}>🔍</div>
        <div className={styles.floatingElement}>⚡</div>
        <div className={styles.floatingElement}>🎯</div>
      </div>
      
      <Header />
      
      <main className={styles.mainContent}>
        <div className={styles.dashboardContainer}>
          <div className={styles.contentGrid}>
            <div className={styles.statsSection}>
              <StatsCards />
            </div>
            
            <div className={styles.combinedSection}>
              <RecentDetections />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}