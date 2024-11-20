import './App.css';
import {HashRouter, Route, Routes, Navigate } from 'react-router-dom';
import Header from './Components/Header/Header';
import Main from './Components/Main/Main';
import Footer from './Components/Footer/Footer';
import Map from './Components/Main/Main-Components/Map/Map';
import Fighter from './Pages/fighters/Fighter'

function App() {
  return (
    <>
    <HashRouter>
      <Header></Header>
      <Routes>
        <Route path='/' element={<Navigate to="./main"/>} />
        <Route path='/map' element={<Map/>} />
        <Route path='/fighter' element={<Fighter/>}></Route>
      </Routes>
      <Main></Main>
      <Footer></Footer>
    </HashRouter>
    </>
  );
}

export default App;
