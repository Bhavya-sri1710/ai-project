'use client';

import React, { useState } from 'react';
import { detectPhishing } from '../../../services/api';
import styles from './UrlScanner.module.css';

export default function UrlScanner() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const isValidUrl = (string) => {
    try {
      const urlObj = new URL(string);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch (_) {
      return false;
    }
  };

  const handleScan = async (e) => {
    e.preventDefault();
    if (!url) return;

    // Add http:// if no protocol is specified
    let processedUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      processedUrl = 'http://' + url;
    }

    if (!isValidUrl(processedUrl)) {
      setResult({ 
        is_phishing: false, 
        message: 'Please enter a valid URL',
        error: true 
      });
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const startTime = Date.now();
      const apiResult = await detectPhishing(processedUrl);
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      setResult(apiResult);
      
      // Update local storage with the new result including response time
      const detectionWithTimestamp = {
        ...apiResult,
        timestamp: new Date().toISOString(),
        responseTime: responseTime
      };
      const existingDetections = JSON.parse(localStorage.getItem('detections') || '[]');
      const updatedDetections = [detectionWithTimestamp, ...existingDetections];
      localStorage.setItem('detections', JSON.stringify(updatedDetections));
      
      // Trigger custom event to update RecentDetections component
      window.dispatchEvent(new Event('detectionsUpdated'));
      
    } catch (error) {
      console.error('API call failed:', error);
      setResult({ is_phishing: false, message: 'Failed to connect to API.' });
    } finally {
      setLoading(false);
    }
  };

  const getResultStyle = () => {
    if (!result) return '';
    if (result.error) return styles.errorResult;
    return result.is_phishing ? styles.phishingResult : styles.safeResult;
  };

  return (
    <div className={styles.scannerCard}>
      <h3>🔍 URL Scanner</h3>
      <form onSubmit={handleScan} className={styles.form}>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Enter a URL to scan"
          className={styles.inputField}
          disabled={loading}
        />
        <button type="submit" className={styles.scanButton} disabled={loading}>
          {loading ? 'Scanning...' : 'Scan Now'}
        </button>
      </form>

      {result && (
        <div className={`${styles.resultBox} ${getResultStyle()}`}>
          {result.error ? (
            <p>⚠️ {result.message}</p>
          ) : result.is_phishing ? (
            <p>🔴 This URL is a phishing attempt.</p>
          ) : (
            <p>🟢 This URL is safe.</p>
          )}
        </div>
      )}
    </div>
  );
}