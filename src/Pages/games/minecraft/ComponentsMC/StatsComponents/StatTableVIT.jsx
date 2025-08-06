export default function StatTableVIT({ rows }) {
  return (
    <div>
      <h4>Таблица эффектов для VIT</h4>
      <table>
        <thead>
          <tr>
            <th>Уровень</th>
            <th>Бонус здоровья</th>
            <th>Бонус брони</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.level}>
              <td>{row.level}</td>
              <td>{row.health_bonus} HP</td>
              <td>{row.armor_bonus} DEF</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
