
import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

interface EditableListProps {
  items: string[];
  onItemsChange: (newItems: string[]) => void;
  placeholder?: string;
}

const EditableList: React.FC<EditableListProps> = ({ items, onItemsChange, placeholder = "Novo item..." }) => {
  const [newItem, setNewItem] = useState('');

  const handleAddItem = () => {
    if (newItem.trim()) {
      onItemsChange([...items, newItem.trim()]);
      setNewItem('');
    }
  };

  const handleUpdateItem = (index: number, value: string) => {
    const updatedItems = [...items];
    updatedItems[index] = value;
    onItemsChange(updatedItems);
  };

  const handleDeleteItem = (index: number) => {
    onItemsChange(items.filter((_, i) => i !== index));
  };

  return (
    <div>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-center group">
            <input
              type="text"
              value={item}
              onChange={(e) => handleUpdateItem(index, e.target.value)}
              className="w-full bg-transparent focus:outline-none border-b border-transparent focus:border-accent transition"
            />
            <button
              onClick={() => handleDeleteItem(index)}
              className="ml-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 size={16} />
            </button>
          </li>
        ))}
      </ul>
      <div className="flex items-center mt-4">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
          placeholder={placeholder}
          className="w-full bg-background rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
        <button
          onClick={handleAddItem}
          className="ml-2 p-2 bg-primary text-primary-text rounded-full hover:bg-primary/90 transition"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
};

export default EditableList;
