import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { useTranslation } from '../i18n';
import { formatCurrency } from '../lib/utils';
import { format } from 'date-fns';
import { Trash2, FileText, Download } from 'lucide-react';
import { Button } from '../components/ui/Button';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export default function SalesHistory() {
  const { data, deleteSale } = useStore();
  const t = useTranslation(data.settings.language);

  const [dateFilter, setDateFilter] = useState('');

  const filteredSales = dateFilter 
    ? data.sales.filter(s => s.date.startsWith(dateFilter))
    : data.sales;

  // Sort by newest first
  const sortedSales = [...filteredSales].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleDelete = async (id: string) => {
    if (window.confirm(t('confirmDelete'))) {
      await deleteSale(id);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    
    // Attempting to handle Arabic text in PDF requires a custom font. 
    // Here we will use autoTable basic setup, which might not render Arabic perfectly without VFS.
    // For a robust production app, a VFS font like 'Amiri' is needed. 
    
    doc.text('Sales History', 14, 15);
    
    const tableData = sortedSales.map(sale => [
      format(new Date(sale.date), 'yyyy-MM-dd HH:mm'),
      sale.customer || '-',
      sale.items.length.toString(),
      formatCurrency(sale.finalTotal)
    ]);

    autoTable(doc, {
      head: [['Date', 'Customer', 'Items', 'Total']],
      body: tableData,
      startY: 20,
    });

    doc.save('sales-history.pdf');
  };

  const exportExcel = () => {
    const rows = sortedSales.map(sale => ({
      Date: format(new Date(sale.date), 'yyyy-MM-dd HH:mm'),
      Customer: sale.customer || '-',
      TotalItems: sale.items.length,
      SubTotal: sale.totalAmount,
      Tax: sale.totalTax,
      Discount: sale.totalDiscount,
      FinalTotal: sale.finalTotal,
      Notes: sale.notes
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sales");
    XLSX.writeFile(workbook, "sales-history.xlsx");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">{t('salesHistory')}</h1>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={exportPDF}><FileText size={18} className="mr-2 rtl:ml-2 rtl:mr-0" /> PDF</Button>
          <Button variant="secondary" onClick={exportExcel}><Download size={18} className="mr-2 rtl:ml-2 rtl:mr-0" /> Excel</Button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex items-center">
        <label className="mr-4 rtl:ml-4 rtl:mr-0 text-sm font-bold text-slate-700">{t('date')}:</label>
        <input 
          type="date"
          className="outline-none text-slate-700 bg-transparent border-b border-slate-300 pb-1 focus:border-blue-500"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />
        <Button variant="ghost" size="sm" onClick={() => setDateFilter('')} className="ml-4 rtl:mr-4 rtl:ml-0">Clear</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left rtl:text-right text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-100">
              <tr>
                <th className="p-4">{t('date')}</th>
                <th className="p-4">{t('customerName')}</th>
                <th className="p-4">{t('items')}</th>
                <th className="p-4 text-center">{t('finalTotal')}</th>
                <th className="p-4 text-center">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedSales.length > 0 ? (
                sortedSales.map(sale => (
                  <tr key={sale.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 text-slate-500 whitespace-nowrap font-mono text-xs font-bold">
                      {format(new Date(sale.date), 'PP p')}
                    </td>
                    <td className="p-4 font-bold text-slate-800">{sale.customer || '-'}</td>
                    <td className="p-4">
                      <div className="text-slate-500 flex flex-col gap-1">
                        {sale.items.map(item => (
                          <span key={item.productId} className="text-[10px] font-bold">
                            {item.quantity}x {item.productName}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-4 text-center text-emerald-600 font-bold">{formatCurrency(sale.finalTotal)}</td>
                    <td className="p-4 flex justify-center">
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(sale.id)} className="text-red-500 hover:bg-red-50 hover:text-red-600">
                        <Trash2 size={16} />
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">
                    No sales found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
