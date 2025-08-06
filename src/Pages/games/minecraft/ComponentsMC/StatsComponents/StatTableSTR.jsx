export default function StatTableSTR({ rows }) {
  return (
    <div>
      <h4>Таблица эффектов для STR</h4>
      <table>
        <thead>
          <tr>
            <th>Уровень</th>
            {/* <th>Тип эффекта</th> */}
            <th>Урон </th>
            <th>Сила отталкивания</th>
            {/* <th>Скорость копки</th> */}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.stat_level}>
              <td>{row.stat_level}</td>
              {/* <td>{row.effect_type}</td> */}
              <td>{row.value} DMG </td>
              <td>{row.knockback_bonus}</td>
              {/* <td>{row.block_break_speed_bonus}</td> */}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
