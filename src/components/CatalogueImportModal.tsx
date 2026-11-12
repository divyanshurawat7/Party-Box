'use client';

import React, { useState, useRef } from 'react';
import {
  X,
  FileSpreadsheet,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileText,
  Disc3,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useDJ } from '@/context/DJContext';
import { CatalogueSpreadsheet } from '@/lib/music/CatalogueSpreadsheet';
import { Song } from '@/lib/types/music';

interface CatalogueImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CatalogueImportModal: React.FC<CatalogueImportModalProps> = ({ isOpen, onClose }) => {
  const { catalogue, bulkImportCatalogue } = useDJ();

  const [parsedSongs, setParsedSongs] = useState<Song[]>([]);
  const [parsingErrors, setParsingErrors] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleDownloadXLSX = () => {
    CatalogueSpreadsheet.exportToXLSX(catalogue, 'partymode-licensed-catalogue.xlsx');
  };

  const handleDownloadCSV = () => {
    CatalogueSpreadsheet.exportToCSV(catalogue, 'partymode-licensed-catalogue.csv');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setParsingErrors([]);
    setSuccessNotice(null);

    try {
      const { songs, errors } = await CatalogueSpreadsheet.parseFile(file);
      setParsedSongs(songs);
      setParsingErrors(errors);
    } catch (err: unknown) {
      setParsingErrors([`Failed to parse file: ${(err as Error).message}`]);
    }
  };

  const handleConfirmImport = () => {
    if (parsedSongs.length === 0) return;
    bulkImportCatalogue(parsedSongs);
    setSuccessNotice(`Successfully imported ${parsedSongs.length} songs to the active catalogue!`);
    setParsedSongs([]);
    setTimeout(() => {
      setSuccessNotice(null);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-4xl rounded-2xl bg-[#141414] border border-[#262626] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#222222] bg-[#111111]">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#1a1a1a] border border-[#2c2c2c] flex items-center justify-center text-[#FF6B2C]">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white uppercase tracking-wider">
                Excel & CSV Song Catalogue Manager
              </h2>
              <p className="text-xs text-neutral-400">
                Import and export the official 22-column catalogue spreadsheet with hook timestamps and licensing metadata.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg bg-[#1c1c1c] hover:bg-[#252525] flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Export Options Banner */}
          <div className="p-5 rounded-2xl bg-[#171717] border border-[#262626] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-white">Export Official Spreadsheet</h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Download current catalogue ({catalogue.length} tracks) formatted with all 22 required columns.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadXLSX}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#222222] hover:bg-[#2c2c2c] text-white text-xs font-bold transition-colors border border-[#333333]"
              >
                <Download className="h-4 w-4 text-[#FF6B2C]" />
                <span>Export Excel (.xlsx)</span>
              </button>

              <button
                onClick={handleDownloadCSV}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#222222] hover:bg-[#2c2c2c] text-neutral-300 hover:text-white text-xs font-bold transition-colors border border-[#333333]"
              >
                <FileText className="h-4 w-4" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Upload Section */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase text-neutral-400 font-bold">
              Import Catalogue Spreadsheet (.xlsx or .csv)
            </h4>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="p-8 border-2 border-dashed border-[#2e2e2e] hover:border-[#FF6B2C] rounded-2xl bg-[#171717] cursor-pointer text-center space-y-3 transition-colors group"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="h-12 w-12 mx-auto rounded-xl bg-[#222222] group-hover:bg-[#FF6B2C]/20 flex items-center justify-center text-[#FF6B2C] transition-colors">
                <Upload className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">
                  {fileName ? `Selected: ${fileName}` : 'Click to select or drop .xlsx or .csv file'}
                </p>
                <p className="text-xs text-neutral-400 mt-1">
                  Required columns: song_id, title, artist, bpm, musical_key, hook_start, hook_end, licensing_status, remix_permission...
                </p>
              </div>
            </div>
          </div>

          {/* Success / Error Messages */}
          {successNotice && (
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successNotice}</span>
            </div>
          )}

          {parsingErrors.length > 0 && (
            <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/50 text-red-300 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-red-400">
                <AlertCircle className="h-4 w-4" />
                <span>Import Warnings / Errors:</span>
              </div>
              <ul className="list-disc pl-5 space-y-0.5">
                {parsingErrors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Parsed Preview Table */}
          {parsedSongs.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono uppercase text-[#FF6B2C] font-bold">
                  Preview Ready to Import ({parsedSongs.length} Tracks)
                </h4>
                <button
                  onClick={handleConfirmImport}
                  className="px-5 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#ff7d45] text-white font-bold text-xs shadow-[0_0_15px_-3px_rgba(255,107,44,0.4)] transition-all"
                >
                  Confirm & Import to Catalogue
                </button>
              </div>

              <div className="border border-[#262626] rounded-xl overflow-hidden max-h-60 overflow-y-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-[#171717] text-neutral-400 border-b border-[#262626] sticky top-0">
                    <tr>
                      <th className="p-2.5">Title</th>
                      <th className="p-2.5">Artist</th>
                      <th className="p-2.5">BPM</th>
                      <th className="p-2.5">Key</th>
                      <th className="p-2.5">Hook Window</th>
                      <th className="p-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#222222]">
                    {parsedSongs.map((s, idx) => {
                      const hook = s.sections.find((sec) => sec.type === 'hook');
                      return (
                        <tr key={idx} className="hover:bg-[#1a1a1a]">
                          <td className="p-2.5 font-sans font-bold text-white">{s.title}</td>
                          <td className="p-2.5 text-neutral-300">{s.artist}</td>
                          <td className="p-2.5 text-[#FF6B2C]">{s.bpm}</td>
                          <td className="p-2.5 text-neutral-300">{s.musicalKey} ({s.camelotKey})</td>
                          <td className="p-2.5 text-neutral-400">
                            {hook ? `${hook.startTime}s - ${hook.endTime}s` : '15s - 45s'}
                          </td>
                          <td className="p-2.5 text-emerald-400 font-semibold">{s.licensing.status}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#222222] bg-[#111111] flex items-center justify-between">
          <span className="text-xs font-mono text-neutral-500">
            22 Columns: song_id, title, artist, bpm, hook_start, hook_end, remix_permission...
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#222222] hover:bg-[#2c2c2c] text-white text-xs font-bold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

