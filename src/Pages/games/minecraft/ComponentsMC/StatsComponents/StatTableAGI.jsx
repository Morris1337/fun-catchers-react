export default function StatTableAGI({ rows }) {
  return (
    <div>
      <h4>Таблица эффектов для AGI</h4>
      <table>
        <thead>
          <tr>
            <th>Уровень</th>
            {/* <th>Бонус скорости атаки</th> */}
            <th>Бонус скорости</th>
            <th>Шанс уклонения</th>
            {/* <th>Штраф голода</th> */}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.level}>
              <td>{row.level}</td>
              {/* <td>{row.attack_speed_bonus}</td> */}
              <td>{row.speed_bonus} %</td>
              <td>{row.dodge_chance} %</td>
              {/* <td>{row.hunger_penalty}</td> */}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
