import React, { useState } from 'react';
import Coaches from './Coaches/Coaches.jsx';
// import Judges from './Judges/Judges.jsx';
// import Management from './Management/Management.jsx'; // Допустим, есть такой

export default function Komanda() {
  const [selected, setSelected] = useState('coaches');

  const renderComponent = () => {
    switch (selected) {
      case 'coaches':
        return <Coaches />;
    //   case 'judges':
    //     return <Judges />;
    //   case 'management':
    //     return <Management />;
      default:
        return <Coaches />;
    }
  };

  return (
    <div className="komanda-page">
      <nav className="komanda-nav">
        <button onClick={() => setSelected('coaches')}>Тренеры</button>
            <button onClick={() => setSelected('judges')}>Судьи</button>
            <button onClick={() => setSelected('management')}>Руководство</button>
      </nav>

      <div className="komanda-content">
        {renderComponent()}
      </div>
    </div>
  );
}
