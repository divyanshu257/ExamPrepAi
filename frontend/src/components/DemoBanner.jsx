import React, { useState, useEffect } from 'react';
import { getStatus } from '../services/api';
import './DemoBanner.css';

export default function DemoBanner() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    let isMounted = true;

    getStatus()
      .then((res) => {
        if (!isMounted) return;
        // Show banner if demoMode is explicitly true, or if db is not connected
        if (res.data?.demoMode === true || res.data?.dbConnected === false) {
          setShowBanner(true);
        } else {
          setShowBanner(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setShowBanner(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (!showBanner) {
    return null;
  }

  return (
    <div className="demo-banner" role="alert">
      <span className="demo-banner-icon">⚠️</span>
      <span className="demo-banner-text">
        Demo Mode — MongoDB is unavailable. Data will not be persisted.
      </span>
    </div>
  );
}
