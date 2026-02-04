import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={
            <div className="flex items-center justify-center h-screen">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">
                  Nutrition Tracker
                </h1>
                <p className="text-gray-600">
                  Frontend setup complete. Ready for development.
                </p>
              </div>
            </div>
          } />
          {/* TODO: Add routes */}
          {/* <Route path="/login" element={<LoginPage />} /> */}
          {/* <Route path="/register" element={<RegisterPage />} /> */}
          {/* <Route path="/dashboard" element={<DashboardPage />} /> */}
          {/* <Route path="/meals" element={<MealsPage />} /> */}
          {/* <Route path="/foods" element={<FoodsPage />} /> */}
          {/* <Route path="/inventory" element={<InventoryPage />} /> */}
          {/* <Route path="/goals" element={<GoalsPage />} /> */}
          {/* <Route path="/shared" element={<SharedMealsPage />} /> */}
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
