import './App.css';
import { HashRouter, Route, Routes, Navigate } from 'react-router-dom';
import Header from './Components/Header/Header';
import Main from './Components/Main/Main';
import Footer from './Components/Footer/Footer';
import Map from './Components/Main/Main-Components/Map/Map';
import Fighter from './Pages/fighters/Fighter';
import Rate from './Pages/Rate/Rate';
import Account from './Pages/account/Account';
import Login from './Pages/account/LogIn/Login';
import Register from './Pages/account/Register/Register';
import { AuthProvider } from './Context/AuthContext';
import Profile from './Pages/account/profile/Profile';
import Settings from './Pages/account/Settings/Settings';
import Publikacija from './Pages/account/Publikacija/Publikacija';
import UserPostProfile from './Pages/account/Publikacija/UserPost/UserPostProfile';
function App() {
  return (
    <>
      <HashRouter>
      <AuthProvider>
        <Header />
        <Routes>
          {/* Перенаправление на /main */}
          <Route path='/' element={<Navigate to="/main" />} />
          
          {/* Main как контейнер для страниц */}
          <Route path='/main' element={<Main />} />
          <Route path='/fighter' element={<Fighter />} />
          <Route path='/map' element={<Map />} />
          <Route path='/rate' element={<Rate />} />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register/>} />
          <Route path="/account" element={<Account />}>
            <Route path="profile/:id" element={<Profile />}>
              <Route path='userPostProfile' element={<UserPostProfile/>}/>
            </Route>
            <Route path='settings' element={<Settings/>}/>
            <Route path='publikacija' element={<Publikacija/>}/>
          </Route>
        </Routes>
        <Footer />
        </AuthProvider>
      </HashRouter>
    </>
  );
}

export default App;
