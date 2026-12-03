import { useEffect, useState } from 'react';
import { Spin } from 'antd';
import api from '../api/axios';
import GuestRegister from './GuestRegister';
import BoardRegister from './BoardRegister';

export default function Visitor() {
  const [mode, setMode] = useState(null);

  useEffect(() => {
    api.get('/settings/public/visitor-mode')
      .then(({ data }) => setMode(data.visitor_mode === 'board' ? 'board' : 'guest'))
      .catch(() => setMode('guest'));
  }, []);

  if (!mode) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  return mode === 'board' ? <BoardRegister /> : <GuestRegister />;
}