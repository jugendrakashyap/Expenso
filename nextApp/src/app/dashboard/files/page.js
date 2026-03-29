'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import PageHeader from '@/components/PageHeader';

const STORAGE_KEY = 'expenso_files';

const DEFAULT_FILES = [
    { id: 1, name: 'notes.txt', folder: 'Personal', content: 'My personal notes...' },
    { id: 2, name: 'todo.md', folder: 'Personal', content: '# Todo\n- [ ] Task 1\n- [ ] Task 2' },
    { id: 3, name: 'index.js', folder: 'Projects', content: 'console.log("Hello World");' },
    { id: 4, name: 'style.css', folder: 'Projects', content: 'body {\n  margin: 0;\n  padding: 0;\n}' },
];

const FILE_ICONS = {
    js: '🟨', jsx: '🟦', ts: '🔷', tsx: '🔷',
    css: '🎨', html: '🌐', md: '📝', txt: '📄',
    json: '📋', py: '🐍', default: '📄',
};

const getIcon = (name) => {
    const ext = name.split('.').pop().toLowerCase();
    return FILE_ICONS[ext] || FILE_ICONS.default;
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
    const [newFolderName, setNewFolderName] = useState('');
    const [renaming, setRenaming] = useState(null);
    const [renameValue, setRenameValue] = useState('');
    const [saved, setSaved] = useState(false);
    const [lineCount, setLineCount] = useState(1);
    const [sidebarWidth, setSidebarWidth] = useState(240);
    const [sidebarVisible, setSidebarVisible] = useState(true);
    const isDragging = useRef(false);
    const dragStartX = useRef(0);
    const dragStartWidth = useRef(0);
    const editorRef = useRef(null);
    const lineRef = useRef(null);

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

    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        const data = stored ? JSON.parse(stored) : DEFAULT_FILES;
        setFiles(data);
        const folders = {};
        data.forEach(f => { folders[f.folder] = true; });
        setOpenFolders(folders);
        if (data.length > 0) openFile(data[0]);
    }, []);

    const persist = (updated) => {
        setFiles(updated);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    };

    const openFile = (file) => {
        setSelectedFile(file);
        setEditorContent(file.content);
        setIsDirty(false);
        setLineCount(file.content.split('\n').length);
    };

    const handleEditorChange = (e) => {
        const val = e.target.value;
        setEditorContent(val);
        setIsDirty(true);
        setLineCount(val.split('\n').length);
        if (lineRef.current && editorRef.current) {
            lineRef.current.scrollTop = editorRef.current.scrollTop;
        }
    };

    const handleScroll = () => {
        if (lineRef.current && editorRef.current) {
            lineRef.current.scrollTop = editorRef.current.scrollTop;
        }
    };

    const saveFile = () => {
        if (!selectedFile) return;
        const updated = files.map(f => f.id === selectedFile.id ? { ...f, content: editorContent } : f);
        persist(updated);
        setSelectedFile(prev => ({ ...prev, content: editorContent }));
        setIsDirty(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
    };

    const handleKeyDown = (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            saveFile();
        }
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = e.target.selectionStart;
            const end = e.target.selectionEnd;
            const val = editorContent.substring(0, start) + '  ' + editorContent.substring(end);
            setEditorContent(val);
            setIsDirty(true);
            setTimeout(() => { e.target.selectionStart = e.target.selectionEnd = start + 2; }, 0);
        }
    };

    const createFile = () => {
        if (!newFileName.trim() || !newFileFolder.trim()) return;
        const newFile = { id: Date.now(), name: newFileName.trim(), folder: newFileFolder.trim(), content: '' };
        const updated = [...files, newFile];
        persist(updated);
        setOpenFolders(prev => ({ ...prev, [newFile.folder]: true }));
        setNewFileName('');
        setNewFileFolder('');
        setShowNewFile(false);
        openFile(newFile);
    };

    const createFolder = () => {
        if (!newFolderName.trim()) return;
        setOpenFolders(prev => ({ ...prev, [newFolderName.trim()]: true }));
        setNewFolderName('');
        setShowNewFolder(false);
    };

    const deleteFile = (id, e) => {
        e.stopPropagation();
        const updated = files.filter(f => f.id !== id);
        persist(updated);
        if (selectedFile?.id === id) {
            setSelectedFile(updated[0] || null);
            setEditorContent(updated[0]?.content || '');
            setIsDirty(false);
        }
    };

    const startRename = (file, e) => {
        e.stopPropagation();
        setRenaming(file.id);
        setRenameValue(file.name);
    };

    const commitRename = (id) => {
        if (!renameValue.trim()) return setRenaming(null);
        const updated = files.map(f => f.id === id ? { ...f, name: renameValue.trim() } : f);
        persist(updated);
        if (selectedFile?.id === id) setSelectedFile(prev => ({ ...prev, name: renameValue.trim() }));
        setRenaming(null);
    };

    const folders = [...new Set(files.map(f => f.folder))];

    return (
        <div className="flex flex-col h-screen" style={{ background: 'var(--bg)' }}>
            {/* Header */}
            <div className="border-b h-16 px-6 flex items-center justify-between shrink-0" style={{ borderColor: 'var(--border)' }}>
                <PageHeader title="File Manager 📂" />
                <div className="flex gap-2">
                    <button
                        onClick={() => { setShowNewFolder(true); setShowNewFile(false); }}
                        className="px-3 py-1.5 text-sm rounded-lg border transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                        style={{ borderColor: 'var(--border)' }}
                    >+ Folder</button>
                    <button
                        onClick={() => { setShowNewFile(true); setShowNewFolder(false); }}
                        className="px-3 py-1.5 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                    >+ New File</button>
                </div>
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
                                    <button onClick={createFile} className="flex-1 text-xs py-1 bg-blue-600 text-white rounded hover:bg-blue-700">Create</button>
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
                                    <button onClick={createFolder} className="flex-1 text-xs py-1 bg-blue-600 text-white rounded hover:bg-blue-700">Create</button>
                                    <button onClick={() => setShowNewFolder(false)} className="flex-1 text-xs py-1 rounded border hover:bg-black/5 dark:hover:bg-white/10" style={{ borderColor: 'var(--border)' }}>Cancel</button>
                                </div>
                            </div>
                        )}

                        {/* Folder tree */}
                        {folders.map(folder => (
                            <div key={folder}>
                                <button
                                    onClick={() => setOpenFolders(prev => ({ ...prev, [folder]: !prev[folder] }))}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                                    style={{ color: 'var(--text-muted)' }}
                                >
                                    <span>{openFolders[folder] ? '▾' : '▸'}</span>
                                    <span>📁 {folder}</span>
                                </button>
                                {openFolders[folder] && files.filter(f => f.folder === folder).map(file => (
                                    <div
                                        key={file.id}
                                        onClick={() => openFile(file)}
                                        className="group flex items-center gap-2 pl-6 pr-2 py-1.5 cursor-pointer transition-colors text-sm"
                                        style={{
                                            background: selectedFile?.id === file.id ? 'rgba(37,99,235,0.1)' : 'transparent',
                                            borderLeft: selectedFile?.id === file.id ? '3px solid #2563eb' : '3px solid transparent',
                                        }}
                                        onMouseEnter={e => { if (selectedFile?.id !== file.id) e.currentTarget.style.background = 'var(--surface-muted)'; }}
                                        onMouseLeave={e => { if (selectedFile?.id !== file.id) e.currentTarget.style.background = 'transparent'; }}
                                    >
                                        <span className="text-base">{getIcon(file.name)}</span>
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
                                            <button onClick={e => startRename(file, e)} className="text-xs opacity-60 hover:opacity-100 px-1" title="Rename">✏️</button>
                                            <button onClick={e => deleteFile(file.id, e)} className="text-xs opacity-60 hover:opacity-100 px-1" title="Delete">🗑️</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                )}

                {/* Drag handle */}
                {sidebarVisible && (
                    <div
                        onMouseDown={onDragStart}
                        className="w-1 shrink-0 cursor-col-resize hover:bg-blue-500 transition-colors"
                        style={{ background: 'var(--border)' }}
                    />
                )}

                {/* Editor panel */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    {selectedFile ? (
                        <>
                            {/* Editor toolbar */}
                            <div className="flex items-center justify-between px-4 py-2 border-b shrink-0" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setSidebarVisible(v => !v)}
                                        title={sidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
                                        className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors mr-1"
                                        style={{ color: 'var(--text-muted)' }}
                                    >
                                        {sidebarVisible
                                            ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" /><line x1="9" y1="3" x2="9" y2="21" /></svg>
                                            : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" /><line x1="9" y1="3" x2="9" y2="21" /><polyline points="13 8 17 12 13 16" /></svg>
                                        }
                                    </button>
                                    <span className="text-base">{getIcon(selectedFile.name)}</span>
                                    <span className="text-sm font-medium">{selectedFile.name}</span>
                                    {isDirty && <span className="w-2 h-2 rounded-full bg-amber-400" title="Unsaved changes" />}
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{getLanguage(selectedFile.name)}</span>
                                    {saved && <span className="text-xs text-green-500 font-medium">✓ Saved</span>}
                                    <button
                                        onClick={saveFile}
                                        disabled={!isDirty}
                                        className="px-3 py-1.5 text-xs rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                    >
                                        Save (Ctrl+S)
                                    </button>
                                </div>
                            </div>

                            {/* Editor body */}
                            <div className="flex flex-1 overflow-hidden font-mono text-sm" style={{ background: '#1e1e1e' }}>
                                {/* Line numbers */}
                                <div
                                    ref={lineRef}
                                    className="select-none overflow-hidden shrink-0 pt-4 pb-4 text-right pr-3"
                                    style={{ width: '48px', background: '#1e1e1e', color: '#4a4a4a', lineHeight: '1.6rem', fontSize: '13px', overflowY: 'hidden' }}
                                >
                                    {Array.from({ length: lineCount }, (_, i) => (
                                        <div key={i + 1}>{i + 1}</div>
                                    ))}
                                </div>
                                {/* Textarea */}
                                <textarea
                                    ref={editorRef}
                                    value={editorContent}
                                    onChange={handleEditorChange}
                                    onKeyDown={handleKeyDown}
                                    onScroll={handleScroll}
                                    spellCheck={false}
                                    className="flex-1 resize-none outline-none p-4 pl-2"
                                    style={{
                                        background: '#1e1e1e',
                                        color: '#d4d4d4',
                                        lineHeight: '1.6rem',
                                        fontSize: '13px',
                                        caretColor: '#fff',
                                        fontFamily: "'Fira Code', 'Cascadia Code', 'Consolas', monospace",
                                    }}
                                />
                            </div>

                            {/* Status bar */}
                            <div className="flex items-center gap-4 px-4 py-1 text-xs border-t shrink-0" style={{ background: '#007acc', color: '#fff', borderColor: 'var(--border)' }}>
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
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" /><line x1="9" y1="3" x2="9" y2="21" /><polyline points="13 8 17 12 13 16" /></svg>
                            </button>
                            <div className="text-5xl mb-3">📂</div>
                            <p className="text-sm">Select a file to start editing</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
