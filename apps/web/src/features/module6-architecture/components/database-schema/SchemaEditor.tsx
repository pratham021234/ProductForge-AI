import React, { useState } from 'react';
import { Save, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { ArchitectureSchema, SchemaJson, TableDef, ColumnDef } from '../../types';
import { useUpdateArchitectureSchema } from '../../api';

interface Props {
  projectId: string;
  architectureId: string;
  dbSchema: ArchitectureSchema;
  onSaved: () => void;
}

export function SchemaEditor({ projectId, architectureId, dbSchema, onSaved }: Props) {
  const { trigger: updateSchema, isMutating } = useUpdateArchitectureSchema(projectId, architectureId);
  
  const [localSchema, setLocalSchema] = useState<SchemaJson>(JSON.parse(JSON.stringify(dbSchema.schema_json)));
  const [selectedTableIdx, setSelectedTableIdx] = useState(0);
  const [error, setError] = useState('');

  const currentTable = localSchema.tables[selectedTableIdx];

  const handleSave = async () => {
    setError('');
    try {
      await updateSchema({ schema_json: localSchema });
      onSaved(); // trigger re-fetch of SQL DDL
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to save schema.');
    }
  };

  const addColumn = () => {
    const newSchema = { ...localSchema };
    newSchema.tables[selectedTableIdx].columns.push({
      name: 'new_column',
      data_type: 'VARCHAR(255)',
      nullable: true,
      primary_key: false,
      unique: false,
      default: null,
      description: ''
    });
    setLocalSchema(newSchema);
  };

  const updateColumn = (colIdx: number, field: keyof ColumnDef, value: any) => {
    const newSchema = { ...localSchema };
    newSchema.tables[selectedTableIdx].columns[colIdx] = {
      ...newSchema.tables[selectedTableIdx].columns[colIdx],
      [field]: value
    };
    setLocalSchema(newSchema);
  };

  const removeColumn = (colIdx: number) => {
    const newSchema = { ...localSchema };
    newSchema.tables[selectedTableIdx].columns.splice(colIdx, 1);
    setLocalSchema(newSchema);
  };

  return (
    <div className="flex h-[600px]">
      {/* Sidebar - Tables */}
      <div className="w-64 border-r border-gray-100 bg-gray-50 p-4 overflow-y-auto">
        <h3 className="text-xs font-bold text-gray-500 uppercase mb-3">Tables</h3>
        <div className="space-y-1">
          {localSchema.tables.map((table: TableDef, idx: number) => (
            <button
              key={table.name}
              onClick={() => setSelectedTableIdx(idx)}
              className={`w-full text-left px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                selectedTableIdx === idx ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-200'
              }`}
            >
              {table.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Editor */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Editor Toolbar */}
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{currentTable.name}</h2>
            <p className="text-xs text-gray-500">Edit columns, types, and constraints.</p>
          </div>
          <div className="flex items-center gap-3">
            {error && <span className="text-xs text-red-600 font-bold flex items-center gap-1"><AlertCircle className="w-3 h-3"/> {error}</span>}
            <button 
              onClick={handleSave} 
              disabled={isMutating}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              <Save className="w-4 h-4" />
              {isMutating ? 'Saving...' : 'Save & Sync SQL'}
            </button>
          </div>
        </div>

        {/* Columns Editor */}
        <div className="flex-1 overflow-auto p-6">
          <div className="mb-4 flex justify-between items-center">
            <h3 className="text-sm font-bold text-gray-900">Columns</h3>
            <button onClick={addColumn} className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800">
              <Plus className="w-3 h-3" /> Add Column
            </button>
          </div>

          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-center">PK</th>
                  <th className="px-4 py-3 text-center">Null</th>
                  <th className="px-4 py-3 text-center">Unique</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {currentTable.columns.map((col: ColumnDef, idx: number) => (
                  <tr key={idx} className="hover:bg-gray-50/50">
                    <td className="px-4 py-2">
                      <input 
                        className="w-full text-sm font-medium bg-transparent border-none focus:ring-0 p-0 text-gray-900" 
                        value={col.name} 
                        onChange={e => updateColumn(idx, 'name', e.target.value)}
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input 
                        className="w-full text-sm font-mono bg-transparent border-none focus:ring-0 p-0 text-indigo-600 uppercase" 
                        value={col.data_type} 
                        onChange={e => updateColumn(idx, 'data_type', e.target.value)}
                      />
                    </td>
                    <td className="px-4 py-2 text-center">
                      <input type="checkbox" checked={col.primary_key} onChange={e => updateColumn(idx, 'primary_key', e.target.checked)} className="rounded text-indigo-600" />
                    </td>
                    <td className="px-4 py-2 text-center">
                      <input type="checkbox" checked={col.nullable} onChange={e => updateColumn(idx, 'nullable', e.target.checked)} className="rounded text-indigo-600" />
                    </td>
                    <td className="px-4 py-2 text-center">
                      <input type="checkbox" checked={col.unique} onChange={e => updateColumn(idx, 'unique', e.target.checked)} className="rounded text-indigo-600" />
                    </td>
                    <td className="px-4 py-2 text-right">
                      <button onClick={() => removeColumn(idx)} className="p-1 text-gray-400 hover:text-red-600 rounded">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
