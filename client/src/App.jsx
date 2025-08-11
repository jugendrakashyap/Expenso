import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Home from './components/home/Home';
import Login from './components/login/Login';
import Signup from './components/signUp/Signup';
import Installments from './components/installments/Installments';

function App() {
  return (
    <Router>
      <Routes>
        <Route path='/' element={ <Home />} />
        <Route path='/login' element={ <Login />} />
        <Route path='/signup' element={ <Signup />} />
        <Route path='/installments' element={ <Installments /> } />
      </Routes>
    </Router>
  )
}

export default App
