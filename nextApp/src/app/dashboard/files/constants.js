import {
  Folder,
  FileCode,
  FileText,
  FileSpreadsheet,
  FileImage,
  File
} from 'lucide-react';

export const STORAGE_KEY = 'expenso_files';

export const DEFAULT_LOCAL_FILES = [
  { id: 1, name: 'notes.txt', folder: 'Personal', content: 'My personal notes in Expenso...' },
  { id: 2, name: 'todo.md', folder: 'Personal', content: '# Todo List\n- [ ] Review budget\n- [ ] Plan weekly meals\n- [ ] Update files' },
  { id: 3, name: 'app.js', folder: 'Projects', content: 'console.log("Welcome to Expenso File Manager");' },
  { id: 4, name: 'theme.css', folder: 'Projects', content: ':root {\n  --primary: #2563eb;\n  --background: #ffffff;\n}' },
];

export const getFileIcon = (file) => {
  const mime = file.mimeType || '';
  const name = file.name || '';
  const ext = name.split('.').pop().toLowerCase();

  if (file.isFolder || mime === 'application/vnd.google-apps.folder') {
    return <Folder size={16} className="shrink-0 text-amber-500" />;
  }
  if (mime.includes('spreadsheet') || ['csv', 'xlsx', 'xls'].includes(ext)) {
    return <FileSpreadsheet size={16} className="shrink-0 text-emerald-500" />;
  }
  if (mime.includes('image') || ['png', 'jpg', 'jpeg', 'webp', 'svg'].includes(ext)) {
    return <FileImage size={16} className="shrink-0 text-purple-500" />;
  }
  if (['js', 'jsx', 'ts', 'tsx', 'html', 'css', 'json', 'py', 'java', 'c', 'cpp'].includes(ext)) {
    return <FileCode size={16} className="shrink-0 text-blue-500" />;
  }
  if (mime.includes('pdf') || ext === 'pdf') {
    return <FileText size={16} className="shrink-0 text-red-500" />;
  }
  return <FileText size={16} className="shrink-0 text-gray-400" />;
};

export const getLanguageBadge = (filename) => {
  const ext = (filename || '').split('.').pop().toLowerCase();
  const map = {
    js: 'JavaScript',
    jsx: 'React JSX',
    ts: 'TypeScript',
    tsx: 'React TSX',
    html: 'HTML5',
    css: 'CSS3',
    json: 'JSON',
    md: 'Markdown',
    py: 'Python',
    txt: 'Plain Text',
    pdf: 'PDF Document',
  };
  return map[ext] || (ext ? ext.toUpperCase() : 'Text');
};
