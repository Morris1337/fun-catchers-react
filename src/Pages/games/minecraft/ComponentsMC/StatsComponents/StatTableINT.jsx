export default function StatTableINT({ rows }) {
  return (
    <div>
      <h4>Таблица эффектов для AGI</h4>
      <table>
        <thead>
          <tr>
            <th>Уровень</th>
            <th>Мана</th>
            <th>Мана реген</th>
            {/* <th>Шанс уклонения</th> */}
            {/* <th>Штраф голода</th> */}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.level}>
              <td>{row.level}</td>
              <td>{row.mana_bonus} SP</td>
              <td>{row.mana_regen} SP</td>
              {/* <td>{row.magic_resistance}</td> */}
              {/* <td>{row.magic_attack_bonus} %</td> */}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
