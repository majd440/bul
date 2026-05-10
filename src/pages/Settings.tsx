import React, { useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { useTranslation } from '../i18n';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/SelectAndTextarea';
import { Download, Upload } from 'lucide-react';
import { StoreData } from '../types';

export default function Settings() {
  const { data, updateSettings, importData } = useStore();
  const t = useTranslation(data.settings.language);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateSettings({ language: e.target.value as 'ar' | 'en' });
  };

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `backup-sales-manager-${new Date().toISOString().split('T')[0]}.json`;
    
    let linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string) as StoreData;
        if (imported.products && imported.categories && imported.sales) {
          if (window.confirm('Are you sure? This will replace all current data.')) {
            await importData(imported);
            alert('Data imported successfully!');
          }
        } else {
          alert('Invalid backup file structure.');
        }
      } catch (err) {
        alert('Failed to parse the file. Ensure it is a valid JSON backup.');
      }
    };
    reader.readAsText(file);
    // reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t('settings')}</h1>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-8">
        
        {/* Language Settings */}
        <section>
          <h2 className="text-lg font-bold text-slate-800 mb-4">{t('language')}</h2>
          <div className="max-w-xs">
            <Select 
              options={[
                { value: 'ar', label: t('arabic') },
                { value: 'en', label: t('english') },
              ]}
              value={data.settings.language}
              onChange={handleLanguageChange}
            />
          </div>
        </section>

        <hr className="border-slate-100" />

        {/* Data Backup/Restore */}
        <section>
          <h2 className="text-lg font-bold text-slate-800 mb-4">Data Management</h2>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button onClick={handleExportJSON} className="flex-1">
              <Download size={18} className="mr-2 rtl:ml-2 rtl:mr-0" />
              {t('backup')}
            </Button>
            
            <input 
              type="file" 
              accept=".json" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleImportJSON} 
            />
            <Button variant="secondary" onClick={() => fileInputRef.current?.click()} className="flex-1">
              <Upload size={18} className="mr-2 rtl:ml-2 rtl:mr-0" />
              {t('importData')}
            </Button>
          </div>
          <p className="text-sm font-bold text-slate-500 mt-4">
            Offline data is stored securely in your browser. It is recommended to download a backup regularly to prevent data loss.
          </p>
        </section>

      </div>
    </div>
  );
}
