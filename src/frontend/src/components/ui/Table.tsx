import { ReactNode } from 'react';

interface TableProps {
  headers: string[];
  children: ReactNode;
  empty?: string;
}

export function Table({ headers, children, empty = 'Sin registros' }: TableProps) {
  return (
    <div className="card-base overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              {headers.map((header) => (
                <th key={header} className="text-left px-6 py-3 font-semibold text-slate-600 whitespace-nowrap">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {children}
          </tbody>
        </table>
      </div>
    </div>
  );
}