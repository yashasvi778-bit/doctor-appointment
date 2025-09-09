import React from 'react';

export default function NotFound() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
      <div style={{ border: '1px solid #eee', borderRadius: '8px', padding: '2rem', background: '#fff' }}>
        <h2 style={{ color: '#e53e3e', marginBottom: '1rem' }}>404 Page Not Found</h2>
        <p>Did you forget to add the page to the router?</p>
      </div>
    </div>
  );
}