import { BrowserRouter, Routes, Route } from "react-router-dom"
import { useState, useEffect } from "react"
import { Layout } from "./components/Layout"
import { Applications } from "./pages/Applications"
import { Schedules } from "./pages/Schedules"
import { Costs } from "./pages/Costs"
import { Operations } from "./pages/Operations"
import { Settings } from "./pages/Settings"
import "./App.css"

function App() {
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = () => {
    setIsRefreshing(true)
    // Trigger refresh by setting a timestamp that components can watch
    setTimeout(() => setIsRefreshing(false), 1000)
  }

  return (
    <BrowserRouter>
      <Layout onRefresh={handleRefresh} isRefreshing={isRefreshing}>
        <Routes>
          <Route path="/" element={<Applications isRefreshing={isRefreshing} onRefresh={handleRefresh} />} />
          <Route path="/schedules" element={<Schedules />} />
          <Route path="/costs" element={<Costs />} />
          <Route path="/operations" element={<Operations />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}

export default App
