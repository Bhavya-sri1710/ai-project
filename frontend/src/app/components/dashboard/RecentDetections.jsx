'use client';

import React, { useState, useEffect } from 'react';
import { detectPhishing } from '../../../services/api';
import styles from './RecentDetections.module.css';

export default function RecentDetections() {
  const [detections, setDetections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // URL Scanner states
  const [url, setUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);

  useEffect(() => {
    const loadDetections = () => {
      try {
        const storedDetections = JSON.parse(localStorage.getItem('detections') || '[]');
        setDetections(storedDetections);
      } catch (err) {
        setError('Failed to load data from local storage.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadDetections();

    // Listen for storage changes to update the list when new detections are added
    const handleStorageChange = () => {
      loadDetections();
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Custom event for same-page updates
    window.addEventListener('detectionsUpdated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('detectionsUpdated', handleStorageChange);
    };
  }, []);

  const getThreatLevelClass = (isPhishing) => {
    return isPhishing ? styles.threatHigh : styles.threatSafe;
  };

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
      setScanResult({ 
        is_phishing: false, 
        message: 'Please enter a valid URL',
        error: true 
      });
      return;
    }

    setScanning(true);
    setScanResult(null);

    try {
      const startTime = Date.now();
      const apiResult = await detectPhishing(processedUrl);
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      setScanResult(apiResult);
      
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
      
      // Clear the URL input after successful scan
      setUrl('');
      
    } catch (error) {
      console.error('API call failed:', error);
      setScanResult({ is_phishing: false, message: 'Failed to connect to API.' });
    } finally {
      setScanning(false);
    }
  };

  const getScanResultStyle = () => {
    if (!scanResult) return '';
    if (scanResult.error) return styles.errorResult;
    return scanResult.is_phishing ? styles.phishingResult : styles.safeResult;
  };

  const renderConfidenceBar = (score) => {
    const percentage = (score * 100).toFixed(1);
    const color = score > 0.7 ? '#ef4444' : score > 0.4 ? '#f59e0b' : '#10b981';
    
    return (
      <div>
        <div className={styles.confidenceBar}>
          <div 
            className={styles.confidenceFill} 
            style={{ 
              width: `${percentage}%`, 
              background: `linear-gradient(135deg, ${color}aa 0%, ${color} 100%)` 
            }}
          />
        </div>
        <span className={styles.confidenceText}>{percentage}%</span>
      </div>
    );
  };

  return (
    <div className={`${styles.recentDetectionsCard} animate-fade-in`}>
      {/* URL Scanner Section */}
      <div className={styles.scannerSection}>
        <h3 className={styles.scannerTitle}>🔍 URL Scanner</h3>
        <form onSubmit={handleScan} className={styles.scannerForm}>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter a URL to scan"
            className={styles.scannerInput}
            disabled={scanning}
          />
          <button type="submit" className={styles.scannerButton} disabled={scanning || !url.trim()}>
            {scanning ? 'Scanning...' : 'Scan Now'}
          </button>
        </form>

        {scanResult && (
          <div className={`${styles.scanResultBox} ${getScanResultStyle()}`}>
            {scanResult.error ? (
              <p>⚠️ {scanResult.message}</p>
            ) : scanResult.is_phishing ? (
              <p>🔴 This URL is a phishing attempt.</p>
            ) : (
              <p>🟢 This URL is safe.</p>
            )}
          </div>
        )}
      </div>

      <div className={styles.header}>
        <h2 className={styles.title}>Recent Detections</h2>
        {detections.length > 0 && (
          <p className={styles.summary}>
            Showing latest 10 of {detections.length} total scans
          </p>
        )}
      </div>

      {loading && (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>URL</th>
                <th>Threat Level</th>
                <th>Confidence</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {[...Array(3)].map((_, index) => (
                <tr key={index} className={styles.loadingRow}>
                  <td>Loading...</td>
                  <td>Loading...</td>
                  <td>Loading...</td>
                  <td>Loading...</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {error && <p className={styles.error}>⚠️ {error}</p>}
      
      {!loading && !error && detections.length === 0 && (
        <p className={styles.noData}>No recent detections found. Start scanning URLs to see results here!</p>
      )}
      
      {!loading && !error && detections.length > 0 && (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>URL</th>
                <th>Threat Level</th>
                <th>Confidence</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {detections.slice(0, 10).map((detection, index) => (
                <tr key={index} style={{ animationDelay: `${index * 0.1}s` }}>
                  <td className={styles.urlCell} title={detection.url}>
                    {detection.url.length > 40 ? 
                      detection.url.substring(0, 40) + '...' : 
                      detection.url
                    }
                  </td>
                  <td>
                    <span className={`${styles.threatBadge} ${getThreatLevelClass(detection.is_phishing)}`}>
                      {detection.is_phishing ? "High" : "Safe"}
                    </span>
                  </td>
                  <td>{renderConfidenceBar(detection.threat_score)}</td>
                  <td className={styles.timestampCell}>
                    {detection.timestamp ? 
                      new Date(detection.timestamp).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      }) : 'Unknown'
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}