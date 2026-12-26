import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import CarDetail from './pages/CarDetail'
import Studio from './pages/Studio'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="car/:slug" element={<CarDetail />} />
        <Route path="studio" element={<Studio />} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  )
}
