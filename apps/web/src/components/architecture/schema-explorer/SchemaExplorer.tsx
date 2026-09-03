'use client';

import React, { useState } from 'react';
import { DatabaseTable } from '@/features/architecture/types';
import {
  Database,
  Table,
  Search,
  Key,
  Link as LinkIcon,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  Layers,
  Copy,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';

interface SchemaExplorerProps {
  tables: DatabaseTable[];
  selectedTable?: string | null;
  onSelectTable?: (name: string) => void;
}

export const SchemaExplorer: React.FC<SchemaExplorerProps> = ({
  tables,
  selectedTable: controlledTable,
  onSelectTable,
}) => {
  const [internalTable, setInternalTable] = useState<string>(tables[0]?.table_name || 'users');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedSql, setCopiedSql] = useState(false);

  const activeTableName = controlledTable || internalTable;
  const activeTable = tables.find((t) => t.table_name === activeTableName) || tables[0];

  const filteredTables = tables.filter(
    (t) =>
      t.table_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.columns.some((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSelect = (tableName: string) => {
    setInternalTable(tableName);
    if (onSelectTable) onSelectTable(tableName);
  };

  const handleCopySql = () => {
    if (!activeTable) return;
    let sql = `CREATE TABLE ${activeTable.table_name} (\n`;
    sql += activeTable.columns
      .map(
        (c) =>
          `  ${c.name} ${c.type}${c.nullable ? '' : ' NOT NULL'}${
            c.constraints.length > 0 ? ' ' + c.constraints.join(' ') : ''
          }`
      )
      .join(',\n');
    sql += '\n);';

    navigator.clipboard.writeText(sql);
    setCopiedSql(true);
    toast.success(`Copied SQL schema for "${activeTable.table_name}"!`);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Search & Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Interactive Database Schema Explorer</h3>
            <p className="text-xs text-slate-500">
              Browse relational PostgreSQL tables, constraints, data types, and foreign key graphs.
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search tables or columns..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-4 py-2 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Main 2-Column Explorer: Left Sidebar + Right Table Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[560px]">
        {/* Left Column: Tables List (4 Cols) */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2 flex flex-col">
          <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-100 text-xs font-bold text-slate-500">
            <span>Database Tables ({filteredTables.length})</span>
            <span>Columns</span>
          </div>

          <div className="space-y-1.5 flex-1 overflow-y-auto pr-1">
            {filteredTables.map((t) => {
              const isSelected = t.table_name === activeTableName;
              return (
                <button
                  key={t.table_name}
                  onClick={() => handleSelect(t.table_name)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-all ${
                    isSelected
                      ? 'bg-emerald-50 text-emerald-950 font-bold border border-emerald-200 shadow-2xs'
                      : 'hover:bg-slate-50 text-slate-700 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Table
                      className={`w-4 h-4 ${isSelected ? 'text-emerald-600' : 'text-slate-400'}`}
                    />
                    <span className="text-xs">{t.table_name}</span>
                  </div>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                    {t.columns.length}
                  </span>
                </button>
              );
            })}

            {filteredTables.length === 0 && (
              <div className="py-8 text-center text-xs text-slate-400">
                No matching tables found
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Active Table Schema Table (8 Cols) */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-5">
          {activeTable ? (
            <div className="space-y-4">
              {/* Table Title Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h4 className="text-lg font-black text-slate-900">{activeTable.table_name}</h4>
                    {activeTable.row_count !== undefined && (
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        ~{activeTable.row_count.toLocaleString()} rows
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{activeTable.description}</p>
                </div>

                <button
                  onClick={handleCopySql}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors shrink-0"
                >
                  {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSql ? 'Copied SQL' : 'Copy DDL'}</span>
                </button>
              </div>

              {/* Columns Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Column Name</th>
                      <th className="px-4 py-3">Data Type</th>
                      <th className="px-4 py-3">Constraints</th>
                      <th className="px-4 py-3">Nullable</th>
                      <th className="px-4 py-3">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {activeTable.columns.map((col) => {
                      const isPk = col.constraints.some((c) => c.includes('PRIMARY KEY'));
                      const isFk = col.constraints.some((c) => c.includes('FOREIGN KEY'));
                      const isUk = col.constraints.some((c) => c.includes('UNIQUE'));

                      return (
                        <tr key={col.name} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-4 py-2.5 font-bold text-slate-900 flex items-center gap-1.5">
                            {isPk && <span title="Primary Key"><Key className="w-3.5 h-3.5 text-amber-500 shrink-0" /></span>}
                            {isFk && <span title="Foreign Key"><LinkIcon className="w-3.5 h-3.5 text-blue-500 shrink-0" /></span>}
                            <span>{col.name}</span>
                          </td>
                          <td className="px-4 py-2.5">
                            <span className="font-mono text-[11px] text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                              {col.type}
                            </span>
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="flex flex-wrap gap-1">
                              {col.constraints.map((c, i) => (
                                <span
                                  key={i}
                                  className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                                    c.includes('PRIMARY')
                                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                      : c.includes('FOREIGN')
                                      ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                      : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {c}
                                </span>
                              ))}
                              {col.constraints.length === 0 && <span className="text-slate-400">—</span>}
                            </div>
                          </td>
                          <td className="px-4 py-2.5 text-slate-500 font-semibold">
                            {col.nullable ? 'YES' : 'NO'}
                          </td>
                          <td className="px-4 py-2.5 text-slate-500 text-[11px]">
                            {col.description || '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Relationships Footer */}
              {activeTable.relationships && activeTable.relationships.length > 0 && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                  <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    Foreign Key Relational Links
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {activeTable.relationships.map((rel, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 bg-white border border-slate-200 px-2.5 py-1 rounded-lg text-slate-700 font-mono text-[11px]"
                      >
                        <LinkIcon className="w-3 h-3 text-indigo-500" />
                        {rel}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-16 text-center text-slate-400 text-xs">Select a table to view schema</div>
          )}
        </div>
      </div>
    </div>
  );
};
