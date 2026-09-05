'use client';

import React, { useState, useEffect, useMemo } from 'react';
import PageHeader from '@/components/PageHeader';
import {
  FolderGit2,
  Search,
  Star,
  GitFork,
  AlertCircle,
  ExternalLink,
  Code2,
  FileText,
  Folder,
  File,
  ChevronRight,
  RefreshCw,
  Settings,
  X,
  Check,
  Copy,
  Lock,
  Globe,
  ArrowLeft,
  Eye,
  Flame,
  Zap,
  GitCommit
} from 'lucide-react';

export default function ReposPage() {
  // State
  const [loading, setLoading] = useState(true);
  const [repos, setRepos] = useState([]);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('ALL');
  const [sortBy, setSortBy] = useState('updated');

  // Streak State
  const [streakData, setStreakData] = useState(null);
  const [loadingStreak, setLoadingStreak] = useState(false);

  // Config State
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [githubUsername, setGithubUsername] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [hasToken, setHasToken] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configSuccessMsg, setConfigSuccessMsg] = useState('');

  // Inspector Modal State
  const [inspectRepo, setInspectRepo] = useState(null);
  const [inspectTab, setInspectTab] = useState('readme');
  const [loadingInspect, setLoadingInspect] = useState(false);
  const [readmeText, setReadmeText] = useState('');
  
  // File Explorer State
  const [currentPath, setCurrentPath] = useState('');
  const [directoryItems, setDirectoryItems] = useState([]);
  const [loadingDirectory, setLoadingDirectory] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Load configuration from local backend or localStorage
  const fetchConfig = async () => {
    let localUsername = typeof window !== 'undefined' ? localStorage.getItem('expenso_github_username') : '';
    let localToken = typeof window !== 'undefined' ? localStorage.getItem('expenso_github_token') : '';

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/github/config`, { headers });
      if (res.ok) {
        const data = await res.json();
        const username = data.githubUsername || localUsername || '';
        setGithubUsername(username);
        setHasToken(data.hasToken || !!localToken);
        if (data.githubUsername) localStorage.setItem('expenso_github_username', data.githubUsername);
        return { githubUsername: username, hasToken: data.hasToken || !!localToken };
      }
    } catch (e) {
      console.warn("Backend unavailable, using localStorage config fallback...");
    }

    setGithubUsername(localUsername || '');
    setHasToken(!!localToken);
    return { githubUsername: localUsername, hasToken: !!localToken };
  };

  const fetchStreak = async (userToFetch) => {
    if (!userToFetch) return;
    setLoadingStreak(true);
    const savedToken = typeof window !== 'undefined' ? localStorage.getItem('expenso_github_token') : '';

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/github/activity?username=${encodeURIComponent(userToFetch)}`, { headers });
      if (res.ok) {
        const json = await res.json();
        setStreakData(json);
        setLoadingStreak(false);
        return;
      }
    } catch (e) {}

    // Fallback direct api.github.com
    try {
      const ghHeaders = { Accept: 'application/vnd.github+json' };
      if (savedToken) ghHeaders.Authorization = `Bearer ${savedToken}`;
      let ghRes = await fetch(`https://api.github.com/users/${encodeURIComponent(userToFetch)}/events/public?per_page=100`, { headers: ghHeaders });
      if (!ghRes.ok && savedToken) {
        ghRes = await fetch(`https://api.github.com/users/${encodeURIComponent(userToFetch)}/events/public?per_page=100`, {
          headers: { Accept: 'application/vnd.github+json' }
        });
      }
      if (ghRes.ok) {
        const events = await ghRes.json();
        const commitCountsByDate = {};
        let totalCommits = 0;

        if (Array.isArray(events)) {
          events.forEach(ev => {
            if (ev.created_at) {
              const dateStr = ev.created_at.split('T')[0];
              let numCommits = 1;
              if (ev.type === 'PushEvent') {
                numCommits = ev.payload?.commits?.length || ev.payload?.size || ev.payload?.distinct_size || 1;
              }
              commitCountsByDate[dateStr] = (commitCountsByDate[dateStr] || 0) + numCommits;
              totalCommits += numCommits;
            }
          });
        }

        // If savedToken is present, scan user's repositories (including private repos like Learning)
        if (savedToken) {
          try {
            const reposRes = await fetch('https://api.github.com/user/repos?sort=pushed&per_page=20&visibility=all', { headers: ghHeaders });
            if (reposRes.ok) {
              const repos = await reposRes.json();
              const thirtyDaysAgo = new Date();
              thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

              for (const repo of repos.slice(0, 10)) {
                if (repo.pushed_at) {
                  const dateStr = repo.pushed_at.split('T')[0];
                  if (new Date(repo.pushed_at) >= thirtyDaysAgo) {
                    if (!commitCountsByDate[dateStr]) {
                      commitCountsByDate[dateStr] = 1;
                      totalCommits += 1;
                    }
                  }
                }
              }
            }
          } catch (repoErr) {}
        }

        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();
        const monthName = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const todayDateNumber = now.getDate();

        let thisMonthCommits = 0;
        let thisMonthActiveDays = 0;
        const currentMonthDays = [];

        for (let day = 1; day <= daysInCurrentMonth; day++) {
          const d = new Date(Date.UTC(currentYear, currentMonth, day));
          const dateStr = d.toISOString().split('T')[0];
          const count = commitCountsByDate[dateStr] || 0;
          let level = 0;
          if (count >= 6) level = 4;
          else if (count >= 4) level = 3;
          else if (count >= 2) level = 2;
          else if (count >= 1) level = 1;

          if (count > 0) {
            thisMonthCommits += count;
            thisMonthActiveDays += 1;
          }

          currentMonthDays.push({
            dayNumber: day,
            date: dateStr,
            dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
            count,
            level,
            isToday: day === todayDateNumber,
          });
        }

        const uniqueDates = Object.keys(commitCountsByDate).sort();
        let currentStreak = 0;
        let longestStreak = 0;
        let tempStreak = 0;

        if (uniqueDates.length > 0) {
          const todayStr = now.toISOString().split('T')[0];
          const yesterday = new Date(now);
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split('T')[0];

          let checkDate = new Date(now);
          if (!commitCountsByDate[todayStr] && !commitCountsByDate[yesterdayStr]) {
            currentStreak = 0;
          } else {
            if (!commitCountsByDate[todayStr]) checkDate = yesterday;
            while (true) {
              const dStr = checkDate.toISOString().split('T')[0];
              if (commitCountsByDate[dStr] > 0) {
                currentStreak++;
                checkDate.setDate(checkDate.getDate() - 1);
              } else break;
            }
          }

          let prevDate = null;
          uniqueDates.forEach(dateStr => {
            const curDate = new Date(dateStr);
            if (!prevDate) tempStreak = 1;
            else {
              const diffDays = Math.round((curDate - prevDate) / (1000 * 60 * 60 * 24));
              if (diffDays === 1) tempStreak++;
              else tempStreak = 1;
            }
            prevDate = curDate;
            if (tempStreak > longestStreak) longestStreak = tempStreak;
          });
        }

        setStreakData({
          currentStreak,
          longestStreak: Math.max(longestStreak, currentStreak),
          totalCommits,
          thisMonthCommits,
          thisMonthActiveDays,
          monthName,
          daysInCurrentMonth,
          currentMonthDays,
        });
      }
    } catch (err) {}
    setLoadingStreak(false);
  };

  const fetchRepos = async (overrideUser = null) => {
    setLoading(true);
    setError(null);

    const userToFetch = overrideUser || githubUsername || (typeof window !== 'undefined' ? localStorage.getItem('expenso_github_username') : '');
    const savedToken = typeof window !== 'undefined' ? localStorage.getItem('expenso_github_token') : '';

    fetchStreak(userToFetch);

    // 1. Try Expenso Backend endpoint
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const queryParam = userToFetch ? `?username=${encodeURIComponent(userToFetch)}` : '';
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/github/repos${queryParam}`, { headers });
      
      if (res.ok) {
        const data = await res.json();
        setRepos(data.repos || []);
        setLoading(false);
        return;
      }
    } catch (err) {
      console.warn("Expenso backend unreachable, attempting direct GitHub API fetch...", err.message);
    }

    // 2. Client-Side Fallback directly to api.github.com
    if (userToFetch) {
      try {
        const ghHeaders = { Accept: 'application/vnd.github+json' };
        if (savedToken) ghHeaders.Authorization = `Bearer ${savedToken}`;
        
        const ghUrl = savedToken
          ? 'https://api.github.com/user/repos?sort=updated&per_page=100&visibility=all&affiliation=owner,collaborator,organization_member'
          : `https://api.github.com/users/${encodeURIComponent(userToFetch)}/repos?sort=updated&per_page=100`;

        const ghRes = await fetch(ghUrl, { headers: ghHeaders });
        if (ghRes.ok) {
          const rawRepos = await ghRes.json();
          const formatted = Array.isArray(rawRepos) ? rawRepos.map(r => ({
            id: r.id,
            name: r.name,
            full_name: r.full_name,
            private: r.private,
            html_url: r.html_url,
            description: r.description,
            stargazers_count: r.stargazers_count,
            forks_count: r.forks_count,
            language: r.language,
            updated_at: r.updated_at,
            default_branch: r.default_branch,
            owner: { login: r.owner?.login, avatar_url: r.owner?.avatar_url }
          })) : [];

          setRepos(formatted);
          setLoading(false);
          return;
        } else {
          const errJson = await ghRes.json().catch(() => ({}));
          throw new Error(errJson.message || 'GitHub API returned error');
        }
      } catch (ghErr) {
        setError(ghErr.message);
        setLoading(false);
        return;
      }
    }

    setError('Please configure a GitHub Username or Personal Access Token.');
    setLoading(false);
  };

  useEffect(() => {
    const init = async () => {
      const cfg = await fetchConfig();
      if (cfg?.githubUsername) {
        fetchRepos(cfg.githubUsername);
      } else {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setSavingConfig(true);
    setConfigSuccessMsg('');

    const trimmedUser = githubUsername.trim();
    const trimmedToken = githubToken.trim();

    if (typeof window !== 'undefined') {
      localStorage.setItem('expenso_github_username', trimmedUser);
      if (trimmedToken && !trimmedToken.startsWith('••••••••')) {
        localStorage.setItem('expenso_github_token', trimmedToken);
      }
    }

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/github/config`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ githubUsername: trimmedUser, githubToken: trimmedToken }),
      }).catch(() => {});
    } catch (err) {}

    setConfigSuccessMsg('GitHub configuration updated!');
    setHasToken(!!trimmedToken || hasToken);
    setTimeout(() => {
      setShowConfigModal(false);
      setConfigSuccessMsg('');
      fetchRepos(trimmedUser);
    }, 800);
    setSavingConfig(false);
  };

  // Unique Languages
  const languagesList = useMemo(() => {
    const langs = new Set();
    repos.forEach((r) => {
      if (r.language) langs.add(r.language);
    });
    return Array.from(langs);
  }, [repos]);

  // Filtered & Sorted Repos
  const filteredRepos = useMemo(() => {
    return repos
      .filter((r) => {
        const matchesQuery =
          r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (r.description && r.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (r.language && r.language.toLowerCase().includes(searchQuery.toLowerCase()));
        
        const matchesLang = selectedLanguage === 'ALL' || r.language === selectedLanguage;
        return matchesQuery && matchesLang;
      })
      .sort((a, b) => {
        if (sortBy === 'stars') return b.stargazers_count - a.stargazers_count;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return new Date(b.updated_at) - new Date(a.updated_at);
      });
  }, [repos, searchQuery, selectedLanguage, sortBy]);

  // Inspect Repo Action
  const openInspector = async (repoItem) => {
    setInspectRepo(repoItem);
    setInspectTab('readme');
    setLoadingInspect(true);
    setReadmeText('');
    setCurrentPath('');
    setSelectedFile(null);

    const owner = repoItem.owner?.login;
    const repo = repoItem.name;
    const savedToken = typeof window !== 'undefined' ? localStorage.getItem('expenso_github_token') : '';

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/github/repo?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}`,
        { headers }
      );
      if (res.ok) {
        const json = await res.json();
        setReadmeText(json.readme || 'No README.md found in this repository.');
        setLoadingInspect(false);
        return;
      }
    } catch (e) {}

    // Fallback to direct github raw readme
    try {
      const ghHeaders = { Accept: 'application/vnd.github.raw+json' };
      if (savedToken) ghHeaders.Authorization = `Bearer ${savedToken}`;
      const readmeRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`, { headers: ghHeaders });
      if (readmeRes.ok) {
        const text = await readmeRes.text();
        setReadmeText(text);
      } else {
        setReadmeText('No README.md found in this repository.');
      }
    } catch (err) {
      setReadmeText('Failed to load README.md');
    } finally {
      setLoadingInspect(false);
    }
  };

  // Fetch directory contents
  const fetchDirectory = async (owner, repo, path = '') => {
    setLoadingDirectory(true);
    const savedToken = typeof window !== 'undefined' ? localStorage.getItem('expenso_github_token') : '';

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/github/contents?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}&path=${encodeURIComponent(path)}`,
        { headers }
      );
      if (res.ok) {
        const json = await res.json();
        setDirectoryItems(json.items || []);
        setCurrentPath(path);
        setSelectedFile(null);
        setLoadingDirectory(false);
        return;
      }
    } catch (e) {}

    // Fallback to direct api.github.com
    try {
      const ghHeaders = { Accept: 'application/vnd.github+json' };
      if (savedToken) ghHeaders.Authorization = `Bearer ${savedToken}`;
      const ghRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodeURIComponent(path)}`, { headers: ghHeaders });
      if (ghRes.ok) {
        const data = await ghRes.json();
        if (Array.isArray(data)) {
          const items = data.map(i => ({ name: i.name, path: i.path, type: i.type, size: i.size }));
          setDirectoryItems(items);
          setCurrentPath(path);
          setSelectedFile(null);
        }
      }
    } catch (err) {}
    setLoadingDirectory(false);
  };

  const handleTabChange = (tab) => {
    setInspectTab(tab);
    if (tab === 'files' && directoryItems.length === 0 && inspectRepo) {
      fetchDirectory(inspectRepo.owner?.login, inspectRepo.name, '');
    }
  };

  const navigateDirectory = (pathItem) => {
    if (!inspectRepo) return;
    if (pathItem.type === 'dir') {
      fetchDirectory(inspectRepo.owner?.login, inspectRepo.name, pathItem.path);
    } else if (pathItem.type === 'file') {
      fetchFileContent(inspectRepo.owner?.login, inspectRepo.name, pathItem.path);
    }
  };

  const fetchFileContent = async (owner, repo, filePath) => {
    setLoadingFile(true);
    const savedToken = typeof window !== 'undefined' ? localStorage.getItem('expenso_github_token') : '';

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/github/contents?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}&path=${encodeURIComponent(filePath)}`,
        { headers }
      );
      if (res.ok) {
        const json = await res.json();
        setSelectedFile(json);
        setLoadingFile(false);
        return;
      }
    } catch (e) {}

    // Fallback to direct api.github.com
    try {
      const ghHeaders = { Accept: 'application/vnd.github+json' };
      if (savedToken) ghHeaders.Authorization = `Bearer ${savedToken}`;
      const ghRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodeURIComponent(filePath)}`, { headers: ghHeaders });
      if (ghRes.ok) {
        const data = await ghRes.json();
        let contentString = '';
        if (data.content && data.encoding === 'base64') {
          contentString = atob(data.content.replace(/\n/g, ''));
        }
        setSelectedFile({ name: data.name, path: data.path, size: data.size, content: contentString });
      }
    } catch (err) {}
    setLoadingFile(false);
  };

  const handleCopyCode = () => {
    if (selectedFile?.content) {
      navigator.clipboard.writeText(selectedFile.content);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto" style={{ background: 'var(--bg)' }}>
      <PageHeader title="GitHub Repositories" />

      <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full space-y-5">
        {/* TOP SECTION: Two side-by-side containers (Compact Size) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch">
          
          {/* CONTAINER 1 (LEFT): GitHub Activity & Streak Container */}
          <div
            className="p-3.5 sm:p-4 rounded-2xl border shadow-2xs space-y-3 flex flex-col justify-between"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            {/* Activity Header */}
            <div className="flex items-center justify-between pb-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold shrink-0">
                  <Flame size={18} className="animate-pulse" />
                </div>
                <div>
                  <h2 className="font-bold text-sm leading-tight">GitHub Activity</h2>
                  <p className="text-[11px] opacity-60">
                    {githubUsername ? `@${githubUsername}` : 'Account not connected'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowConfigModal(true)}
                className="p-1.5 rounded-xl border text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
                title="GitHub Settings"
              >
                <Settings size={14} />
              </button>
            </div>

            {/* Streak Stats & Calendar */}
            {githubUsername && streakData ? (
              <div className="space-y-3 flex-1 flex flex-col justify-between">
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xl border bg-amber-500/5 border-amber-500/20 text-amber-500">
                    <span className="text-[9px] uppercase font-bold tracking-wider block opacity-75">Current Streak</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-xl font-extrabold">{streakData.currentStreak || 0}</span>
                      <span className="text-[11px] font-semibold">Days 🔥</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl border bg-purple-500/5 border-purple-500/20 text-purple-400">
                    <span className="text-[9px] uppercase font-bold tracking-wider block opacity-75">Best Streak</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-xl font-extrabold">{streakData.longestStreak || 0}</span>
                      <span className="text-[11px] font-semibold">Days ⚡</span>
                    </div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl border flex items-center justify-between text-xs" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                  <div className="flex items-center gap-2">
                    <GitCommit size={14} className="text-emerald-400" />
                    <span className="font-medium text-[11px]">Commits this month</span>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-400 font-mono">
                    {streakData.thisMonthCommits ?? streakData.totalCommits ?? 0}
                  </span>
                </div>

                {/* Month Activity Grid */}
                <div className="space-y-1.5 pt-0.5">
                  <div className="flex items-center justify-between text-[10px] font-semibold opacity-70 uppercase tracking-wider">
                    <span>{streakData.monthName || 'Monthly Activity'}</span>
                    <span className="text-emerald-400 font-mono">
                      {streakData.thisMonthActiveDays || streakData.activeDaysCount || 0} Active Days
                    </span>
                  </div>

                  <div className="grid grid-cols-7 sm:grid-cols-10 gap-1.5">
                    {streakData.currentMonthDays && streakData.currentMonthDays.map((day) => {
                      const levelColors = [
                        'bg-black/10 dark:bg-white/10 border-transparent text-opacity-50',
                        'bg-emerald-500/30 border-emerald-500/40 text-emerald-300 font-bold',
                        'bg-emerald-500/50 border-emerald-500/60 text-emerald-200 font-bold',
                        'bg-emerald-500/75 border-emerald-400 text-white font-bold',
                        'bg-emerald-500 border-emerald-300 text-white font-extrabold shadow-xs',
                      ];
                      return (
                        <div
                          key={day.dayNumber}
                          className={`h-8 sm:h-9 rounded-lg border flex flex-col items-center justify-center font-mono p-0.5 transition-transform hover:scale-110 cursor-pointer ${levelColors[day.level]} ${
                            day.isToday ? 'ring-2 ring-purple-500 font-extrabold' : ''
                          }`}
                          title={`${day.date} (${day.dayName}): ${day.count} commit(s)`}
                        >
                          <span className="text-[7.5px] font-semibold tracking-tighter opacity-70 uppercase leading-none">
                            {day.dayName ? day.dayName.slice(0, 3) : ''}
                          </span>
                          <span className="text-[11px] font-extrabold leading-tight tracking-tight mt-0.5">
                            {day.dayNumber}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : !githubUsername ? (
              <div className="py-6 text-center space-y-2 flex-1 flex flex-col items-center justify-center">
                <FolderGit2 size={32} className="mx-auto text-purple-500 opacity-60" />
                <p className="text-[11px] opacity-70 max-w-xs">Connect your GitHub account to view your coding streak and activity calendar.</p>
                <button
                  onClick={() => setShowConfigModal(true)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold border shadow-2xs hover:opacity-90 cursor-pointer"
                  style={{ background: 'var(--text)', color: 'var(--bg)', borderColor: 'var(--border)' }}
                >
                  Connect GitHub Account
                </button>
              </div>
            ) : (
              <div className="py-8 text-center text-xs opacity-50 flex items-center justify-center gap-2 flex-1">
                <RefreshCw size={14} className="animate-spin text-purple-500" />
                <span>Loading activity...</span>
              </div>
            )}
          </div>

          {/* CONTAINER 2 (RIGHT): Repo Overview & Stats Details Container */}
          <div
            className="p-3.5 sm:p-4 rounded-2xl border shadow-2xs space-y-3 flex flex-col justify-between"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            {/* Overview Header */}
            <div className="flex items-center justify-between pb-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                  <FolderGit2 size={18} className="text-purple-500" />
                </div>
                <div>
                  <h2 className="font-bold text-sm leading-tight">Repository Overview</h2>
                  <p className="text-[11px] opacity-60">Overview metrics for your codebases</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {githubUsername && (
                  <button
                    onClick={() => fetchRepos()}
                    disabled={loading}
                    className="p-1.5 rounded-xl border text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer"
                    style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
                    title="Refresh Repositories"
                  >
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                  </button>
                )}
              </div>
            </div>

            {/* 4 Stats Cards Grid */}
            <div className="grid grid-cols-2 gap-2.5 flex-1">
              <div className="p-3 rounded-xl border flex flex-col justify-between" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                <span className="text-[9px] font-semibold uppercase tracking-wider opacity-60 block">Total Repositories</span>
                <span className="text-xl font-extrabold mt-1 block">{repos.length}</span>
              </div>

              <div className="p-3 rounded-xl border flex flex-col justify-between" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                <span className="text-[9px] font-semibold uppercase tracking-wider opacity-60 block">Public Repos</span>
                <span className="text-xl font-extrabold mt-1 block">{repos.filter((r) => !r.private).length}</span>
              </div>

              <div className="p-3 rounded-xl border flex flex-col justify-between" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                <span className="text-[9px] font-semibold uppercase tracking-wider opacity-60 block">Starred Repos</span>
                <span className="text-xl font-extrabold mt-1 block text-amber-400">
                  {repos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0)}
                </span>
              </div>

              <div className="p-3 rounded-xl border flex flex-col justify-between" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                <span className="text-[9px] font-semibold uppercase tracking-wider opacity-60 block">Languages Used</span>
                <span className="text-xl font-extrabold mt-1 block text-purple-400">{languagesList.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION: Full width repositories section below both top containers */}
        <div className="space-y-4 pt-2">
          {/* Search & Filter Controls Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div
              className="flex-1 flex items-center px-4 py-2.5 rounded-2xl border text-xs"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <Search size={16} className="opacity-50 shrink-0" />
              <input
                type="text"
                placeholder="Search repositories by name, language, or topic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="ml-2.5 w-full bg-transparent outline-none"
                style={{ color: 'var(--text)' }}
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="opacity-50 hover:opacity-100 cursor-pointer">
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Filters Dropdowns */}
            <div className="flex items-center gap-2">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="px-3.5 py-2.5 rounded-2xl border text-xs bg-transparent outline-none cursor-pointer"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
              >
                <option value="ALL" style={{ background: 'var(--surface)', color: 'var(--text)' }}>All Languages</option>
                {languagesList.map((lang) => (
                  <option key={lang} value={lang} style={{ background: 'var(--surface)', color: 'var(--text)' }}>
                    {lang}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3.5 py-2.5 rounded-2xl border text-xs bg-transparent outline-none cursor-pointer"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
              >
                <option value="updated" style={{ background: 'var(--surface)', color: 'var(--text)' }}>Recently Updated</option>
                <option value="stars" style={{ background: 'var(--surface)', color: 'var(--text)' }}>Most Starred</option>
                <option value="name" style={{ background: 'var(--surface)', color: 'var(--text)' }}>Alphabetical</option>
              </select>
            </div>
          </div>

          {/* Repositories List */}
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-3 opacity-60">
              <RefreshCw size={28} className="animate-spin text-purple-500" />
              <p className="text-sm font-medium">Loading GitHub Repositories...</p>
            </div>
          ) : error ? (
            <div
              className="p-8 rounded-3xl border flex flex-col items-center text-center space-y-3"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <AlertCircle size={36} className="text-amber-500" />
              <h3 className="text-base font-bold">Unable to Load Repositories</h3>
              <p className="text-xs opacity-60 max-w-md">{error}</p>
              <button
                onClick={() => setShowConfigModal(true)}
                className="px-4 py-2 rounded-2xl text-xs font-semibold border shadow-2xs hover:opacity-90 cursor-pointer"
                style={{ background: 'var(--text)', color: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                Set GitHub Username or Token
              </button>
            </div>
          ) : filteredRepos.length === 0 ? (
            <div
              className="p-12 rounded-3xl border flex flex-col items-center text-center space-y-3"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <FolderGit2 size={40} className="opacity-30" />
              <h3 className="text-base font-bold">No Repositories Found</h3>
              <p className="text-xs opacity-60 max-w-sm">
                {searchQuery || selectedLanguage !== 'ALL'
                  ? 'Try resetting your search query or language filter.'
                  : 'No public repositories found for this account.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRepos.map((repo) => (
                <div
                  key={repo.id}
                  className="p-4 sm:p-5 rounded-2xl border shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-purple-500/40 transition-colors group"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
                >
                  {/* Left repository details */}
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 mt-0.5" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                      <FolderGit2 size={20} className="text-purple-500 group-hover:scale-110 transition-transform" />
                    </div>

                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-sm leading-snug group-hover:text-purple-400 transition-colors truncate">
                          {repo.name}
                        </h3>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {repo.private ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-amber-500/10 text-amber-500 border-amber-500/20 flex items-center gap-1">
                              <Lock size={10} /> Private
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-emerald-500/10 text-emerald-500 border-emerald-500/20 flex items-center gap-1">
                              <Globe size={10} /> Public
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="text-xs opacity-65 line-clamp-1 leading-relaxed">
                        {repo.description || 'No repository description available.'}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-xs opacity-75 font-mono pt-0.5">
                        {repo.language && (
                          <span className="flex items-center gap-1.5 font-semibold text-[11px]">
                            <span className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" />
                            {repo.language}
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-[11px]">
                          <Star size={12} className="text-amber-400" />
                          {repo.stargazers_count}
                        </span>
                        <span className="flex items-center gap-1 text-[11px]">
                          <GitFork size={12} />
                          {repo.forks_count}
                        </span>
                        <span className="text-[10px] opacity-50">
                          Updated {new Date(repo.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      onClick={() => openInspector(repo)}
                      className="py-2 px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                      style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
                    >
                      <Eye size={14} />
                      <span>Inspect Code</span>
                    </button>

                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                      style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
                      title="Open on GitHub"
                    >
                      <ExternalLink size={14} />
                      <span className="hidden lg:inline">GitHub</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CONFIG MODAL */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className="w-full max-w-md p-6 rounded-3xl border shadow-2xl space-y-5 relative"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl border flex items-center justify-center" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                  <Settings size={18} />
                </div>
                <h3 className="font-bold text-base">GitHub Settings</h3>
              </div>
              <button onClick={() => setShowConfigModal(false)} className="opacity-60 hover:opacity-100 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveConfig} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold block">GitHub Username</label>
                <input
                  type="text"
                  placeholder="e.g. octocat or jugendrakashyap"
                  value={githubUsername}
                  onChange={(e) => setGithubUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent outline-none"
                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
                  required
                />
                <p className="text-[11px] opacity-50">Used to fetch public repositories and activity stream.</p>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block flex items-center justify-between">
                  <span>Personal Access Token (PAT)</span>
                  <span className="text-[10px] opacity-50 font-normal">Optional for private repos</span>
                </label>
                <input
                  type="password"
                  placeholder={hasToken ? 'Token configured (leave empty to keep)' : 'ghp_xxxxxxxxxxxx'}
                  value={githubToken}
                  onChange={(e) => setGithubToken(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border bg-transparent outline-none font-mono"
                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text)' }}
                />
                <p className="text-[11px] opacity-50">Increases API rate limits and enables private repo access.</p>
              </div>

              {configSuccessMsg && (
                <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500 text-xs font-semibold flex items-center gap-2">
                  <Check size={14} />
                  <span>{configSuccessMsg}</span>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="px-4 py-2 rounded-xl border font-semibold hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                  style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingConfig}
                  className="px-4 py-2 rounded-xl font-semibold border shadow-2xs hover:opacity-90 cursor-pointer flex items-center gap-1.5"
                  style={{ background: 'var(--text)', color: 'var(--bg)', borderColor: 'var(--border)' }}
                >
                  {savingConfig && <RefreshCw size={12} className="animate-spin" />}
                  <span>Save Configuration</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INSPECTOR MODAL */}
      {inspectRepo && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div
            className="w-full max-w-5xl h-[85vh] rounded-3xl border shadow-2xl flex flex-col overflow-hidden"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b flex items-center justify-between shrink-0" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                  <FolderGit2 size={20} className="text-purple-500" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-base truncate flex items-center gap-2">
                    <span>{inspectRepo.name}</span>
                    <span className="text-xs font-normal opacity-50">@{inspectRepo.owner?.login}</span>
                  </h3>
                  <p className="text-xs opacity-60 truncate">{inspectRepo.description || 'Repository Code Inspector'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {/* Tabs */}
                <div className="flex items-center p-1 rounded-xl border text-xs" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                  <button
                    onClick={() => handleTabChange('readme')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      inspectTab === 'readme' ? 'shadow-2xs' : 'opacity-60 hover:opacity-100'
                    }`}
                    style={inspectTab === 'readme' ? { background: 'var(--text)', color: 'var(--bg)' } : { color: 'var(--text)' }}
                  >
                    <FileText size={13} />
                    <span>README</span>
                  </button>
                  <button
                    onClick={() => handleTabChange('files')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      inspectTab === 'files' ? 'shadow-2xs' : 'opacity-60 hover:opacity-100'
                    }`}
                    style={inspectTab === 'files' ? { background: 'var(--text)', color: 'var(--bg)' } : { color: 'var(--text)' }}
                  >
                    <Code2 size={13} />
                    <span>Files & Code</span>
                  </button>
                </div>

                <button onClick={() => setInspectRepo(null)} className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 opacity-60 hover:opacity-100 cursor-pointer">
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-hidden flex flex-col">
              {loadingInspect ? (
                <div className="flex-1 flex flex-col items-center justify-center space-y-2 opacity-60">
                  <RefreshCw size={24} className="animate-spin text-purple-500" />
                  <span className="text-xs">Fetching repository details...</span>
                </div>
              ) : inspectTab === 'readme' ? (
                <div className="flex-1 p-6 overflow-y-auto space-y-4">
                  <div className="p-4 rounded-2xl border text-xs space-y-2 font-mono whitespace-pre-wrap leading-relaxed" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                    {readmeText}
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                  {/* Left Directory Explorer */}
                  <div className="w-full md:w-72 border-r flex flex-col shrink-0 overflow-hidden" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
                    <div className="px-4 py-3 border-b flex items-center justify-between text-xs font-semibold" style={{ borderColor: 'var(--border)' }}>
                      <span className="truncate">Path: /{currentPath}</span>
                      {currentPath && (
                        <button
                          onClick={() => {
                            const parentPath = currentPath.split('/').slice(0, -1).join('/');
                            fetchDirectory(inspectRepo.owner?.login, inspectRepo.name, parentPath);
                          }}
                          className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                          title="Up one directory"
                        >
                          <ArrowLeft size={14} />
                        </button>
                      )}
                    </div>

                    <div className="flex-1 overflow-y-auto p-2 space-y-1">
                      {loadingDirectory ? (
                        <div className="p-4 text-center text-xs opacity-50 flex items-center justify-center gap-2">
                          <RefreshCw size={14} className="animate-spin" /> Loading files...
                        </div>
                      ) : directoryItems.length === 0 ? (
                        <p className="p-4 text-center text-xs opacity-50">Empty directory.</p>
                      ) : (
                        directoryItems.map((item) => (
                          <button
                            key={item.path}
                            onClick={() => navigateDirectory(item)}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                              selectedFile?.path === item.path ? 'bg-purple-500/10 font-bold text-purple-400' : 'hover:bg-black/5 dark:hover:bg-white/5'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {item.type === 'dir' ? (
                                <Folder size={14} className="text-amber-500 shrink-0" />
                              ) : (
                                <File size={14} className="opacity-60 shrink-0" />
                              )}
                              <span className="truncate">{item.name}</span>
                            </div>
                            {item.type === 'dir' && <ChevronRight size={12} className="opacity-40" />}
                          </button>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Right Code Viewer */}
                  <div className="flex-1 flex flex-col overflow-hidden" style={{ background: 'var(--surface)' }}>
                    {loadingFile ? (
                      <div className="flex-1 flex flex-col items-center justify-center space-y-2 opacity-60">
                        <RefreshCw size={20} className="animate-spin" />
                        <span className="text-xs">Loading file content...</span>
                      </div>
                    ) : selectedFile ? (
                      <div className="flex-1 flex flex-col overflow-hidden">
                        {/* Code Header */}
                        <div className="px-4 py-3 border-b flex items-center justify-between text-xs shrink-0" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
                          <span className="font-mono font-semibold truncate">{selectedFile.path} ({selectedFile.size} bytes)</span>
                          <button
                            onClick={handleCopyCode}
                            className="px-2.5 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                            style={{ borderColor: 'var(--border)' }}
                          >
                            {copiedCode ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                            <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                          </button>
                        </div>

                        {/* Code View */}
                        <pre className="flex-1 p-4 overflow-auto font-mono text-xs leading-relaxed whitespace-pre" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
                          {selectedFile.content || '// File is empty'}
                        </pre>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center opacity-50 space-y-2">
                        <Code2 size={32} />
                        <p className="text-xs">Select a code file from the left sidebar to view contents.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
