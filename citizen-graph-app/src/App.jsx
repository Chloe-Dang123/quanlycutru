import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './components/MainLayout';

// Import các trang (Sau này các bạn code xong trang nào thì import trang đó)
import Dashboard from './pages/Dashboard';
import DatabaseConnection from './pages/DatabaseConnection';
import ResidencyPage from './pages/Residency';
// import CitizenPage from './pages/Citizen'; 
// ...

// Trang tạm thời (Placeholder) để demo khi chưa code xong
const Placeholder = ({ title }) => <h2>🚧 Chức năng {title} đang xây dựng...</h2>;

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* MainLayout bao bọc tất cả các Route con */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          
          <Route path="database" element={<DatabaseConnection />} />
          <Route path="citizens" element={<Placeholder title="Hồ sơ công dân" />} />
          <Route path="residency" element={<ResidencyPage />} />
          <Route path="family" element={<Placeholder title="Gia đình & Phả hệ" />} />
          <Route path="assets" element={<Placeholder title="Tài sản" />} />
          <Route path="security" element={<Placeholder title="An ninh" />} />
          <Route path="health" element={<Placeholder title="Y tế" />} />
          <Route path="trace" element={<Placeholder title="Truy vết Graph" />} />
          
          {/* Trang 404 */}
          <Route path="*" element={<h2>404 - Không tìm thấy trang</h2>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;