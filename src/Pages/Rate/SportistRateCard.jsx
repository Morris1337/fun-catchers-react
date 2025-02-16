// import React, { useState } from 'react';
// import { FighterList } from '../fighters/FighterList/FighterList';
// import '../fighters/fighter.scss';

// export default function SportistsRateCard({ img, fighter, discipline, activityRate }) {
// //   const [openFighterInfo, setOpenFighterInfo] = useState(false);

//   const handleFighterInfo = (e) => {
//       e.stopPropagation();
//       setOpenFighterInfo(!openFighterInfo);
//   };

//   const closeFighterInfo = (e) => {
//       e.stopPropagation();
//       setOpenFighterInfo(false);
//   };

//   return (
//       <div
//           className={`fighter-card ${openFighterInfo ? 'active' : ''}`}
//           onClick={() => setOpenFighterInfo(true)}
//       >
//           <div className="fighter-img">
//               <img src={img} alt="Profile" />
//           </div>
//           <div className="fighter-about">
//               <h4>{fighter}</h4>
//               <div className={`fighter-about-more ${openFighterInfo ? 'visible' : ''}`}>
//                   <div className="close-btn" onClick={closeFighterInfo}>X</div>
//                   <div className="fighter-img">
//                       <img src={img} alt="Profile" />
//                   </div>
//                   <div>
//                       <p className="fighter-activity-rate">Рейтинг: {activityRate || "Нет данных"}</p>
//                       <p className="fighter-discipline">{discipline || "Нет данных"}</p>
//                   </div>
//               </div>
//           </div>
//       </div>
//   );
// }
