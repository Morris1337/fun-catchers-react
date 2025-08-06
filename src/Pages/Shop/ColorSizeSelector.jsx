import React, { useState, useEffect } from 'react';

export default function ColorSizeSelector({ stock }) {
  const [selectedColor, setSelectedColor] = useState('');
  const [availableColors, setAvailableColors] = useState([]);
  const [filteredStock, setFilteredStock] = useState([]);

  useEffect(() => {
    const colors = [...new Set(stock.map(item => item.color))];
    setAvailableColors(colors);
    if (colors.length > 0) {
      setSelectedColor(colors[0]);
    }
  }, [stock]);

  useEffect(() => {
    if (selectedColor) {
      const filtered = stock.filter(item => item.color === selectedColor);
      setFilteredStock(filtered);
    }
  }, [selectedColor, stock]);

  const handleColorChange = (e) => {
    setSelectedColor(e.target.value);
  };

  return (
    <div className="color-size-selector">
      <div className="color-select mb-3">
        <label htmlFor="color-select" className="font-bold mr-2">Цвет:</label>
        <select
          id="color-select"
          value={selectedColor}
          onChange={handleColorChange}
          className="p-2 border rounded"
        >
          {availableColors.map(color => (
            <option key={color} value={color}>{color}</option>
          ))}
        </select>
      </div>

      <div className="size-options flex flex-wrap gap-2">
        {filteredStock.map(({ size, quantity }, index) => {
          const isOutOfStock = quantity <= 0;
          return (
            <button
              key={index}
              disabled={isOutOfStock}
              className={`size-box border px-4 py-2 rounded font-bold transition-all duration-200 ${
                isOutOfStock
                  ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                  : 'hover:bg-black hover:text-white'
              }`}
              onClick={() => !isOutOfStock && console.log(`Выбрали размер: ${size}`)}
            >
              {size}
            </button>
          );
        })}
      </div>
    </div>
  );
}
