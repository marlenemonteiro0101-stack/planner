
import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

interface ChecklistItem {
  text: string;
  completed: boolean;
}

interface EditableChecklistProps {
  items: ChecklistItem[];
  onItemsChange: (newItems: ChecklistItem[]) => void;
  placeholder?: string;
}

const EditableChecklist: React.FC<EditableChecklistProps> = ({ items, onItemsChange, placeholder = "Novo item..." }) => {
  const [newItemText, setNewItemText] = useState('');

  const handleAddItem = () => {
    if (newItemText.trim()) {
      onItemsChange([...items, { text: newItemText.trim(), completed: false }]);
      setNewItemText('');
    }
  };

  const handleUpdateItemText = (index: number, value: string) => {
    const updatedItems = [...items];
    updatedItems[index].text = value;
    onItemsChange(updatedItems);
  };

  const handleDeleteItem = (index: number) => {
    onItemsChange(items.filter((_, i) => i !== index));
  };

  const handleToggleCompleted = (index: number) => {
    const updatedItems = [...items];
    updatedItems[index].completed = !updatedItems[index].completed;
    onItemsChange(updatedItems);
  };

  return (
    <div>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-center group">
            <input
              type="checkbox"
              checked={item.completed}
              onChange={() => handleToggleCompleted(index)}
              className="mr-3 h-5 w-5 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <input
              type="text"
              value={item.text}
              onChange={(e) => handleUpdateItemText(index, e.target.value)}
              className={`w-full bg-transparent focus:outline-none border-b border-transparent focus:border-accent transition ${
                item.completed ? 'line-through text-text-main/50' : ''
              }`}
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
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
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

export default EditableChecklist;
