import { Routes, Route} from "react-router-dom"
import Register from "./Pages/Register"
import Login from "./Pages/Login"
import Home from "./Pages/Home"
import Expenses from "./Pages/Expenses"
import ExpenseId from './Pages/ExpenseId'
import Party from './Pages/Parties/Party'
const App = () => {
  return (
    
    <Routes>
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/home" element={<Home />} />
      <Route path="/expenses" element={<Expenses />} />
      <Route path="/expenses/:id" element={<ExpenseId/>}/>
      <Route path="/party" element={<Party />} />
    </Routes>
    
  )
}

export default App
