
import React, { useState, useEffect } from 'react';
import { useCurrencyConverter } from '../../hooks/useCurrencyConverter';

interface MoneyInputProps {
  value: number; // Valor em BRL (base)
  onChange: (value: number) => void; // Retorna valor em BRL
  placeholder?: string;
  className?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

const MoneyInput: React.FC<MoneyInputProps> = ({ value, onChange, placeholder, className, onKeyDown }) => {
  const { convertFromBRL, convertToBRL } = useCurrencyConverter();
  const [displayValue, setDisplayValue] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      const converted = convertFromBRL(value);
      // Se for 0 e não estiver editando, mostra vazio para inputs novos, ou formatado se for um valor existente
      setDisplayValue(value !== 0 ? converted.toFixed(2) : '');
    }
  }, [value, isEditing, convertFromBRL]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     const val = e.target.value;
     setDisplayValue(val);
     
     const num = parseFloat(val);
     onChange(convertToBRL(isNaN(num) ? 0 : num));
  };

  return (
    <input
      type="number"
      value={displayValue}
      onChange={handleChange}
      onFocus={() => setIsEditing(true)}
      onBlur={() => setIsEditing(false)}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      className={`${className} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
      step="0.01"
    />
  );
};

export default MoneyInput;
