import React, { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Inbox, Search } from 'lucide-react';
import { cn } from '../../utils/cn';

export function DataTable({
  columns = [],
  data = [],
  searchable = true,
  searchPlaceholder = 'Filter records...',
  searchKeys = [],
  pageSize = 8,
  actions = null,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);

  // Filter
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const term = searchTerm.toLowerCase();
    return data.filter((item) => {
      if (searchKeys.length > 0) {
        return searchKeys.some((k) => String(item[k] || '').toLowerCase().includes(term));
      }
      return Object.values(item).some((val) => String(val || '').toLowerCase().includes(term));
    });
  }, [data, searchTerm, searchKeys]);

  // Sort
  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData;
    return [...filteredData].sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];
      if (valA === valB) return 0;
      if (valA == null) return 1;
      if (valB == null) return -1;
      const res = valA > valB ? 1 : -1;
      return sortDirection === 'asc' ? res : -res;
    });
  }, [filteredData, sortKey, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  return (
    <div className="w-full rounded-2xl border border-white/[0.07] bg-[#1B1B20] shadow-sm overflow-hidden text-[#F4F4F6]">
      {(searchable || actions) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border-b border-white/[0.06] bg-[#18181D]">
          {searchable ? (
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8E98]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={searchPlaceholder}
                className="w-full pl-9 pr-4 py-2 rounded-full text-xs bg-[#24242B] border border-white/[0.08] text-[#F4F4F6] placeholder-[#8E8E98] focus:outline-none focus:border-[#D2F822]/40 transition-colors"
              />
            </div>
          ) : <div />}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#18181D] text-[11px] font-semibold text-[#8E8E98] tracking-wider border-b border-white/[0.06]">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key || col.header}
                  onClick={() => col.sortable !== false && col.key && handleSort(col.key)}
                  className={cn(
                    'py-3 px-4 select-none',
                    col.sortable !== false && col.key && 'cursor-pointer hover:text-[#F4F4F6] transition-colors',
                    col.className
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    {col.header}
                    {col.sortable !== false && col.key && sortKey === col.key && (
                      sortDirection === 'asc' ? <ChevronUp className="h-3 w-3 text-[#D2F822]" /> : <ChevronDown className="h-3 w-3 text-[#D2F822]" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {paginatedData.length > 0 ? (
              paginatedData.map((row, idx) => (
                <tr
                  key={row.id || idx}
                  className="hover:bg-white/[0.02] transition-colors group"
                >
                  {columns.map((col) => (
                    <td key={col.key || col.header} className={cn('py-3 px-4 align-middle', col.className)}>
                      {col.render ? col.render(row[col.key], row, idx) : (row[col.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="py-12 text-center text-[#8E8E98]">
                  <div className="flex flex-col items-center justify-center">
                    <div className="h-10 w-10 rounded-full bg-[#24242B] flex items-center justify-center mb-2.5 text-[#8E8E98]">
                      <Inbox className="h-5 w-5" />
                    </div>
                    <p className="text-xs font-semibold text-[#F4F4F6]">No matching records found</p>
                    <p className="text-[11px] mt-0.5 text-[#8E8E98]">Try adjusting your search criteria</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-white/[0.06] text-xs text-[#8E8E98] bg-[#18181D]">
          <div>
            Showing <span className="font-semibold text-[#F4F4F6]">{(currentPage - 1) * pageSize + 1}</span> to{' '}
            <span className="font-semibold text-[#F4F4F6]">
              {Math.min(currentPage * pageSize, sortedData.length)}
            </span>{' '}
            of <span className="font-semibold text-[#F4F4F6]">{sortedData.length}</span> results
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-white/[0.08] hover:bg-[#25252C] hover:text-[#F4F4F6] disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 font-mono font-medium text-[#F4F4F6]">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-white/[0.08] hover:bg-[#25252C] hover:text-[#F4F4F6] disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
