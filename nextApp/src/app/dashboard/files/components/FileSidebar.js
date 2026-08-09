'use client';

import { useState } from 'react';
import {
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Search,
  Plus,
  Trash2,
  HardDrive,
  Cloud,
  ArrowLeft,
  Loader2,
  FileCode
} from 'lucide-react';
import { getFileIcon } from '../constants';

export default function FileSidebar({
  storageMode,
  localFiles = [],
  driveFiles = [],
  driveLoading = false,
  activeFile,
  onSelectLocalFile,
  onSelectDriveFile,
  onDeleteLocalFile,
  onDeleteDriveFile,
  driveBreadcrumbs = [],
  onNavigateDriveBreadcrumb,
  onDriveFolderClick,
  searchQuery,
  setSearchQuery,
  // Inline creation states
  isCreatingFile,
  setIsCreatingFile,
  newFileName,
  setNewFileName,
  newFileFolder,
  setNewFileFolder,
  onCreateFileSubmit,
  isCreatingFolder,
  setIsCreatingFolder,
  newFolderName,
  setNewFolderName,
  onCreateFolderSubmit
}) {
  const [expandedFolders, setExpandedFolders] = useState({ Personal: true, Projects: true });

  const toggleFolder = (folderName) => {
    setExpandedFolders(prev => ({ ...prev, [folderName]: !prev[folderName] }));
  };

  // Group local files by folder
  const localFolders = ['Personal', 'Projects'];
  const localFolderMap = {};
  localFolders.forEach(f => { localFolderMap[f] = []; });
  localFiles.forEach(f => {
    const fold = f.folder || 'Personal';
    if (!localFolderMap[fold]) localFolderMap[fold] = [];
    localFolderMap[fold].push(f);
  });

  return (
    <div
      className="w-full md:w-72 lg:w-80 flex flex-col border-r shrink-0 overflow-y-auto"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      {/* Search Input */}
      <div className="p-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="relative">
          <input
            type="text"
            placeholder={storageMode === 'drive' ? "Search Drive files..." : "Search local files..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-7 pr-3 py-1.5 rounded-lg border outline-none shadow-2xs"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
          />
          <Search size={13} className="absolute left-2.5 top-2 opacity-50" />
        </div>
      </div>

      {/* Inline Create File / Folder Forms */}
      {isCreatingFolder && (
        <form onSubmit={onCreateFolderSubmit} className="p-3 border-b space-y-2" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
          <p className="text-[11px] font-bold">New Folder</p>
          <input
            type="text"
            placeholder="Folder name..."
            value={newFolderName}
            onChange={e => setNewFolderName(e.target.value)}
            autoFocus
            className="w-full text-xs px-2.5 py-1.5 rounded-lg border outline-none"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
          />
          <div className="flex justify-end gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setIsCreatingFolder(false)}
              className="px-2.5 py-1 text-xs rounded border hover:bg-black/5"
              style={{ borderColor: 'var(--border)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1 text-xs font-bold rounded shadow-xs"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
            >
              Create
            </button>
          </div>
        </form>
      )}

      {isCreatingFile && (
        <form onSubmit={onCreateFileSubmit} className="p-3 border-b space-y-2" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
          <p className="text-[11px] font-bold">New File</p>
          <input
            type="text"
            placeholder="e.g. script.js, document.txt"
            value={newFileName}
            onChange={e => setNewFileName(e.target.value)}
            autoFocus
            className="w-full text-xs px-2.5 py-1.5 rounded-lg border outline-none"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
          />
          {storageMode === 'local' && (
            <select
              value={newFileFolder}
              onChange={e => setNewFileFolder(e.target.value)}
              className="w-full text-xs px-2.5 py-1.5 rounded-lg border outline-none"
              style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
            >
              <option value="Personal">Personal</option>
              <option value="Projects">Projects</option>
            </select>
          )}
          <div className="flex justify-end gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setIsCreatingFile(false)}
              className="px-2.5 py-1 text-xs rounded border hover:bg-black/5"
              style={{ borderColor: 'var(--border)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1 text-xs font-bold rounded shadow-xs"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
            >
              Create File
            </button>
          </div>
        </form>
      )}

      {/* Explorer Body */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {/* LOCAL STORAGE MODE */}
        {storageMode === 'local' && (
          <div className="space-y-3">
            {Object.keys(localFolderMap).map(folderName => {
              const filesInFolder = localFolderMap[folderName].filter(f =>
                !searchQuery.trim() || f.name.toLowerCase().includes(searchQuery.toLowerCase())
              );
              const isExpanded = expandedFolders[folderName];

              return (
                <div key={folderName} className="space-y-0.5">
                  <div
                    onClick={() => toggleFolder(folderName)}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-bold cursor-pointer select-none hover:bg-black/5 dark:hover:bg-white/5 opacity-80"
                  >
                    {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    {isExpanded ? <FolderOpen size={15} className="text-amber-500" /> : <Folder size={15} className="text-amber-500" />}
                    <span>{folderName}</span>
                    <span className="text-[10px] opacity-60 ml-auto">{filesInFolder.length}</span>
                  </div>

                  {isExpanded && (
                    <div className="pl-4 space-y-0.5">
                      {filesInFolder.map(file => {
                        const isSelected = activeFile?.id === file.id && !activeFile?.isDrive;
                        return (
                          <div
                            key={file.id}
                            onClick={() => onSelectLocalFile(file)}
                            className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                              isSelected ? 'font-bold shadow-2xs' : 'hover:bg-black/5 dark:hover:bg-white/5 opacity-80'
                            }`}
                            style={
                              isSelected
                                ? { background: 'var(--text)', color: 'var(--bg)' }
                                : { color: 'var(--text)' }
                            }
                          >
                            <div className="flex items-center gap-2 truncate">
                              {getFileIcon(file)}
                              <span className="truncate">{file.name}</span>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); onDeleteLocalFile(file.id); }}
                              className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-opacity"
                              title="Delete file"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* GOOGLE DRIVE MODE */}
        {storageMode === 'drive' && (
          <div className="space-y-1">
            {/* Breadcrumb Navigation */}
            {driveBreadcrumbs.length > 1 && (
              <div className="flex items-center gap-1.5 px-2 py-1 text-xs border-b pb-2 mb-2" style={{ borderColor: 'var(--border)' }}>
                <button
                  onClick={() => onNavigateDriveBreadcrumb(driveBreadcrumbs.length - 2)}
                  className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/5"
                  title="Go Up One Level"
                >
                  <ArrowLeft size={13} />
                </button>
                <span className="truncate font-semibold text-[11px] opacity-75">
                  {driveBreadcrumbs[driveBreadcrumbs.length - 1].name}
                </span>
              </div>
            )}

            {driveLoading ? (
              <div className="py-8 flex flex-col items-center justify-center gap-2 opacity-50">
                <Loader2 size={18} className="animate-spin" />
                <span className="text-xs">Loading Drive files...</span>
              </div>
            ) : driveFiles.length === 0 ? (
              <div className="py-12 text-center text-xs opacity-50">
                No files found in this folder
              </div>
            ) : (
              driveFiles.map(file => {
                const isFolder = file.isFolder || file.mimeType === 'application/vnd.google-apps.folder';
                const isSelected = activeFile?.id === file.id && activeFile?.isDrive;

                return (
                  <div
                    key={file.id}
                    onClick={() => (isFolder ? onDriveFolderClick(file) : onSelectDriveFile(file))}
                    className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                      isSelected ? 'font-bold shadow-2xs' : 'hover:bg-black/5 dark:hover:bg-white/5 opacity-85'
                    }`}
                    style={
                      isSelected
                        ? { background: 'var(--text)', color: 'var(--bg)' }
                        : { color: 'var(--text)' }
                    }
                  >
                    <div className="flex items-center gap-2 truncate">
                      {getFileIcon(file)}
                      <span className="truncate">{file.name}</span>
                    </div>

                    {!isFolder && (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onDeleteDriveFile(file.id); }}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-opacity"
                        title="Delete Drive file"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
