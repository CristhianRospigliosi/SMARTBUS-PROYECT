import React from 'react';

export default function Laboratorio({ mode = 'benchmark' }) {
  const base = (process.env.REACT_APP_LAB_URL || 'http://localhost:8090').replace(/\/$/, '');
  const url = `${base}/${mode}`;
  return <section style={{width: '100%', maxWidth: 1320, margin: '80px auto 24px', padding: '0 12px', color: '#172b40'}}>
    <p style={{margin: '0 0 8px'}}><a href={url} target="_blank" rel="noreferrer" style={{color:'#126b84'}}>Abrir laboratorio en una pestaña independiente</a></p>
    <iframe title="Laboratorio de Base de Datos II" src={url} style={{width:'100%', height:'82vh', minHeight:600, border:'1px solid #d8e1e8', borderRadius:12, background:'#f2f5f9'}} />
  </section>;
}
