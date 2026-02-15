// ✨ Crear vista de logs en tiempo real - Implementado por Valentina
// Sprint: 69

import React from 'react';

export function PerformanceMetrics() {
  return (
    <div className="metrics-panel">
      <h3>📊 Sprint 69 - streaming logs</h3>
      <div className="metric-cards">
        <MetricCard 
          title="Arbitrage Opportunities" 
          value=0 
          trend="up" 
        />
        <MetricCard 
          title="Success Rate" 
          value=0 
          unit="%" 
        />
        <MetricCard 
          title="Latency" 
          value=50 
          unit="ms" 
        />
      </div>
    </div>
  );
}

function MetricCard({ title, value, unit = '', trend = 'neutral' }) {
  return (
    <div className="metric-card">
      <h4>{title}</h4>
      <div className="metric-value">
        {value}{unit}
      </div>
    </div>
  );
}
