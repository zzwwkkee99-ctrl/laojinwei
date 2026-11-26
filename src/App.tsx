import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PortalHome } from '@/apps/portal/PortalHome';
import { WeChatShell } from '@/apps/wechat/WeChatShell';
import { AdminShell } from '@/apps/admin/AdminShell';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PortalHome />} />
        <Route path="/wechat/*" element={<WeChatShell />} />
        <Route path="/admin/*" element={<AdminShell />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
