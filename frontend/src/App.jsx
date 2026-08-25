import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:8080/api/telemetry';

export default function App() {
  const [telemetry, setTelemetry] = useState([]);
  const [selectedGateway, setSelectedGateway] = useState('ALL');
  const [isPaused, setIsPaused] = useState(false);

  const fetchData = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      if (Array.isArray(data)) {
        setTelemetry(data);
      }
    } catch (err) {
      console.error("Error fetching telemetry:", err);
    }
  };

  useEffect(() => {
    fetchData();
    if (isPaused) return;

    const interval = setInterval(() => {
      fetchData();
    }, 2000);

    return () => clearInterval(interval);
  }, [isPaused]);

  const filteredTelemetry = selectedGateway === 'ALL'
    ? telemetry
    : telemetry.filter(item => item.gateway_id === selectedGateway);

  const gateways = ['gateway-01', 'gateway-02', 'gateway-03'];
  const latestByGateway = gateways.map(gwId => {
    const list = telemetry.filter(t => t.gateway_id === gwId);
    return list.length > 0 ? list[list.length - 1] : null;
  }).filter(Boolean);

  const tableData = [...filteredTelemetry].reverse().slice(0, 10);

  return (
    <div style={{ padding: '24px', fontFamily: 'Arial, sans-serif', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
      <header style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>🌐 IoT Gateway Telemetry Dashboard</h2>
        <div>
          <button 
            onClick={() => setIsPaused(!isPaused)} 
            style={{
              padding: '8px 16px',
              backgroundColor: isPaused ? '#28a745' : '#dc3545',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            {isPaused ? '▶ Resume Live Feed' : '⏸ Pause Live Feed'}
          </button>
        </div>
      </header>

      {/* Gateway Cards */}
      <h3 style={{ marginBottom: '12px' }}>Latest Gateway Metrics</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        {latestByGateway.map(gw => (
          <div key={gw.gateway_id} style={{ background: '#fff', padding: '16px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ margin: 0 }}>{gw.gateway_id}</h4>
              <span style={{
                padding: '4px 8px',
                borderRadius: '12px',
                fontSize: '12px',
                color: '#fff',
                backgroundColor: gw.status === 'ONLINE' ? '#28a745' : '#dc3545'
              }}>
                {gw.status}
              </span>
            </div>
            <hr style={{ margin: '12px 0', borderColor: '#eee' }} />
            <p style={{ margin: '4px 0' }}>🌡️ <strong>Temp:</strong> {gw.temperature} °C</p>
            <p style={{ margin: '4px 0' }}>💧 <strong>Humidity:</strong> {gw.humidity} %</p>
            <p style={{ margin: '4px 0', fontSize: '11px', color: '#888' }}>
              🕒 {new Date(gw.timestamp).toLocaleTimeString()}
            </p>
          </div>
        ))}
      </div>

      {/* Filter and Table */}
      <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>Historical Telemetry Log (Last 10 Readings)</h3>
          <div>
            <label style={{ marginRight: '8px', fontWeight: 'bold' }}>Filter Gateway: </label>
            <select 
              value={selectedGateway} 
              onChange={(e) => setSelectedGateway(e.target.value)}
              style={{ padding: '6px 12px', borderRadius: '4px', border: '1px solid #ccc' }}
            >
              <option value="ALL">All Gateways</option>
              <option value="gateway-01">gateway-01</option>
              <option value="gateway-02">gateway-02</option>
              <option value="gateway-03">gateway-03</option>
            </select>
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#e9ecef', borderBottom: '2px solid #dee2e6' }}>
              <th style={{ padding: '10px' }}>Timestamp</th>
              <th style={{ padding: '10px' }}>Gateway ID</th>
              <th style={{ padding: '10px' }}>Temperature (°C)</th>
              <th style={{ padding: '10px' }}>Humidity (%)</th>
              <th style={{ padding: '10px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {tableData.length === 0 ? (
              <tr><td colSpan="5" style={{ padding: '12px', textAlign: 'center' }}>No telemetry data available...</td></tr>
            ) : (
              tableData.map((row, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #dee2e6' }}>
                  <td style={{ padding: '10px' }}>{new Date(row.timestamp).toLocaleString()}</td>
                  <td style={{ padding: '10px', fontWeight: 'bold' }}>{row.gateway_id}</td>
                  <td style={{ padding: '10px' }}>{row.temperature} °C</td>
                  <td style={{ padding: '10px' }}>{row.humidity} %</td>
                  <td style={{ padding: '10px', color: row.status === 'ONLINE' ? 'green' : 'red', fontWeight: 'bold' }}>
                    {row.status}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}