import { Routes, Route} from "react-router-dom"
import Register from "./Pages/Register"
import Login from "./Pages/Login"
import Home from "./Pages/Home"
import Expenses from "./Pages/Expenses"

const App = () => {
  return (
    
    <Routes>
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/home" element={<Home />} />
      <Route path="/expenses" element={<Expenses />} />
    </Routes>
    
  )
}

export default App
