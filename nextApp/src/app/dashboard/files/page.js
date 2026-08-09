'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSession, signIn } from 'next-auth/react';
import PageHeader from '@/components/PageHeader';
import {
  Folder,
  FolderOpen,
  FileCode,
  FileText,
  ChevronDown,
  ChevronRight,
  Edit2,
  Trash2,
  Plus,
  PanelLeft,
  Save,
  HardDrive,
  Cloud,
  ExternalLink,
  Search,
  RefreshCw,
  FileSpreadsheet,
  FileImage,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Download,
  Eye,
  File
} from 'lucide-react';

const STORAGE_KEY = 'expenso_files';

const DEFAULT_LOCAL_FILES = [
  { id: 1, name: 'notes.txt', folder: 'Personal', content: 'My personal notes in Expenso...' },
  { id: 2, name: 'todo.md', folder: 'Personal', content: '# Todo List\n- [ ] Review budget\n- [ ] Plan weekly meals\n- [ ] Update files' },
  { id: 3, name: 'app.js', folder: 'Projects', content: 'console.log("Welcome to Expenso File Manager");' },
  { id: 4, name: 'theme.css', folder: 'Projects', content: ':root {\n  --primary: #2563eb;\n  --background: #ffffff;\n}' },
];

const getFileIcon = (file) => {
  const mime = file.mimeType || '';
  const name = file.name || '';
  const ext = name.split('.').pop().toLowerCase();

  if (file.isFolder || mime === 'application/vnd.google-apps.folder') {
    return <Folder size={16} className="shrink-0 text-amber-500" />;
  }
  if (mime.includes('pdf') || ext === 'pdf') {
    return <FileText size={16} className="shrink-0 text-red-500" />;
  }
  if (mime.includes('spreadsheet') || ['csv', 'xlsx', 'xls'].includes(ext)) {
    return <FileSpreadsheet size={16} className="shrink-0 text-emerald-500" />;
  }
  if (mime.includes('presentation') || ['ppt', 'pptx'].includes(ext)) {
    return <FileText size={16} className="shrink-0 text-amber-600" />;
  }
  if (mime.includes('image') || ['png', 'jpg', 'jpeg', 'svg', 'webp', 'gif'].includes(ext)) {
    return <FileImage size={16} className="shrink-0 text-purple-500" />;
  }
  if (['js', 'jsx', 'ts', 'tsx', 'html', 'css', 'json', 'py', 'sql', 'sh', 'md', 'txt'].includes(ext)) {
    return <FileCode size={16} className="shrink-0 text-blue-500" />;
  }
  return <File size={16} className="shrink-0 opacity-70" />;
};

const getLanguage = (name = '') => {
  const ext = name.split('.').pop().toLowerCase();
  const map = { js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript', css: 'css', html: 'html', md: 'markdown', json: 'json', py: 'python', pdf: 'pdf' };
  return map[ext] || 'plaintext';
};

export default function FileManager() {
  const { data: session, status } = useSession();
  const isAuthenticatedGoogle = Boolean(session?.accessToken);

  // Tab mode: 'drive' | 'local'
  const [activeSource, setActiveSource] = useState('drive');

  // Filter filterType: 'all' | 'pdf' | 'code' | 'docs'
  const [fileFilterType, setFileFilterType] = useState('all');

  // Local files state
  const [localFiles, setLocalFiles] = useState([]);
  const [openFolders, setOpenFolders] = useState({});

  // Google Drive state
  const [driveFiles, setDriveFiles] = useState([]);
  const [currentFolderId, setCurrentFolderId] = useState('root');
  const [folderHistory, setFolderHistory] = useState([{ id: 'root', name: 'My Drive' }]);
  const [driveLoading, setDriveLoading] = useState(false);
  const [driveSearch, setDriveSearch] = useState('');
  const [reauthNeeded, setReauthNeeded] = useState(false);

  // Editor / Preview state
  const [selectedFile, setSelectedFile] = useState(null);
  const [editorContent, setEditorContent] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [isContentLoading, setIsContentLoading] = useState(false);
  const [previewType, setPreviewType] = useState('editor'); // 'editor' | 'pdf_iframe' | 'doc_iframe' | 'binary'
  const [saved, setSaved] = useState(false);

  // Sidebar & layout state
  const [sidebarWidth, setSidebarWidth] = useState(290);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const dragStartWidth = useRef(0);

  // Creation & Renaming state
  const [showNewFile, setShowNewFile] = useState(false);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileFolder, setNewFileFolder] = useState('');
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const textareaRef = useRef(null);
  const lineRef = useRef(null);

  // Set default tab on session load
  useEffect(() => {
    if (status !== 'loading') {
      if (session?.accessToken) {
        setActiveSource('drive');
      } else {
        setActiveSource('local');
      }
    }
  }, [session, status]);

  // Load Local Files from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setLocalFiles(parsed);
        const folders = [...new Set(parsed.map(f => f.folder))];
        const initialOpen = {};
        folders.forEach(f => { initialOpen[f] = true; });
        setOpenFolders(initialOpen);
        if (activeSource === 'local' && parsed.length > 0 && !selectedFile) {
          openLocalFile(parsed[0]);
        }
      } else {
        setLocalFiles(DEFAULT_LOCAL_FILES);
        setOpenFolders({ Personal: true, Projects: true });
        if (activeSource === 'local' && !selectedFile) {
          openLocalFile(DEFAULT_LOCAL_FILES[0]);
        }
      }
    } catch (e) {
      setLocalFiles(DEFAULT_LOCAL_FILES);
      setOpenFolders({ Personal: true, Projects: true });
    }
  }, []);

  const persistLocalFiles = (newFiles) => {
    setLocalFiles(newFiles);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newFiles));
    } catch (e) {
      console.error('Failed to persist local files', e);
    }
  };

  // Fetch Google Drive Files
  const fetchDriveFiles = useCallback(async (folderId = currentFolderId, query = driveSearch) => {
    if (!session?.accessToken) return;
    setDriveLoading(true);
    setReauthNeeded(false);

    try {
      const params = new URLSearchParams();
      if (folderId) params.set('folderId', folderId);
      if (query) params.set('query', query);

      const res = await fetch(`/api/drive/files?${params.toString()}`);
      const data = await res.json();

      if (data.error === 'REAUTH_REQUIRED') {
        setReauthNeeded(true);
        return;
      }

      if (!res.ok) throw new Error(data.error || 'Failed to fetch Google Drive files');
      setDriveFiles(data.files || []);
    } catch (err) {
      console.error('Fetch Drive error:', err);
    } finally {
      setDriveLoading(false);
    }
  }, [session?.accessToken, currentFolderId, driveSearch]);

  useEffect(() => {
    if (activeSource === 'drive' && session?.accessToken) {
      fetchDriveFiles(currentFolderId, driveSearch);
    }
  }, [activeSource, session?.accessToken, currentFolderId, fetchDriveFiles]);

  // Open Local File
  const openLocalFile = (file) => {
    setSelectedFile({ ...file, source: 'local' });
    setEditorContent(file.content || '');
    setPreviewType('editor');
    setIsDirty(false);
    setSaved(false);
  };

  // Open Drive File / Folder
  const handleDriveItemClick = async (item) => {
    if (item.isFolder) {
      // Enter Folder
      setCurrentFolderId(item.id);
      setFolderHistory(prev => [...prev, { id: item.id, name: item.name }]);
      return;
    }

    // It's a file
    setSelectedFile({ ...item, source: 'drive' });
    setIsDirty(false);
    setSaved(false);

    const mime = item.mimeType || '';
    const ext = item.name?.split('.').pop()?.toLowerCase();
    const isPDF = mime.includes('pdf') || ext === 'pdf';
    const isGoogleDoc = mime.startsWith('application/vnd.google-apps');
    const isCodeOrText = ['js', 'jsx', 'ts', 'tsx', 'html', 'css', 'json', 'py', 'md', 'txt', 'sql', 'sh', 'env', 'yml', 'yaml'].includes(ext);

    // 1. PDF File: Render embedded Google Drive PDF viewer
    if (isPDF) {
      setPreviewType('pdf_iframe');
      setEditorContent('');
      return;
    }

    // 2. Google Doc / Sheet / Slide: Render embedded preview
    if (isGoogleDoc) {
      setPreviewType('doc_iframe');
      setEditorContent('');
      return;
    }

    // 3. Binary / Image:
    if (!isCodeOrText) {
      setPreviewType('binary');
      setEditorContent('');
      return;
    }

    // 4. Code / Text: Fetch raw text content into Monaco editor
    setPreviewType('editor');
    setIsContentLoading(true);
    try {
      const res = await fetch(`/api/drive/files/${item.id}/content`);
      const data = await res.json();
      if (res.ok && data.content !== undefined) {
        setEditorContent(data.content);
      } else {
        setPreviewType('binary');
      }
    } catch (e) {
      setPreviewType('binary');
    } finally {
      setIsContentLoading(false);
    }
  };

  // Navigate up in Drive folder hierarchy
  const navigateToHistoryIndex = (index) => {
    const target = folderHistory[index];
    if (!target) return;
    setFolderHistory(prev => prev.slice(0, index + 1));
    setCurrentFolderId(target.id);
  };

  // Save File (Local or Google Drive)
  const saveFile = async () => {
    if (!selectedFile) return;

    if (selectedFile.source === 'local') {
      const updated = localFiles.map(f => f.id === selectedFile.id ? { ...f, content: editorContent } : f);
      persistLocalFiles(updated);
      setSelectedFile(prev => ({ ...prev, content: editorContent }));
      setIsDirty(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } else if (selectedFile.source === 'drive') {
      try {
        const res = await fetch(`/api/drive/files/${selectedFile.id}/content`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: editorContent, mimeType: selectedFile.mimeType || 'text/plain' }),
        });
        if (!res.ok) throw new Error('Failed to save to Google Drive');
        setIsDirty(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } catch (err) {
        alert(err.message || 'Failed to save file');
      }
    }
  };

  // Keyboard Shortcuts (Ctrl+S)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveFile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedFile, editorContent]);

  // Resizable Sidebar Handling
  const onDragStart = useCallback((e) => {
    isDragging.current = true;
    dragStartX.current = e.clientX;
    dragStartWidth.current = sidebarWidth;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [sidebarWidth]);

  useEffect(() => {
    const onMouseMove = (e) => {
      if (!isDragging.current) return;
      const delta = e.clientX - dragStartX.current;
      const next = Math.min(520, Math.max(200, dragStartWidth.current + delta));
      setSidebarWidth(next);
    };
    const onMouseUp = () => {
      if (!isDragging.current) return;
      isDragging.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  // Sync Line Numbers Scroll
  const handleScroll = (e) => {
    if (lineRef.current) lineRef.current.scrollTop = e.target.scrollTop;
  };

  // Create Item Handler (Local vs Google Drive)
  const handleCreateFile = async () => {
    const name = newFileName.trim();
    if (!name) return;

    if (activeSource === 'drive') {
      try {
        const res = await fetch('/api/drive/files', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            isFolder: false,
            parentFolderId: currentFolderId,
            content: '',
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create file');
        setDriveFiles(prev => [data, ...prev]);
        setNewFileName('');
        setShowNewFile(false);
        handleDriveItemClick(data);
      } catch (err) {
        alert(err.message);
      }
    } else {
      const folder = newFileFolder.trim() || 'General';
      const newFile = { id: Date.now(), name, folder, content: '' };
      const updated = [...localFiles, newFile];
      persistLocalFiles(updated);
      setOpenFolders(prev => ({ ...prev, [folder]: true }));
      setNewFileName('');
      setNewFileFolder('');
      setShowNewFile(false);
      openLocalFile(newFile);
    }
  };

  const handleCreateFolder = async () => {
    const name = newFileName.trim();
    if (!name) return;

    if (activeSource === 'drive') {
      try {
        const res = await fetch('/api/drive/files', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            isFolder: true,
            parentFolderId: currentFolderId,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create folder');
        setDriveFiles(prev => [data, ...prev]);
        setNewFileName('');
        setShowNewFolder(false);
      } catch (err) {
        alert(err.message);
      }
    } else {
      setOpenFolders(prev => ({ ...prev, [name]: true }));
      setNewFileName('');
      setShowNewFolder(false);
    }
  };

  // Delete Item Handler
  const handleDeleteItem = async (item, e) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${item.name}"?`)) return;

    if (item.source === 'drive' || activeSource === 'drive') {
      try {
        const res = await fetch(`/api/drive/files?fileId=${encodeURIComponent(item.id)}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete file from Google Drive');
        setDriveFiles(prev => prev.filter(f => f.id !== item.id));
        if (selectedFile?.id === item.id) setSelectedFile(null);
      } catch (err) {
        alert(err.message);
      }
    } else {
      const updated = localFiles.filter(f => f.id !== item.id);
      persistLocalFiles(updated);
      if (selectedFile?.id === item.id) {
        if (updated.length > 0) openLocalFile(updated[0]);
        else setSelectedFile(null);
      }
    }
  };

  // Commit Rename
  const commitRename = async (item) => {
    const trimmed = renameValue.trim();
    if (!trimmed || trimmed === item.name) {
      setRenamingId(null);
      return;
    }

    if (activeSource === 'drive') {
      try {
        const res = await fetch('/api/drive/files', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileId: item.id, name: trimmed }),
        });
        if (!res.ok) throw new Error('Rename failed');
        setDriveFiles(prev => prev.map(f => f.id === item.id ? { ...f, name: trimmed } : f));
        if (selectedFile?.id === item.id) setSelectedFile(prev => ({ ...prev, name: trimmed }));
      } catch (err) {
        alert(err.message);
      }
    } else {
      const updated = localFiles.map(f => f.id === item.id ? { ...f, name: trimmed } : f);
      persistLocalFiles(updated);
      if (selectedFile?.id === item.id) setSelectedFile(prev => ({ ...prev, name: trimmed }));
    }
    setRenamingId(null);
  };

  // Filter Drive Files
  const filteredDriveFiles = driveFiles.filter(file => {
    if (file.isFolder) return true;
    const mime = file.mimeType || '';
    const ext = file.name?.split('.').pop()?.toLowerCase();
    if (fileFilterType === 'pdf') return mime.includes('pdf') || ext === 'pdf';
    if (fileFilterType === 'code') return ['js', 'jsx', 'ts', 'tsx', 'html', 'css', 'json', 'py', 'md', 'txt'].includes(ext);
    if (fileFilterType === 'docs') return mime.startsWith('application/vnd.google-apps') || ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'].includes(ext);
    return true;
  });

  const lineCount = (editorContent.match(/\n/g) || []).length + 1;
  const localFolders = [...new Set(localFiles.map(f => f.folder))];

  return (
    <div className="flex flex-col h-screen" style={{ background: 'var(--bg)' }}>
      {/* Top Header */}
      <PageHeader title="File Manager">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Storage Source Switcher */}
          <div className="flex items-center gap-0.5 border rounded-lg p-0.5" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
            <button
              onClick={() => { setActiveSource('drive'); }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeSource === 'drive' ? 'shadow-2xs' : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              style={
                activeSource === 'drive'
                  ? { background: 'var(--text)', color: 'var(--bg)' }
                  : { color: 'var(--text-muted)' }
              }
            >
              <Cloud size={14} className={activeSource === 'drive' ? '' : 'text-blue-500'} />
              <span>Google Drive</span>
            </button>

            <button
              onClick={() => { setActiveSource('local'); }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeSource === 'local' ? 'shadow-2xs' : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              style={
                activeSource === 'local'
                  ? { background: 'var(--text)', color: 'var(--bg)' }
                  : { color: 'var(--text-muted)' }
              }
            >
              <HardDrive size={14} />
              <span>Local Files</span>
            </button>
          </div>

          {/* New Actions */}
          <button
            onClick={() => { setShowNewFolder(true); setShowNewFile(false); }}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            <Plus size={13} />
            <span>Folder</span>
          </button>

          <button
            onClick={() => { setShowNewFile(true); setShowNewFolder(false); }}
            className="px-3.5 py-1.5 text-xs font-semibold rounded-lg shadow-xs hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer"
            style={{ background: 'var(--text)', color: 'var(--bg)' }}
          >
            <Plus size={13} />
            <span>New File</span>
          </button>
        </div>
      </PageHeader>

      {/* Main Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar — File Tree & Navigation */}
        {sidebarVisible && (
          <div
            className="shrink-0 border-r flex flex-col overflow-hidden transition-all"
            style={{ width: sidebarWidth, background: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            {/* Google Drive Status / Connect Banner */}
            {activeSource === 'drive' && !isAuthenticatedGoogle && (
              <div className="p-3 border-b space-y-2 text-xs" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
                <div className="flex items-center gap-2 font-bold" style={{ color: 'var(--text)' }}>
                  <Cloud size={16} className="text-blue-500" />
                  <span>Connect Google Drive</span>
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  Sign in to browse, view PDFs, edit, and create files directly in your Google Drive storage.
                </p>
                <button
                  onClick={() => signIn('google')}
                  className="w-full py-1.5 rounded-lg text-xs font-bold shadow-xs hover:opacity-90 flex items-center justify-center gap-1.5 cursor-pointer"
                  style={{ background: 'var(--text)', color: 'var(--bg)' }}
                >
                  <span>Connect Google</span>
                  <ExternalLink size={12} />
                </button>
              </div>
            )}

            {/* Re-auth Warning */}
            {activeSource === 'drive' && reauthNeeded && (
              <div className="p-3 border-b text-xs text-amber-600 bg-amber-500/10 flex flex-col gap-1.5">
                <span className="font-semibold flex items-center gap-1"><AlertCircle size={13} /> Session expired</span>
                <button onClick={() => signIn('google')} className="text-[11px] font-bold underline text-left cursor-pointer">
                  Click here to re-authenticate
                </button>
              </div>
            )}

            {/* Search Bar & Type Filters */}
            <div className="p-2.5 border-b space-y-2" style={{ borderColor: 'var(--border)' }}>
              <div className="relative">
                <input
                  type="text"
                  placeholder={activeSource === 'drive' ? "Search Google Drive files..." : "Search local files..."}
                  className="w-full text-xs pl-7 pr-3 py-1.5 rounded-lg border outline-none"
                  style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
                  value={driveSearch}
                  onChange={(e) => {
                    setDriveSearch(e.target.value);
                    if (activeSource === 'drive') fetchDriveFiles(currentFolderId, e.target.value);
                  }}
                />
                <Search size={13} className="absolute left-2.5 top-2.5 opacity-50" />
              </div>

              {activeSource === 'drive' && (
                <div className="flex gap-1 overflow-x-auto pb-0.5">
                  {['all', 'pdf', 'docs', 'code'].map((fType) => (
                    <button
                      key={fType}
                      onClick={() => setFileFilterType(fType)}
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-md transition-colors cursor-pointer ${
                        fileFilterType === fType ? 'shadow-2xs' : 'opacity-60 hover:opacity-100'
                      }`}
                      style={
                        fileFilterType === fType
                          ? { background: 'var(--text)', color: 'var(--bg)' }
                          : { background: 'var(--surface-muted)', color: 'var(--text)' }
                      }
                    >
                      {fType === 'all' ? 'All' : fType === 'pdf' ? 'PDFs' : fType === 'docs' ? 'Docs' : 'Code'}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* New File Form */}
            {showNewFile && (
              <div className="p-3 border-b space-y-2" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Create File</span>
                <input
                  autoFocus
                  placeholder="File name (e.g. index.js, notes.txt)"
                  value={newFileName}
                  onChange={e => setNewFileName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleCreateFile()}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border outline-none"
                  style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
                />
                {activeSource === 'local' && (
                  <input
                    placeholder="Folder name (e.g. Projects)"
                    value={newFileFolder}
                    onChange={e => setNewFileFolder(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border outline-none"
                    style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
                  />
                )}
                <div className="flex gap-1.5 pt-1">
                  <button onClick={handleCreateFile} className="flex-1 text-xs py-1 rounded font-semibold shadow-2xs hover:opacity-90 cursor-pointer" style={{ background: 'var(--text)', color: 'var(--bg)' }}>Create</button>
                  <button onClick={() => setShowNewFile(false)} className="flex-1 text-xs py-1 rounded border hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer" style={{ borderColor: 'var(--border)' }}>Cancel</button>
                </div>
              </div>
            )}

            {/* New Folder Form */}
            {showNewFolder && (
              <div className="p-3 border-b space-y-2" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Create Folder</span>
                <input
                  autoFocus
                  placeholder="Folder name"
                  value={newFileName}
                  onChange={e => setNewFileName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleCreateFolder()}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border outline-none"
                  style={{ background: 'var(--input-bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
                />
                <div className="flex gap-1.5 pt-1">
                  <button onClick={handleCreateFolder} className="flex-1 text-xs py-1 rounded font-semibold shadow-2xs hover:opacity-90 cursor-pointer" style={{ background: 'var(--text)', color: 'var(--bg)' }}>Create</button>
                  <button onClick={() => setShowNewFolder(false)} className="flex-1 text-xs py-1 rounded border hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer" style={{ borderColor: 'var(--border)' }}>Cancel</button>
                </div>
              </div>
            )}

            {/* Google Drive Breadcrumbs (if in subfolder) */}
            {activeSource === 'drive' && folderHistory.length > 1 && (
              <div className="flex items-center gap-1.5 px-3 py-2 border-b text-xs overflow-x-auto" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
                <button
                  onClick={() => navigateToHistoryIndex(folderHistory.length - 2)}
                  className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                >
                  <ArrowLeft size={13} />
                </button>
                <div className="flex items-center gap-1 truncate text-[11px] font-medium" style={{ color: 'var(--text)' }}>
                  {folderHistory.map((item, idx) => (
                    <span key={item.id} className="flex items-center gap-1">
                      {idx > 0 && <span className="opacity-40">/</span>}
                      <button
                        onClick={() => navigateToHistoryIndex(idx)}
                        className={`hover:underline truncate max-w-[90px] cursor-pointer ${idx === folderHistory.length - 1 ? 'font-bold' : 'opacity-70'}`}
                      >
                        {item.name}
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* File List Tree */}
            <div className="flex-1 overflow-y-auto py-2">
              {activeSource === 'drive' ? (
                /* Google Drive Tree */
                driveLoading ? (
                  <div className="p-6 text-center text-xs space-y-2" style={{ color: 'var(--text-muted)' }}>
                    <Loader2 size={18} className="animate-spin mx-auto text-blue-500" />
                    <span>Loading Google Drive...</span>
                  </div>
                ) : filteredDriveFiles.length > 0 ? (
                  <div className="space-y-0.5">
                    {filteredDriveFiles.map((file) => {
                      const isSelected = selectedFile?.id === file.id;
                      return (
                        <div
                          key={file.id}
                          onClick={() => handleDriveItemClick(file)}
                          className={`group flex items-center gap-2.5 px-3 py-1.5 cursor-pointer text-xs transition-colors ${
                            isSelected ? 'font-semibold' : 'hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                          style={{
                            background: isSelected ? 'var(--surface-muted)' : 'transparent',
                            color: 'var(--text)',
                          }}
                        >
                          {getFileIcon(file)}

                          {renamingId === file.id ? (
                            <input
                              autoFocus
                              value={renameValue}
                              onChange={e => setRenameValue(e.target.value)}
                              onBlur={() => commitRename(file)}
                              onKeyDown={e => { if (e.key === 'Enter') commitRename(file); if (e.key === 'Escape') setRenamingId(null); }}
                              onClick={e => e.stopPropagation()}
                              className="flex-1 text-xs px-1 py-0.5 rounded border outline-none"
                              style={{ background: 'var(--input-bg)', borderColor: 'var(--border)' }}
                            />
                          ) : (
                            <span className="flex-1 truncate">{file.name}</span>
                          )}

                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={e => e.stopPropagation()}
                              className="opacity-0 group-hover:opacity-60 hover:!opacity-100 p-0.5"
                              title="Open in Google Drive"
                            >
                              <ExternalLink size={12} />
                            </a>
                          )}

                          <div className="hidden group-hover:flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setRenamingId(file.id);
                                setRenameValue(file.name);
                              }}
                              className="p-1 opacity-60 hover:opacity-100 cursor-pointer"
                              title="Rename"
                            >
                              <Edit2 size={11} />
                            </button>
                            <button
                              onClick={(e) => handleDeleteItem(file, e)}
                              className="p-1 text-red-500 opacity-60 hover:opacity-100 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-6 text-center text-xs space-y-1" style={{ color: 'var(--text-muted)' }}>
                    <FolderOpen size={24} className="mx-auto opacity-30 mb-2" />
                    <p>No files found</p>
                  </div>
                )
              ) : (
                /* Local Files Tree */
                localFolders.map(folder => {
                  const isOpen = openFolders[folder];
                  return (
                    <div key={folder} className="mb-1">
                      <button
                        onClick={() => setOpenFolders(prev => ({ ...prev, [folder]: !prev[folder] }))}
                        className="w-full flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        {isOpen ? <FolderOpen size={14} className="text-amber-500" /> : <Folder size={14} className="text-amber-500" />}
                        <span className="truncate">{folder}</span>
                      </button>

                      {isOpen && localFiles.filter(f => f.folder === folder).map(file => {
                        const isSelected = selectedFile?.id === file.id && selectedFile?.source === 'local';
                        return (
                          <div
                            key={file.id}
                            onClick={() => openLocalFile(file)}
                            className={`group flex items-center gap-2 pl-7 pr-2 py-1.5 cursor-pointer transition-colors text-xs ${
                              isSelected ? 'font-semibold' : 'hover:bg-black/5 dark:hover:bg-white/5'
                            }`}
                            style={{
                              background: isSelected ? 'var(--surface-muted)' : 'transparent',
                              color: 'var(--text)'
                            }}
                          >
                            {getFileIcon(file)}
                            {renamingId === file.id ? (
                              <input
                                autoFocus
                                value={renameValue}
                                onChange={e => setRenameValue(e.target.value)}
                                onBlur={() => commitRename(file)}
                                onKeyDown={e => { if (e.key === 'Enter') commitRename(file); if (e.key === 'Escape') setRenamingId(null); }}
                                onClick={e => e.stopPropagation()}
                                className="flex-1 text-xs px-1 py-0.5 rounded border outline-none"
                                style={{ background: 'var(--input-bg)', borderColor: 'var(--border)' }}
                              />
                            ) : (
                              <span className="flex-1 truncate">{file.name}</span>
                            )}
                            <div className="hidden group-hover:flex gap-1">
                              <button onClick={(e) => { e.stopPropagation(); setRenamingId(file.id); setRenameValue(file.name); }} className="text-xs opacity-60 hover:opacity-100 p-1 cursor-pointer" title="Rename"><Edit2 size={11} /></button>
                              <button onClick={(e) => handleDeleteItem(file, e)} className="text-xs opacity-60 hover:opacity-100 p-1 text-red-500 cursor-pointer" title="Delete"><Trash2 size={11} /></button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            {/* Sidebar Bottom Sync Status */}
            {activeSource === 'drive' && isAuthenticatedGoogle && (
              <div className="p-3 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
                <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                  <CheckCircle2 size={13} />
                  <span>Google Drive Synced</span>
                </span>
                <button
                  onClick={() => fetchDriveFiles(currentFolderId)}
                  className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  title="Refresh Drive"
                >
                  <RefreshCw size={13} className={driveLoading ? 'animate-spin' : ''} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Drag Handle */}
        {sidebarVisible && (
          <div
            onMouseDown={onDragStart}
            className="w-1 shrink-0 cursor-col-resize hover:bg-neutral-400 transition-colors"
            style={{ background: 'var(--border)' }}
          />
        )}

        {/* Main Editor / Preview Area */}
        <div className="flex-1 flex flex-col overflow-hidden" style={{ background: 'var(--surface)' }}>
          {selectedFile ? (
            <>
              {/* Editor Topbar */}
              <div
                className="flex items-center justify-between px-4 py-2 border-b shrink-0 text-sm"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
              >
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSidebarVisible(v => !v)}
                    className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    title="Toggle sidebar"
                  >
                    <PanelLeft size={16} />
                  </button>
                  <span className="font-semibold text-xs" style={{ color: 'var(--text)' }}>
                    {selectedFile.name}
                  </span>
                  {selectedFile.source === 'drive' && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center gap-1">
                      <Cloud size={10} />
                      <span>Drive</span>
                    </span>
                  )}
                  {isDirty && <span className="w-2 h-2 rounded-full bg-amber-400" title="Unsaved changes" />}
                </div>

                <div className="flex items-center gap-2.5">
                  {selectedFile.webContentLink && (
                    <a
                      href={selectedFile.webContentLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs px-2.5 py-1 rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-1 transition-colors"
                      style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                      title="Download file"
                    >
                      <Download size={11} />
                      <span>Download</span>
                    </a>
                  )}

                  {selectedFile.webViewLink && (
                    <a
                      href={selectedFile.webViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs px-2.5 py-1 rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-1 transition-colors"
                      style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                    >
                      <span>Open in Drive</span>
                      <ExternalLink size={11} />
                    </a>
                  )}

                  {previewType === 'editor' && (
                    <>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {getLanguage(selectedFile.name)}
                      </span>
                      {saved && <span className="text-xs text-emerald-500 font-medium">✓ Saved</span>}
                      <button
                        onClick={saveFile}
                        disabled={!isDirty}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg shadow-xs transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1.5"
                        style={{ background: 'var(--text)', color: 'var(--bg)' }}
                      >
                        <Save size={12} />
                        <span>Save (Ctrl+S)</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Editor / PDF Viewer / Preview Body */}
              {isContentLoading ? (
                <div className="flex-1 flex flex-col items-center justify-center space-y-2" style={{ color: 'var(--text-muted)' }}>
                  <Loader2 size={24} className="animate-spin text-blue-500" />
                  <p className="text-xs">Loading file from Google Drive...</p>
                </div>
              ) : previewType === 'pdf_iframe' ? (
                /* PDF Interactive Viewer via Google Drive Preview Embed */
                <div className="flex-1 w-full h-full relative" style={{ background: '#2d3032' }}>
                  <iframe
                    src={`https://drive.google.com/file/d/${selectedFile.id}/preview`}
                    className="w-full h-full border-0"
                    allow="autoplay"
                    title={selectedFile.name}
                  />
                </div>
              ) : previewType === 'doc_iframe' ? (
                /* Google Docs / Sheets / Slides Viewer */
                <div className="flex-1 w-full h-full relative">
                  <iframe
                    src={`https://drive.google.com/file/d/${selectedFile.id}/preview`}
                    className="w-full h-full border-0"
                    allow="autoplay"
                    title={selectedFile.name}
                  />
                </div>
              ) : previewType === 'binary' ? (
                /* Rich File Card for other Binary Files */
                <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-4 text-center">
                  <div className="p-4 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    {getFileIcon(selectedFile)}
                  </div>
                  <div>
                    <h3 className="font-bold text-base" style={{ color: 'var(--text)' }}>
                      {selectedFile.name}
                    </h3>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                      {selectedFile.mimeType || 'Document / Binary File'}
                      {selectedFile.size && ` · ${(selectedFile.size / 1024).toFixed(1)} KB`}
                    </p>
                  </div>
                  {selectedFile.webViewLink && (
                    <a
                      href={selectedFile.webViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2 rounded-xl text-xs font-bold shadow-xs hover:opacity-90 flex items-center gap-2 cursor-pointer"
                      style={{ background: 'var(--text)', color: 'var(--bg)' }}
                    >
                      <span>Open in Google Drive</span>
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              ) : (
                /* Code / Text Editor Body */
                <div className="flex flex-1 overflow-hidden font-mono text-sm" style={{ background: '#1e1e1e' }}>
                  {/* Line numbers */}
                  <div
                    ref={lineRef}
                    className="select-none overflow-hidden shrink-0 pt-4 pb-4 text-right pr-3"
                    style={{
                      width: '48px',
                      background: '#1a1a1a',
                      color: '#555',
                      lineHeight: '1.6rem',
                      fontSize: '0.8rem',
                    }}
                  >
                    {Array.from({ length: lineCount }, (_, i) => (
                      <div key={i + 1}>{i + 1}</div>
                    ))}
                  </div>

                  {/* Textarea code editor */}
                  <textarea
                    ref={textareaRef}
                    value={editorContent}
                    onChange={(e) => {
                      setEditorContent(e.target.value);
                      setIsDirty(true);
                    }}
                    onScroll={handleScroll}
                    spellCheck={false}
                    className="flex-1 h-full p-4 resize-none outline-none border-none overflow-y-auto"
                    style={{
                      background: 'transparent',
                      color: '#d4d4d4',
                      lineHeight: '1.6rem',
                      fontSize: '0.8rem',
                      fontFamily: 'Consolas, Monaco, "Courier New", monospace',
                      whiteSpace: 'pre',
                      overflowWrap: 'normal',
                      overflowX: 'auto',
                    }}
                  />
                </div>
              )}

              {/* Status bar */}
              <div className="flex items-center gap-4 px-4 py-1 text-xs border-t shrink-0" style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)', borderColor: 'var(--border)' }}>
                <span>{selectedFile.source === 'drive' ? 'Google Drive' : selectedFile.folder} / {selectedFile.name}</span>
                {previewType === 'editor' && <span className="ml-auto">{lineCount} lines</span>}
                {previewType !== 'editor' && selectedFile.size && <span className="ml-auto">{(selectedFile.size / 1024).toFixed(1)} KB</span>}
                <span>UTF-8</span>
                <span>{getLanguage(selectedFile.name)}</span>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-3" style={{ color: 'var(--text-muted)' }}>
              <button
                onClick={() => setSidebarVisible(v => !v)}
                className="p-2 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
                title="Show sidebar"
              >
                <PanelLeft size={20} />
              </button>
              <FolderOpen size={48} className="opacity-30" />
              <p className="text-sm">Select a file from Google Drive or Local Workspace</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
