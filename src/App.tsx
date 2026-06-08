import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { Layout } from './components/Layout'
import { SellerDashboard } from './pages/SellerDashboard'
import { CreateShipment } from './pages/CreateShipment'
import { SellerShipmentDetail } from './pages/SellerShipmentDetail'
import { AdminDashboard } from './pages/AdminDashboard'
import { AdminShipmentDetail } from './pages/AdminShipmentDetail'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/seller" replace />} />
          <Route path="/seller" element={<Layout><SellerDashboard /></Layout>} />
          <Route path="/seller/create" element={<Layout><CreateShipment /></Layout>} />
          <Route path="/seller/shipment/:id" element={<Layout><SellerShipmentDetail /></Layout>} />
          <Route path="/admin" element={<Layout><AdminDashboard /></Layout>} />
          <Route path="/admin/shipment/:id" element={<Layout><AdminShipmentDetail /></Layout>} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
