import React, { useState } from 'react';
import { Plus, X, ChevronDown, ChevronUp } from 'lucide-react';

interface StructuredEditorProps {
  data: any;
  onChange: (newData: any) => void;
  label?: string;
  isRoot?: boolean;
}

export default function StructuredEditor({ data, onChange, label, isRoot = true }: StructuredEditorProps) {
  const [collapsed, setCollapsed] = useState(false);

  const getType = (value: any) => {
    if (Array.isArray(value)) return 'array';
    if (value !== null && typeof value === 'object') return 'object';
    return typeof value;
  };

  const type = getType(data);

  if (data === null || data === undefined) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-gray-500 font-medium">{label || 'Value'}:</span>
        <span className="text-gray-400 italic">null</span>
      </div>
    );
  }

  // PRimitives
  if (type === 'string' || type === 'number' || type === 'boolean') {
    const isLongText = type === 'string' && data.length > 50;

    return (
      <div className={`mb-3 ${isRoot ? '' : 'ml-4'}`}>
        {label && (
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
            {label.replace(/_/g, ' ')}
          </label>
        )}
        {isLongText ? (
          <textarea
            value={data}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900"
            rows={4}
          />
        ) : type === 'boolean' ? (
          <input
            type="checkbox"
            checked={data}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
          />
        ) : (
          <input
            type={type === 'number' ? 'number' : 'text'}
            value={data}
            onChange={(e) => onChange(type === 'number' ? parseFloat(e.target.value) : e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900"
          />
        )}
      </div>
    );
  }

  // Object
  if (type === 'object') {
    const keys = Object.keys(data);
    return (
      <div className={`mb-4 ${isRoot ? '' : 'ml-4 pl-4 border-l-2 border-gray-200'}`}>
        {label && (
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-bold text-gray-800 uppercase tracking-wide">
              {label.replace(/_/g, ' ')}
            </label>
            <button type="button" onClick={() => setCollapsed(!collapsed)} className="text-gray-400 hover:text-gray-600">
              {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        )}
        {!collapsed && (
          <div className="space-y-2">
            {keys.map((key) => (
              <StructuredEditor
                key={key}
                label={key}
                data={data[key]}
                isRoot={false}
                onChange={(newValue) => {
                  onChange({ ...data, [key]: newValue });
                }}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Array
  if (type === 'array') {
    return (
      <div className={`mb-4 ${isRoot ? '' : 'ml-4 pl-4 border-l-2 border-indigo-100'}`}>
        {label && (
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-bold text-gray-800 uppercase tracking-wide">
              {label.replace(/_/g, ' ')}
            </label>
            <button type="button" onClick={() => setCollapsed(!collapsed)} className="text-gray-400 hover:text-gray-600">
              {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        )}
        {!collapsed && (
          <div className="space-y-3">
            {data.map((item: any, index: number) => (
              <div key={index} className="relative group bg-gray-50/50 p-3 rounded-md border border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    const newArr = [...data];
                    newArr.splice(index, 1);
                    onChange(newArr);
                  }}
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                  title="Remove Item"
                >
                  <X className="w-4 h-4" />
                </button>
                <StructuredEditor
                  data={item}
                  isRoot={false}
                  onChange={(newValue) => {
                    const newArr = [...data];
                    newArr[index] = newValue;
                    onChange(newArr);
                  }}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                const sampleItem = data.length > 0 ? Array.isArray(data[0]) ? [] : typeof data[0] === 'object' ? Object.keys(data[0]).reduce((acc: any, k) => ({ ...acc, [k]: '' }), {}) : '' : '';
                onChange([...data, sampleItem]);
              }}
              className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              <Plus className="w-4 h-4" /> Add Item
            </button>
          </div>
        )}
      </div>
    );
  }

  return null;
}
