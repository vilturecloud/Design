import { Routes, Route } from 'react-router-dom'

import MainLayout from '../components/layout/MainLayout/MainLayout'

import Home from '../pages/Home/Home'
import Collection from '../pages/Collection/Collection'
import MaterialDetail from '../pages/MaterialDetail/MaterialDetail'
import Inventory from '../pages/Inventory/Inventory'
import Locations from '../pages/Locations/Locations'
import Favorites from '../pages/Favorites/Favorites'
import Projects from '../pages/Projects/Projects'
import Suppliers from '../pages/Suppliers/Suppliers'
import Activity from '../pages/Activity/Activity'
import MaterialLab from '../pages/MaterialLab/MaterialLab'
import NotFound from '../pages/NotFound/NotFound'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />

        <Route path="collection" element={<Collection />} />

        <Route path="collection/:id" element={<MaterialDetail />} />

        <Route path="inventory" element={<Inventory />} />

        <Route path="locations" element={<Locations />} />

        <Route path="favorites" element={<Favorites />} />

        <Route path="projects" element={<Projects />} />

        <Route path="suppliers" element={<Suppliers />} />

        <Route path="activity" element={<Activity />} />

        <Route path="material-lab" element={<MaterialLab />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
