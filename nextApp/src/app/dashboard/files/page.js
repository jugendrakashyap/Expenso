'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import PageHeader from '@/components/PageHeader';
import { STORAGE_KEY, DEFAULT_LOCAL_FILES } from './constants';
import FileHeaderActions from './components/FileHeaderActions';
import FileSidebar from './components/FileSidebar';
import FileEditor from './components/FileEditor';
import FilePreview from './components/FilePreview';
import { FileCode } from 'lucide-react';

export default function FilesPage() {
  const { data: session } = useSession();
  const isAuthenticatedGoogle = Boolean(session?.accessToken);

  const [storageMode, setStorageMode] = useState('drive'); // 'drive' | 'local'
  const [showSidebar, setShowSidebar] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Local files state
  const [localFiles, setLocalFiles] = useState([]);
  // Drive files state
  const [driveFiles, setDriveFiles] = useState([]);
  const [driveLoading, setDriveLoading] = useState(false);
  const [driveBreadcrumbs, setDriveBreadcrumbs] = useState([{ id: 'root', name: 'My Drive' }]);

  // Active File & Editor
  const [activeFile, setActiveFile] = useState(null);
  const [fileContent, setFileContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Inline creation states
  const [isCreatingFile, setIsCreatingFile] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileFolder, setNewFileFolder] = useState('Personal');
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Load Local Files
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setLocalFiles(parsed);
        if (storageMode === 'local' && parsed.length > 0 && !activeFile) {
          setActiveFile(parsed[0]);
          setFileContent(parsed[0].content || '');
        }
      } else {
        setLocalFiles(DEFAULT_LOCAL_FILES);
        if (storageMode === 'local' && !activeFile) {
          setActiveFile(DEFAULT_LOCAL_FILES[0]);
          setFileContent(DEFAULT_LOCAL_FILES[0].content || '');
        }
      }
    } catch (e) {
      setLocalFiles(DEFAULT_LOCAL_FILES);
    }
  }, [storageMode]);

  const persistLocalFiles = (updated) => {
    setLocalFiles(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Storage error:', e);
    }
  };

  // Fetch Drive Files
  const fetchDriveFiles = useCallback(async (folderId = 'root') => {
    if (!session?.accessToken) return;
    setDriveLoading(true);
    try {
      const res = await fetch(`/api/drive/files?folderId=${folderId}`);
      const data = await res.json();
      if (data.files) {
        setDriveFiles(data.files);
        if (!activeFile && data.files.length > 0) {
          const firstNonFolder = data.files.find(f => !f.isFolder && f.mimeType !== 'application/vnd.google-apps.folder');
          if (firstNonFolder) handleSelectDriveFile(firstNonFolder);
        }
      }
    } catch (err) {
      console.error('Fetch Drive files error:', err);
    } finally {
      setDriveLoading(false);
    }
  }, [session?.accessToken]);

  useEffect(() => {
    if (session?.accessToken && storageMode === 'drive') {
      const currentFolder = driveBreadcrumbs[driveBreadcrumbs.length - 1];
      fetchDriveFiles(currentFolder.id);
    }
  }, [session?.accessToken, storageMode, driveBreadcrumbs, fetchDriveFiles]);

  // Handle Drive File Selection
  const handleSelectDriveFile = async (file) => {
    setActiveFile({ ...file, isDrive: true });
    const isText = (file.mimeType || '').startsWith('text/') ||
      file.mimeType === 'application/json' ||
      ['js', 'jsx', 'ts', 'tsx', 'html', 'css', 'json', 'md', 'txt', 'py'].some(ext => file.name.endsWith('.' + ext));

    if (isText) {
      try {
        const res = await fetch(`/api/drive/files/${file.id}/content`);
        const data = await res.json();
        setFileContent(data.content || '');
      } catch (e) {
        setFileContent('// Error loading file content from Google Drive');
      }
    } else {
      setFileContent('');
    }
  };

  // Handle Local File Selection
  const handleSelectLocalFile = (file) => {
    setActiveFile({ ...file, isDrive: false });
    setFileContent(file.content || '');
  };

  // Save File Content
  const handleSave = async () => {
    if (!activeFile) return;
    setSaving(true);
    setSaveSuccess(false);

    if (activeFile.isDrive) {
      try {
        await fetch(`/api/drive/files/${activeFile.id}/content`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: fileContent }),
        });
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
      } catch (err) {
        console.error('Save Drive error:', err);
      }
    } else {
      const updated = localFiles.map(f => f.id === activeFile.id ? { ...f, content: fileContent } : f);
      persistLocalFiles(updated);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    }
    setSaving(false);
  };

  // Keyboard shortcut Ctrl+S
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fileContent, activeFile]);

  // Create File Submit
  const handleCreateFileSubmit = async (e) => {
    e.preventDefault();
    if (!newFileName.trim()) return;

    if (storageMode === 'drive') {
      const currentFolder = driveBreadcrumbs[driveBreadcrumbs.length - 1];
      try {
        const res = await fetch('/api/drive/files', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newFileName.trim(),
            mimeType: 'text/plain',
            parentId: currentFolder.id,
          }),
        });
        const data = await res.json();
        if (data.file) {
          setDriveFiles(prev => [data.file, ...prev]);
          handleSelectDriveFile(data.file);
        }
      } catch (err) {
        console.error('Create drive file error:', err);
      }
    } else {
      const newFile = {
        id: Date.now(),
        name: newFileName.trim(),
        folder: newFileFolder,
        content: '',
      };
      const updated = [newFile, ...localFiles];
      persistLocalFiles(updated);
      handleSelectLocalFile(newFile);
    }

    setNewFileName('');
    setIsCreatingFile(false);
  };

  // Create Folder Submit
  const handleCreateFolderSubmit = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    if (storageMode === 'drive') {
      const currentFolder = driveBreadcrumbs[driveBreadcrumbs.length - 1];
      try {
        const res = await fetch('/api/drive/files', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newFolderName.trim(),
            mimeType: 'application/vnd.google-apps.folder',
            parentId: currentFolder.id,
          }),
        });
        const data = await res.json();
        if (data.file) {
          setDriveFiles(prev => [data.file, ...prev]);
        }
      } catch (err) {
        console.error('Create drive folder error:', err);
      }
    }
    setNewFolderName('');
    setIsCreatingFolder(false);
  };

  // Delete Local File
  const handleDeleteLocalFile = (fileId) => {
    const updated = localFiles.filter(f => f.id !== fileId);
    persistLocalFiles(updated);
    if (activeFile?.id === fileId) {
      setActiveFile(updated[0] || null);
      setFileContent(updated[0]?.content || '');
    }
  };

  // Delete Drive File
  const handleDeleteDriveFile = async (fileId) => {
    try {
      await fetch(`/api/drive/files?fileId=${fileId}`, { method: 'DELETE' });
      setDriveFiles(prev => prev.filter(f => f.id !== fileId));
      if (activeFile?.id === fileId) {
        setActiveFile(null);
        setFileContent('');
      }
    } catch (err) {
      console.error('Delete drive file error:', err);
    }
  };

  // Drive Navigation
  const handleDriveFolderClick = (folder) => {
    setDriveBreadcrumbs(prev => [...prev, { id: folder.id, name: folder.name }]);
  };

  const handleNavigateDriveBreadcrumb = (index) => {
    setDriveBreadcrumbs(prev => prev.slice(0, index + 1));
  };

  const isEditorSupported = activeFile && (
    !activeFile.isDrive ||
    (activeFile.mimeType || '').startsWith('text/') ||
    activeFile.mimeType === 'application/json' ||
    ['js', 'jsx', 'ts', 'tsx', 'html', 'css', 'json', 'md', 'txt', 'py'].some(ext => (activeFile.name || '').endsWith('.' + ext))
  );

  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg)' }}>
      <PageHeader title="Files">
        <FileHeaderActions
          storageMode={storageMode}
          setStorageMode={setStorageMode}
          showSidebar={showSidebar}
          setShowSidebar={setShowSidebar}
          onRefreshDrive={() => fetchDriveFiles(driveBreadcrumbs[driveBreadcrumbs.length - 1].id)}
          driveLoading={driveLoading}
          isAuthenticatedGoogle={isAuthenticatedGoogle}
          onNewFileClick={() => { setIsCreatingFile(true); setIsCreatingFolder(false); }}
          onNewFolderClick={() => { setIsCreatingFolder(true); setIsCreatingFile(false); }}
        />
      </PageHeader>

      <div className="flex-1 flex overflow-hidden border-t" style={{ borderColor: 'var(--border)' }}>
        {/* Sidebar */}
        {showSidebar && (
          <FileSidebar
            storageMode={storageMode}
            localFiles={localFiles}
            driveFiles={driveFiles}
            driveLoading={driveLoading}
            activeFile={activeFile}
            onSelectLocalFile={handleSelectLocalFile}
            onSelectDriveFile={handleSelectDriveFile}
            onDeleteLocalFile={handleDeleteLocalFile}
            onDeleteDriveFile={handleDeleteDriveFile}
            driveBreadcrumbs={driveBreadcrumbs}
            onNavigateDriveBreadcrumb={handleNavigateDriveBreadcrumb}
            onDriveFolderClick={handleDriveFolderClick}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            isCreatingFile={isCreatingFile}
            setIsCreatingFile={setIsCreatingFile}
            newFileName={newFileName}
            setNewFileName={setNewFileName}
            newFileFolder={newFileFolder}
            setNewFileFolder={setNewFileFolder}
            onCreateFileSubmit={handleCreateFileSubmit}
            isCreatingFolder={isCreatingFolder}
            setIsCreatingFolder={setIsCreatingFolder}
            newFolderName={newFolderName}
            setNewFolderName={setNewFolderName}
            onCreateFolderSubmit={handleCreateFolderSubmit}
          />
        )}

        {/* Main Content Area: Editor vs Preview vs Empty */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {activeFile ? (
            isEditorSupported ? (
              <FileEditor
                activeFile={activeFile}
                fileContent={fileContent}
                setFileContent={setFileContent}
                onSave={handleSave}
                saving={saving}
                saveSuccess={saveSuccess}
              />
            ) : (
              <FilePreview activeFile={activeFile} />
            )
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center opacity-40 space-y-3">
              <FileCode size={44} />
              <p className="text-sm font-medium">Select a file from the explorer to view or edit</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
