'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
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
  Save
} from 'lucide-react';

const STORAGE_KEY = 'expenso_files';

const DEFAULT_FILES = [
    { id: 1, name: 'notes.txt', folder: 'Personal', content: 'My personal notes...' },
    { id: 2, name: 'todo.md', folder: 'Personal', content: '# Todo\n- [ ] Task 1\n- [ ] Task 2' },
    { id: 3, name: 'index.js', folder: 'Projects', content: 'console.log("Hello World");' },
    { id: 4, name: 'style.css', folder: 'Projects', content: 'body {\n  margin: 0;\n  padding: 0;\n}' },
];

const getFileIcon = (name) => {
    const ext = name.split('.').pop().toLowerCase();
    if (['js', 'jsx', 'ts', 'tsx', 'html', 'css', 'json', 'py'].includes(ext)) {
        return <FileCode size={14} className="shrink-0 text-blue-500" />;
    }
    return <FileText size={14} className="shrink-0 opacity-70" />;
};

const getLanguage = (name) => {
    const ext = name.split('.').pop().toLowerCase();
    const map = { js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript', css: 'css', html: 'html', md: 'markdown', json: 'json', py: 'python' };
    return map[ext] || 'plaintext';
};

export default function FileManager() {
    const [files, setFiles] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [editorContent, setEditorContent] = useState('');
    const [isDirty, setIsDirty] = useState(false);
    const [openFolders, setOpenFolders] = useState({});
    const [newFileName, setNewFileName] = useState('');
    const [newFileFolder, setNewFileFolder] = useState('');
    const [showNewFile, setShowNewFile] = useState(false);
    const [showNewFolder, setShowNewFolder] = useState(false);
    const [renaming, setRenaming] = useState(null);
    const [renameValue, setRenameValue] = useState('');
    const [saved, setSaved] = useState(false);

    // Resizable sidebar
    const [sidebarWidth, setSidebarWidth] = useState(240);
    const [sidebarVisible, setSidebarVisible] = useState(true);
    const isDragging = useRef(false);
    const dragStartX = useRef(0);
    const dragStartWidth = useRef(0);

    const textareaRef = useRef(null);
    const lineRef = useRef(null);

    // Load from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                setFiles(parsed);
                // Open all folders by default
                const folders = [...new Set(parsed.map(f => f.folder))];
                const initialOpen = {};
                folders.forEach(f => { initialOpen[f] = true; });
                setOpenFolders(initialOpen);
                if (parsed.length > 0) openFile(parsed[0]);
            } else {
                setFiles(DEFAULT_FILES);
                setOpenFolders({ Personal: true, Projects: true });
                openFile(DEFAULT_FILES[0]);
            }
        } catch (e) {
            setFiles(DEFAULT_FILES);
            setOpenFolders({ Personal: true, Projects: true });
            openFile(DEFAULT_FILES[0]);
        }
    }, []);

    // Save to localStorage whenever files change
    const persistFiles = (newFiles) => {
        setFiles(newFiles);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(newFiles));
        } catch (e) {
            console.error('Failed to persist files', e);
        }
    };

    const openFile = (file) => {
        setSelectedFile(file);
        setEditorContent(file.content);
        setIsDirty(false);
        setSaved(false);
    };

    const saveFile = () => {
        if (!selectedFile) return;
        const updated = files.map(f => f.id === selectedFile.id ? { ...f, content: editorContent } : f);
        persistFiles(updated);
        setSelectedFile(prev => ({ ...prev, content: editorContent }));
        setIsDirty(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    // Ctrl+S shortcut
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

    // Resizing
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
            const next = Math.min(480, Math.max(160, dragStartWidth.current + delta));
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

    // Sync scroll between line numbers and textarea
    const handleScroll = (e) => {
        if (lineRef.current) {
            lineRef.current.scrollTop = e.target.scrollTop;
        }
    };

    // Tab key in textarea
    const handleTextareaKeyDown = (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = e.target.selectionStart;
            const end = e.target.selectionEnd;
            const newContent = editorContent.substring(0, start) + '  ' + editorContent.substring(end);
            setEditorContent(newContent);
            setIsDirty(true);
            setTimeout(() => {
                if (textareaRef.current) {
                    textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
                }
            }, 0);
        }
    };

    // File / Folder actions
    const createFile = () => {
        const name = newFileName.trim();
        if (!name) return;
        const folder = newFileFolder.trim() || 'General';
        const newFile = {
            id: Date.now(),
            name,
            folder,
            content: '',
        };
        const updated = [...files, newFile];
        persistFiles(updated);
        setOpenFolders(prev => ({ ...prev, [folder]: true }));
        setNewFileName('');
        setNewFileFolder('');
        setShowNewFile(false);
        openFile(newFile);
    };

    const createFolder = () => {
        const folder = newFolderName.trim();
        if (!folder) return;
        setOpenFolders(prev => ({ ...prev, [folder]: true }));
        setNewFolderName('');
        setShowNewFolder(false);
    };

    const deleteFile = (id, e) => {
        e.stopPropagation();
        const updated = files.filter(f => f.id !== id);
        persistFiles(updated);
        if (selectedFile?.id === id) {
            const remaining = updated[0] || null;
            if (remaining) openFile(remaining);
            else {
                setSelectedFile(null);
                setEditorContent('');
            }
        }
    };

    const startRename = (file, e) => {
        e.stopPropagation();
        setRenaming(file.id);
        setRenameValue(file.name);
    };

    const commitRename = (id) => {
        if (!renameValue.trim()) { setRenaming(null); return; }
        const updated = files.map(f => f.id === id ? { ...f, name: renameValue.trim() } : f);
        persistFiles(updated);
        if (selectedFile?.id === id) {
            setSelectedFile(prev => ({ ...prev, name: renameValue.trim() }));
        }
        setRenaming(null);
    };

    const lineCount = (editorContent.match(/\n/g) || []).length + 1;
    const folders = [...new Set(files.map(f => f.folder))];

    return (
        <div className="flex flex-col h-screen" style={{ background: 'var(--bg)' }}>
            {/* Header */}
            <div>
                <PageHeader title="File Manager">
                    <div className="flex gap-2">
                        <button
                            onClick={() => { setShowNewFolder(true); setShowNewFile(false); }}
                            className="px-3 py-1.5 text-sm rounded-lg border transition-colors hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-1.5 cursor-pointer"
                            style={{ borderColor: 'var(--border)' }}
                        >
                            <Plus size={14} />
                            <span>Folder</span>
                        </button>
                        <button
                            onClick={() => { setShowNewFile(true); setShowNewFolder(false); }}
                            className="px-3 py-1.5 text-sm font-semibold rounded-lg transition-all hover:opacity-90 shadow-xs cursor-pointer flex items-center gap-1.5"
                            style={{ background: 'var(--text)', color: 'var(--bg)' }}
                        >
                            <Plus size={14} />
                            <span>New File</span>
                        </button>
                    </div>
                </PageHeader>
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Sidebar — file tree */}
                {sidebarVisible && (
                    <div className="shrink-0 border-r overflow-y-auto" style={{ width: sidebarWidth, background: 'var(--surface)', borderColor: 'var(--border)' }}>

                        {/* New file form */}
                        {showNewFile && (
                            <div className="p-3 border-b" style={{ borderColor: 'var(--border)' }}>
                                <input
                                    autoFocus
                                    placeholder="File name (e.g. app.js)"
                                    value={newFileName}
                                    onChange={e => setNewFileName(e.target.value)}
                                    className="w-full text-xs px-2 py-1.5 rounded border mb-1.5 outline-none"
                                    style={{ background: 'var(--input-bg)', borderColor: 'var(--border)' }}
                                />
                                <input
                                    placeholder="Folder name"
                                    value={newFileFolder}
                                    onChange={e => setNewFileFolder(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && createFile()}
                                    className="w-full text-xs px-2 py-1.5 rounded border mb-2 outline-none"
                                    style={{ background: 'var(--input-bg)', borderColor: 'var(--border)' }}
                                />
                                <div className="flex gap-1.5">
                                    <button onClick={createFile} className="flex-1 text-xs py-1 rounded font-medium shadow-xs transition-opacity hover:opacity-90 cursor-pointer" style={{ background: 'var(--text)', color: 'var(--bg)' }}>Create</button>
                                    <button onClick={() => setShowNewFile(false)} className="flex-1 text-xs py-1 rounded border hover:bg-black/5 dark:hover:bg-white/10" style={{ borderColor: 'var(--border)' }}>Cancel</button>
                                </div>
                            </div>
                        )}

                        {/* New folder form */}
                        {showNewFolder && (
                            <div className="p-3 border-b" style={{ borderColor: 'var(--border)' }}>
                                <input
                                    autoFocus
                                    placeholder="Folder name"
                                    value={newFolderName}
                                    onChange={e => setNewFolderName(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && createFolder()}
                                    className="w-full text-xs px-2 py-1.5 rounded border mb-2 outline-none"
                                    style={{ background: 'var(--input-bg)', borderColor: 'var(--border)' }}
                                />
                                <div className="flex gap-1.5">
                                    <button onClick={createFolder} className="flex-1 text-xs py-1 rounded font-medium shadow-xs transition-opacity hover:opacity-90 cursor-pointer" style={{ background: 'var(--text)', color: 'var(--bg)' }}>Create</button>
                                    <button onClick={() => setShowNewFolder(false)} className="flex-1 text-xs py-1 rounded border hover:bg-black/5 dark:hover:bg-white/10" style={{ borderColor: 'var(--border)' }}>Cancel</button>
                                </div>
                            </div>
                        )}

                        {/* Folder tree */}
                        <div className="py-2">
                          {folders.map(folder => {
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
                                    {isOpen && files.filter(f => f.folder === folder).map(file => {
                                        const isSelected = selectedFile?.id === file.id;
                                        return (
                                          <div
                                              key={file.id}
                                              onClick={() => openFile(file)}
                                              className={`group flex items-center gap-2 pl-7 pr-2 py-1.5 cursor-pointer transition-colors text-sm ${
                                                isSelected ? 'font-semibold' : 'hover:bg-black/5 dark:hover:bg-white/5'
                                              }`}
                                              style={{
                                                  background: isSelected ? 'var(--surface-muted)' : 'transparent',
                                                  color: 'var(--text)'
                                              }}
                                          >
                                              {getFileIcon(file.name)}
                                              {renaming === file.id ? (
                                                  <input
                                                      autoFocus
                                                      value={renameValue}
                                                      onChange={e => setRenameValue(e.target.value)}
                                                      onBlur={() => commitRename(file.id)}
                                                      onKeyDown={e => { if (e.key === 'Enter') commitRename(file.id); if (e.key === 'Escape') setRenaming(null); }}
                                                      onClick={e => e.stopPropagation()}
                                                      className="flex-1 text-xs px-1 py-0.5 rounded border outline-none"
                                                      style={{ background: 'var(--input-bg)', borderColor: 'var(--border)' }}
                                                  />
                                              ) : (
                                                  <span className="flex-1 truncate text-xs">{file.name}</span>
                                              )}
                                              <div className="hidden group-hover:flex gap-1">
                                                  <button onClick={e => startRename(file, e)} className="text-xs opacity-60 hover:opacity-100 p-1" title="Rename"><Edit2 size={12} /></button>
                                                  <button onClick={e => deleteFile(file.id, e)} className="text-xs opacity-60 hover:opacity-100 p-1 text-red-500" title="Delete"><Trash2 size={12} /></button>
                                              </div>
                                          </div>
                                        );
                                    })}
                                </div>
                              );
                          })}
                        </div>
                    </div>
                )}

                {/* Drag handle */}
                {sidebarVisible && (
                    <div
                        onMouseDown={onDragStart}
                        className="w-1 shrink-0 cursor-col-resize hover:bg-neutral-400 transition-colors"
                        style={{ background: 'var(--border)' }}
                    />
                )}

                {/* Editor Area */}
                <div className="flex-1 flex flex-col overflow-hidden" style={{ background: 'var(--surface)' }}>
                    {selectedFile ? (
                        <>
                            {/* Editor topbar */}
                            <div
                                className="flex items-center justify-between px-4 py-2 border-b shrink-0 text-sm"
                                style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
                            >
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setSidebarVisible(v => !v)}
                                        className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                                        title="Toggle sidebar"
                                    >
                                        <PanelLeft size={16} />
                                    </button>
                                    <span className="font-semibold text-xs" style={{ color: 'var(--text)' }}>{selectedFile.name}</span>
                                    {isDirty && <span className="w-2 h-2 rounded-full bg-amber-400" title="Unsaved changes" />}
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{getLanguage(selectedFile.name)}</span>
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
                                </div>
                            </div>

                            {/* Editor body */}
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
                                    onKeyDown={handleTextareaKeyDown}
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

                            {/* Status bar */}
                            <div className="flex items-center gap-4 px-4 py-1 text-xs border-t shrink-0" style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)', borderColor: 'var(--border)' }}>
                                <span>{selectedFile.folder} / {selectedFile.name}</span>
                                <span className="ml-auto">{lineCount} lines</span>
                                <span>UTF-8</span>
                                <span>{getLanguage(selectedFile.name)}</span>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center" style={{ color: 'var(--text-muted)' }}>
                            <button
                                onClick={() => setSidebarVisible(v => !v)}
                                className="mb-4 p-2 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                                title="Show sidebar"
                            >
                                <PanelLeft size={20} />
                            </button>
                            <FolderOpen size={48} className="mb-3 opacity-40" />
                            <p className="text-sm">Select a file to start editing</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
