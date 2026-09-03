import React from 'react';
import { SchemaJson, TableDef, ColumnDef, RelationshipDef } from '../../types';
import { Table, Key, Link as LinkIcon, Hash } from 'lucide-react';

export function SchemaOverview({ schemaJson }: { schemaJson: SchemaJson }) {
  const { tables, relationships } = schemaJson;

  return (
    <div className="p-6">
      <div className="mb-8">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Tables ({tables.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((table: TableDef) => (
            <div key={table.name} className="border border-gray-200 rounded-xl p-4 hover:border-indigo-300 transition-colors bg-gray-50/50">
              <div className="flex items-center gap-2 mb-2">
                <Table className="w-4 h-4 text-indigo-500" />
                <h4 className="font-bold text-gray-900">{table.name}</h4>
              </div>
              <p className="text-xs text-gray-500 mb-4 line-clamp-2">{table.description}</p>
              
              <div className="space-y-1.5">
                {table.columns.slice(0, 4).map((col: ColumnDef) => (
                  <div key={col.name} className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-1.5 font-medium text-gray-700">
                      {col.primary_key ? <Key className="w-3 h-3 text-amber-500" /> : <Hash className="w-3 h-3 text-gray-400" />}
                      {col.name}
                    </div>
                    <span className="text-gray-400 font-mono text-[10px] uppercase">{col.data_type}</span>
                  </div>
                ))}
                {table.columns.length > 4 && (
                  <div className="text-xs text-gray-400 font-medium italic mt-2">
                    + {table.columns.length - 4} more columns
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Relationships ({relationships.length})</h3>
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
          {relationships.length === 0 ? (
            <p className="text-sm text-gray-500 italic">No relationships defined.</p>
          ) : (
            <div className="space-y-3">
              {relationships.map((rel: RelationshipDef, idx: number) => (
                <div key={idx} className="flex items-center gap-3 text-sm">
                  <span className="font-bold text-indigo-600">{rel.from_table}</span>
                  <span className="text-gray-400 font-medium text-xs bg-gray-200 px-2 rounded-full">{rel.cardinality}</span>
                  <LinkIcon className="w-3 h-3 text-gray-400" />
                  <span className="font-bold text-emerald-600">{rel.to_table}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
