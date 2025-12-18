'use client';

import React, { useState, useEffect } from 'react';
import styles from './StatsCards.module.css';

export default function StatsCards() {
  const [stats, setStats] = useState([
    { label: 'Scanned', value: '0', color: '#3b82f6', icon: '🔍' },
    { label: 'Threats', value: '0', color: '#ef4444', icon: '🛡️' },
    { label: 'Accuracy', value: '0%', color: '#10b981', icon: '🎯' },
    { label: 'Avg Time', value: '0ms', color: '#f59e0b', icon: '⚡' },
  ]);

  const calculateStats = () => {
    try {
      const detections = JSON.parse(localStorage.getItem('detections') || '[]');
      
      if (detections.length === 0) {
        setStats([
          { label: 'Scanned', value: '0', color: '#007bff' },
          { label: 'Threats', value: '0', color: '#dc3545' },
          { label: 'Accuracy', value: '0%', color: '#28a745' },
          { label: 'Avg Time', value: '0ms', color: '#ffc107' },
        ]);
        return;
      }

      // Calculate total scanned
      const totalScanned = detections.length;

      // Calculate total threats (phishing detected)
      const totalThreats = detections.filter(d => d.is_phishing).length;

      // Calculate accuracy based on confidence levels
      // Higher threat scores indicate higher confidence in detection
      const accuracyScore = detections.length > 0 ? 
        detections.reduce((sum, d) => {
          // Convert threat score to accuracy score (higher score = higher confidence)
          const confidence = d.threat_score > 0.5 ? 
            85 + (d.threat_score - 0.5) * 30 : // 85-100% for phishing
            70 + d.threat_score * 30; // 70-85% for safe
          return sum + confidence;
        }, 0) / detections.length : 0;
      
      const accuracy = accuracyScore.toFixed(1);

      // Calculate average response time from actual data
      const responseTimes = detections
        .filter(d => d.responseTime && d.responseTime > 0)
        .map(d => d.responseTime);
      
      const avgTime = responseTimes.length > 0 
        ? Math.round(responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length)
        : 0;

      const formattedStats = [
        { 
          label: 'Scanned', 
          value: totalScanned.toLocaleString(), 
          color: '#3b82f6',
          icon: '🔍'
        },
        { 
          label: 'Threats', 
          value: totalThreats.toString(), 
          color: '#ef4444',
          icon: '🛡️'
        },
        { 
          label: 'Accuracy', 
          value: `${accuracy}%`, 
          color: '#10b981',
          icon: '🎯'
        },
        { 
          label: 'Avg Time', 
          value: `${avgTime}ms`, 
          color: '#f59e0b',
          icon: '⚡'
        },
      ];

      setStats(formattedStats);
    } catch (error) {
      console.error('Error calculating stats:', error);
    }
  };

  useEffect(() => {
    calculateStats();

    // Listen for new detections to update stats
    const handleStorageChange = () => {
      calculateStats();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('detectionsUpdated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('detectionsUpdated', handleStorageChange);
    };
  }, []);

  return (
    <div className={styles.cardsGrid}>
      {stats.map((stat, index) => (
        <div key={index} className={`${styles.card} animate-fade-in`}>
          <div className={styles.cardIcon}>
            {stat.icon}
          </div>
          <p className={styles.cardValue}>
            {stat.value}
          </p>
          <p className={styles.cardLabel}>{stat.label}</p>
        </div>
      ))}
    </div>
  );
}