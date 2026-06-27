import { Upload, FileText, CheckCircle } from 'lucide-react';
import { useState } from 'react';

export default function CardUpload() {
  const [file, setFile] = useState(null);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8 max-w-2xl mx-auto">
      <h2 className="text-xl font-bold text-slate-900 mb-6">Upload Attendance Card</h2>
      
      <div className="border-2 border-dashed border-slate-300 rounded-xl p-10 text-center hover:bg-slate-50 transition-colors cursor-pointer group">
        <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4 group-hover:text-brand-primary transition-colors" />
        <p className="text-slate-600 mb-2">Click or drag image to upload</p>
        <p className="text-sm text-slate-400">Supports JPG, PNG, WEBP</p>
        <input type="file" className="hidden" />
      </div>

      <div className="mt-8 flex justify-end">
        <button className="bg-brand-primary hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-colors shadow-md">
          Process with OCR
        </button>
      </div>
    </div>
  );
}
