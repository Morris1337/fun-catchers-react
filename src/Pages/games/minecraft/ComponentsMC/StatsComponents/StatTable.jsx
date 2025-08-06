import StatTableSTR from './StatTableSTR';
import StatTableAGI from './StatTableAGI';
import StatTableVIT from './StatTableVIT';
import StatTableINT from './StatTableINT';
import StatTableDEX from './StatTableDEX';
import StatTableLUK from './StatTableLUK';
// ...и остальные

export default function StatTable({ statName, rows }) {
  if (!rows || rows.length === 0) return <div>Нет данных для этой характеристики.</div>;

  switch(statName) {
    case 'str':
      return <StatTableSTR rows={rows} />;
    case 'agi':
      return <StatTableAGI rows={rows} />;
    case 'vit':
      return <StatTableVIT rows={rows} />;
    case 'int':
      return <StatTableINT rows={rows} />;
    case 'dex':
      return <StatTableDEX rows={rows} />;
    case 'luk':
      return <StatTableLUK rows={rows} />;
    // ... остальные case
    default:
      return <div>Неизвестная характеристика</div>;
  }
}
