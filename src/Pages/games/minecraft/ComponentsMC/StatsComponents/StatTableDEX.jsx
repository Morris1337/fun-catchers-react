export default function StatTableDEX({ rows }) {
  return (
    <div>
      <h4>Таблица эффектов для AGI</h4>
      <table>
        <thead>
          <tr>
            <th>Уровень</th>
            <th>Урон дальнего оружия</th>
            <th>Точность</th>
            {/* <th>Шанс уклонения</th> */}
            {/* <th>Штраф голода</th> */}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.level}>
              <td>{row.level}</td>
              <td>{row.ranged_damage_bonus} %</td>
              <td>{row.accuracy_bonus}</td>
              {/* <td>{row.magic_resistance}</td> */}
              {/* <td>{row.magic_attack_bonus} %</td> */}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
