import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './App.css'

function App() {
  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/" element={<div>Dashboard (Coming Soon)</div>} />
          <Route path="/transactions" element={<div>Transactions (Coming Soon)</div>} />
          <Route path="/categories" element={<div>Categories (Coming Soon)</div>} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
