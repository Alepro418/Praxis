import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  lastPage: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ currentPage, lastPage, total, onChange }: PaginationProps) {
  if (total === 0) return null;

  return (
    <div className="flex items-center justify-between mt-4 text-sm text-slate-600">
      <span>
        {total} registro{total !== 1 && 's'}
      </span>
      <div className="flex items-center gap-2">
        <button
          className="btn-ghost disabled:opacity-40"
          disabled={currentPage <= 1}
          onClick={() => onChange(currentPage - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        <span className="font-medium">
          Página {currentPage} de {lastPage}
        </span>
        <button
          className="btn-ghost disabled:opacity-40"
          disabled={currentPage >= lastPage}
          onClick={() => onChange(currentPage + 1)}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}