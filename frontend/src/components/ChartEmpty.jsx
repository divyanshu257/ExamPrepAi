import React from 'react';
import Icon from './Icon';
import './ChartEmpty.css';

/** Shown in place of a chart that has no data yet. */
export default function ChartEmpty({ icon, text }) {
  return (
    <div className="chart-empty">
      <span className="chart-empty-icon"><Icon name={icon} /></span>
      <p>{text}</p>
    </div>
  );
}
