export default function StatTableLUK({ rows }) {
  return (
    <div>
      <h4>Таблица эффектов для LUK</h4>
      <table>
        <thead>
          <tr>
            <th>Уровень</th>
            <th>Шанс уворота</th>
            <th>+Шанс дропа с блока</th>
            <th>+Шанс дропа с моба</th>
            {/* <th>Штраф голода</th> */}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.level}>
              <td>{row.level}</td>
              <td>{row.dodge_chance} %</td>
              <td>{row.block_drop_bonus} %</td>
              <td>{row.mob_drop_bonus} %</td>
              {/* <td>{row.magic_attack_bonus} %</td> */}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
