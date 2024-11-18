import './App.css';
import {HashRouter, Route, Routes, Navigate } from 'react-router-dom';
import Header from './Components/Header/Header';
import Main from './Components/Main/Main';
import Footer from './Components/Footer/Footer';
import Map from './Components/Main/Main-Components/Map/Map';

function App() {
  return (
    <>
    <HashRouter>
      <Header></Header>
      <Routes>
        <Route path='/' element={<Navigate to="./main"/>} />
        <Route path='/map' element={<Map/>} />
      </Routes>
      <Main></Main>
      <Footer></Footer>
    </HashRouter>
    </>
  );
}

export default App;
