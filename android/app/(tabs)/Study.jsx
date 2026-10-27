import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import useTheme from '../../hooks/useTheme';

const STORAGE_KEY = 'expenso_study_data_mobile_v1';

const INITIAL_SUBJECTS = [
    {
        id: 'dsa',
        name: 'Data Structures & Algorithms',
        category: 'Computer Science',
        icon: 'code-slash',
        chapters: [
            { id: 'c1', title: 'Time & Space Complexity (Big-O)', completed: true, notes: '• O(1): Constant time\n• O(log N): Binary Search\n• O(N): Linear Scan\n• O(N log N): Merge/Quick Sort\n• O(N²): Nested Loops' },
            { id: 'c2', title: 'Arrays & Two-Pointers Technique', completed: true, notes: '1. Left/Right inward pointers (Sorted Array)\n2. Slow/Fast pointers (Cycle Detection)\n3. Sliding Window (Substrings/Subarrays)' },
            { id: 'c3', title: 'Linked Lists & Fast-Slow Pointer', completed: false, notes: 'Floyd\'s Cycle Finding:\nFast pointer advances by 2 nodes, slow pointer by 1 node. If they meet, a cycle exists.' },
            { id: 'c4', title: 'Binary Trees & Traversals (DFS/BFS)', completed: false, notes: '• Inorder: Left → Root → Right (Sorted in BST)\n• Preorder: Root → Left → Right\n• Postorder: Left → Right → Root\n• Level Order: BFS using Queue' },
            { id: 'c5', title: 'Dynamic Programming & Memoization', completed: false, notes: '1. Identify overlapping subproblems\n2. Establish optimal substructure recurrence\n3. Top-down: Recursion + Cache\n4. Bottom-up: Iteration with DP array' },
        ],
        flashcards: [
            { q: 'What is the average time complexity of QuickSort?', a: 'O(N log N). Worst case is O(N²) when pivot selection is poor.' },
            { q: 'Which data structure is used to implement Breadth-First Search (BFS)?', a: 'Queue (FIFO - First In First Out).' },
            { q: 'What is the memory layout difference between an Array and a Linked List?', a: 'Arrays occupy contiguous memory blocks; Linked List nodes are scattered across heap memory connected via pointers.' },
        ],
    },
    {
        id: 'web-dev',
        name: 'Full Stack & Next.js',
        category: 'Engineering',
        icon: 'globe-outline',
        chapters: [
            { id: 'w1', title: 'Next.js App Router & Server Components', completed: true, notes: 'RSC (React Server Components) render exclusively on the server with zero client bundle impact.' },
            { id: 'w2', title: 'Server Actions & Data Mutations', completed: true, notes: 'Use async functions marked with "use server" for type-safe Remote Procedure Calls.' },
            { id: 'w3', title: 'Authentication & JWT Handshake', completed: false, notes: 'Store access tokens securely. Validate bearer tokens in request authorization headers.' },
            { id: 'w4', title: 'Database Indexing & Mongoose Aggregations', completed: false, notes: 'Create compound indexes on frequently filtered fields to optimize query performance.' },
            { id: 'w5', title: 'TailwindCSS & Modern Design Tokens', completed: false, notes: 'Define semantic color variables for smooth light/dark mode transitions.' },
        ],
        flashcards: [
            { q: 'What is the default rendering mode of components in Next.js App Router?', a: 'React Server Components (RSC).' },
            { q: 'How do you designate a component as a Client Component?', a: 'Add the "use client"; directive at the very top of the file.' },
            { q: 'What HTTP status code represents an unauthorized request?', a: '401 Unauthorized.' },
        ],
    },
    {
        id: 'system-design',
        name: 'System Design & Distributed Systems',
        category: 'Architecture',
        icon: 'layers-outline',
        chapters: [
            { id: 's1', title: 'Load Balancing & Reverse Proxies', completed: true, notes: 'Nginx, HAProxy, AWS ALB. Common algorithms: Round-Robin, Least Connections, IP Hash.' },
            { id: 's2', title: 'Caching Strategies (Redis & Memcached)', completed: false, notes: 'Patterns: Cache-Aside (Lazy loading), Write-Through, Write-Back, Refresh-Ahead.' },
            { id: 's3', title: 'Database Sharding & Replication', completed: false, notes: 'Horizontal partitioning by hash key. Master-replica setup for high read scalability.' },
            { id: 's4', title: 'Message Queues (Kafka & RabbitMQ)', completed: false, notes: 'Asynchronous event decoupling, pub/sub consumer groups, dead-letter queues.' },
            { id: 's5', title: 'CAP Theorem & Consistency Models', completed: false, notes: 'In a distributed network with partitions (P), choose between Consistency (C) and Availability (A).' },
        ],
        flashcards: [
            { q: 'What is the CAP Theorem?', a: 'A distributed system can simultaneously provide at most two of: Consistency, Availability, and Partition Tolerance.' },
            { q: 'What is Cache-Aside pattern?', a: 'Application queries the cache first. On miss, it reads from the database and populates the cache.' },
        ],
    },
];

const Study = () => {
    const { theme, isDark } = useTheme();
    const [subjects, setSubjects] = useState(INITIAL_SUBJECTS);
    const [selectedSubjectId, setSelectedSubjectId] = useState(INITIAL_SUBJECTS[0].id);
    const [activeTab, setActiveTab] = useState('syllabus'); // 'syllabus' | 'flashcards' | 'pomodoro'
    const [expandedChapterId, setExpandedChapterId] = useState(null);

    // Flashcard Quiz State
    const [cardIndex, setCardIndex] = useState(0);
    const [revealed, setRevealed] = useState(false);

    // Pomodoro Timer State
    const [pomodoroMode, setPomodoroMode] = useState('focus'); // 'focus' (25m) | 'break' (5m)
    const [secondsLeft, setSecondsLeft] = useState(25 * 60);
    const [timerRunning, setTimerRunning] = useState(false);
    const [completedSessions, setCompletedSessions] = useState(0);

    const surfaceBg = isDark ? '#272727' : '#f9fafb';
    const cardBg = isDark ? '#1e1e1e' : '#ffffff';
    const borderColor = isDark ? '#333333' : '#e5e7eb';
    const mutedColor = theme['text-muted'] || (isDark ? '#9ca3af' : '#6b7280');

    // ── Load & Persist ────────────────────────────────────────────────────────
    useEffect(() => {
        (async () => {
            try {
                const stored = await AsyncStorage.getItem(STORAGE_KEY);
                if (stored) {
                    const parsed = JSON.parse(stored);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        setSubjects(parsed);
                    }
                }
            } catch (_) {}
        })();
    }, []);

    const saveSubjects = async (updated) => {
        setSubjects(updated);
        try {
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch (_) {}
    };

    // ── Pomodoro Timer Interval ───────────────────────────────────────────────
    useEffect(() => {
        let interval = null;
        if (timerRunning) {
            interval = setInterval(() => {
                setSecondsLeft((prev) => {
                    if (prev <= 1) {
                        setTimerRunning(false);
                        const nextMode = pomodoroMode === 'focus' ? 'break' : 'focus';
                        if (pomodoroMode === 'focus') {
                            setCompletedSessions((c) => c + 1);
                            Alert.alert('Session Complete! 🎉', 'Great job! Time to take a 5-minute break.');
                            setSecondsLeft(5 * 60);
                        } else {
                            Alert.alert('Break Over ⚡', 'Ready for your next 25-minute focus session?');
                            setSecondsLeft(25 * 60);
                        }
                        setPomodoroMode(nextMode);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [timerRunning, pomodoroMode]);

    const activeSubject = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];
    const totalChapters = activeSubject.chapters.length;
    const completedChapters = activeSubject.chapters.filter((c) => c.completed).length;
    const progressPercent = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;

    // Toggle Chapter Completion
    const toggleChapter = (chapterId) => {
        const updated = subjects.map((subj) => {
            if (subj.id !== selectedSubjectId) return subj;
            return {
                ...subj,
                chapters: subj.chapters.map((ch) =>
                    ch.id === chapterId ? { ...ch, completed: !ch.completed } : ch
                ),
            };
        });
        saveSubjects(updated);
    };

    // Pomodoro helpers
    const formatTime = (secs) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const resetTimer = () => {
        setTimerRunning(false);
        setSecondsLeft(pomodoroMode === 'focus' ? 25 * 60 : 5 * 60);
    };

    const switchPomodoroMode = (mode) => {
        setTimerRunning(false);
        setPomodoroMode(mode);
        setSecondsLeft(mode === 'focus' ? 25 * 60 : 5 * 60);
    };

    return (
        <View className="flex-1" style={{ backgroundColor: theme.bg }}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

            {/* ─── Mode Selector Tabs ─── */}
            <View className="flex-row border-b px-4" style={{ borderBottomColor: borderColor }}>
                <TouchableOpacity
                    onPress={() => setActiveTab('syllabus')}
                    className="flex-row items-center py-3 mr-6 gap-1.5"
                    style={activeTab === 'syllabus' ? { borderBottomColor: '#3b82f6', borderBottomWidth: 2 } : undefined}
                >
                    <Ionicons
                        name="book-outline"
                        size={16}
                        color={activeTab === 'syllabus' ? '#3b82f6' : mutedColor}
                    />
                    <Text
                        className="text-xs font-semibold"
                        style={{ color: activeTab === 'syllabus' ? '#3b82f6' : mutedColor }}
                    >
                        Syllabus
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => {
                        setActiveTab('flashcards');
                        setCardIndex(0);
                        setRevealed(false);
                    }}
                    className="flex-row items-center py-3 mr-6 gap-1.5"
                    style={activeTab === 'flashcards' ? { borderBottomColor: '#3b82f6', borderBottomWidth: 2 } : undefined}
                >
                    <Ionicons
                        name="sparkles-outline"
                        size={16}
                        color={activeTab === 'flashcards' ? '#3b82f6' : mutedColor}
                    />
                    <Text
                        className="text-xs font-semibold"
                        style={{ color: activeTab === 'flashcards' ? '#3b82f6' : mutedColor }}
                    >
                        Flashcards
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => setActiveTab('pomodoro')}
                    className="flex-row items-center py-3 mr-6 gap-1.5"
                    style={activeTab === 'pomodoro' ? { borderBottomColor: '#3b82f6', borderBottomWidth: 2 } : undefined}
                >
                    <Ionicons
                        name="timer-outline"
                        size={16}
                        color={activeTab === 'pomodoro' ? '#3b82f6' : mutedColor}
                    />
                    <Text
                        className="text-xs font-semibold"
                        style={{ color: activeTab === 'pomodoro' ? '#3b82f6' : mutedColor }}
                    >
                        Timer
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 40 }}
            >
                {/* ─── Subject Chips ─── */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}
                >
                    {subjects.map((sub) => {
                        const isSelected = sub.id === selectedSubjectId;
                        return (
                            <TouchableOpacity
                                key={sub.id}
                                onPress={() => {
                                    setSelectedSubjectId(sub.id);
                                    setCardIndex(0);
                                    setRevealed(false);
                                    setExpandedChapterId(null);
                                }}
                                activeOpacity={0.7}
                                className="flex-row items-center px-3 py-2 rounded-full border gap-1.5"
                                style={{
                                    backgroundColor: isSelected
                                        ? (isDark ? '#1e3a8a' : '#dbeafe')
                                        : (isDark ? '#272727' : '#f3f4f6'),
                                    borderColor: isSelected ? '#3b82f6' : borderColor,
                                }}
                            >
                                <Ionicons
                                    name={sub.icon}
                                    size={14}
                                    color={isSelected ? '#3b82f6' : mutedColor}
                                />
                                <Text
                                    className={`text-xs ${isSelected ? 'font-semibold' : 'font-normal'}`}
                                    style={{
                                        color: isSelected
                                            ? (isDark ? '#93c5fd' : '#1d4ed8')
                                            : theme.text,
                                    }}
                                >
                                    {sub.name}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                {/* ─── Progress Hero Card ─── */}
                <View
                    className="rounded-2xl border p-4 mb-4"
                    style={{ backgroundColor: cardBg, borderColor }}
                >
                    <View className="flex-row justify-between items-start mb-3">
                        <View>
                            <Text className="text-sm font-bold mb-0.5" style={{ color: theme.text }}>
                                {activeSubject.name}
                            </Text>
                            <Text className="text-xs" style={{ color: mutedColor }}>
                                {activeSubject.category} • {completedChapters}/{totalChapters} Chapters Completed
                            </Text>
                        </View>
                        <Text className="text-lg font-extrabold text-blue-500">{progressPercent}%</Text>
                    </View>
                    <View className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: isDark ? '#333' : '#e5e7eb' }}>
                        <View className="h-full bg-blue-500 rounded-full" style={{ width: `${progressPercent}%` }} />
                    </View>
                </View>

                {/* ─── TAB 1: SYLLABUS & NOTES ─── */}
                {activeTab === 'syllabus' && (
                    <View>
                        <Text className="text-xs font-bold tracking-wider mb-2.5 px-0.5 uppercase" style={{ color: mutedColor }}>
                            CHAPTERS & NOTES ({activeSubject.chapters.length})
                        </Text>
                        {activeSubject.chapters.map((ch, idx) => {
                            const isExpanded = expandedChapterId === ch.id;
                            return (
                                <View
                                    key={ch.id}
                                    className="rounded-xl border mb-2.5 overflow-hidden"
                                    style={{ backgroundColor: cardBg, borderColor }}
                                >
                                    <TouchableOpacity
                                        onPress={() => toggleChapter(ch.id)}
                                        activeOpacity={0.7}
                                        className="flex-row items-center justify-between p-3.5"
                                    >
                                        <View className="flex-row items-center gap-3 flex-1 mr-2.5">
                                            <Ionicons
                                                name={ch.completed ? 'checkmark-circle' : 'ellipse-outline'}
                                                size={22}
                                                color={ch.completed ? '#10b981' : mutedColor}
                                            />
                                            <View className="flex-1">
                                                <Text
                                                    className={`text-sm font-medium ${ch.completed ? 'line-through' : ''}`}
                                                    style={{ color: ch.completed ? mutedColor : theme.text }}
                                                >
                                                    {idx + 1}. {ch.title}
                                                </Text>
                                            </View>
                                        </View>
                                        <TouchableOpacity
                                            onPress={() => setExpandedChapterId(isExpanded ? null : ch.id)}
                                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                        >
                                            <Ionicons
                                                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                                                size={18}
                                                color={mutedColor}
                                            />
                                        </TouchableOpacity>
                                    </TouchableOpacity>

                                    {/* Expandable Notes */}
                                    {isExpanded && (
                                        <View
                                            className="border-t p-3.5"
                                            style={{ backgroundColor: surfaceBg, borderColor }}
                                        >
                                            <Text className="text-xs font-bold mb-1.5 text-blue-500">
                                                Key Takeaways & Concept Notes
                                            </Text>
                                            <Text className="text-xs leading-5" style={{ color: theme.text }}>
                                                {ch.notes}
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            );
                        })}
                    </View>
                )}

                {/* ─── TAB 2: FLASHCARDS ─── */}
                {activeTab === 'flashcards' && (
                    <View>
                        <Text className="text-xs font-bold tracking-wider mb-2.5 px-0.5 uppercase" style={{ color: mutedColor }}>
                            FLASHCARD {cardIndex + 1} OF {activeSubject.flashcards?.length || 0}
                        </Text>
                        {activeSubject.flashcards && activeSubject.flashcards.length > 0 ? (
                            <View>
                                <TouchableOpacity
                                    onPress={() => setRevealed(!revealed)}
                                    activeOpacity={0.85}
                                    className="rounded-2xl border p-5 mb-3.5 min-h-[180px]"
                                    style={{ backgroundColor: cardBg, borderColor }}
                                >
                                    <View className="flex-row items-center self-start px-2 py-1 rounded-lg gap-1.5 mb-2.5 bg-blue-500/15">
                                        <Ionicons name="help-circle" size={14} color="#3b82f6" />
                                        <Text className="text-[10px] font-bold text-blue-500 tracking-wider">QUESTION</Text>
                                    </View>
                                    <Text className="text-base font-semibold leading-6" style={{ color: theme.text }}>
                                        {activeSubject.flashcards[cardIndex].q}
                                    </Text>

                                    <View className="h-px my-4" style={{ backgroundColor: borderColor }} />

                                    {revealed ? (
                                        <View>
                                            <View className="flex-row items-center self-start px-2 py-1 rounded-lg gap-1.5 mb-2.5 bg-emerald-500/15">
                                                <Ionicons name="bulb" size={14} color="#10b981" />
                                                <Text className="text-[10px] font-bold text-emerald-500 tracking-wider">ANSWER</Text>
                                            </View>
                                            <Text
                                                className="text-sm font-medium leading-5"
                                                style={{ color: isDark ? '#d1fae5' : '#065f46' }}
                                            >
                                                {activeSubject.flashcards[cardIndex].a}
                                            </Text>
                                        </View>
                                    ) : (
                                        <View className="flex-row items-center justify-center gap-1.5 py-2">
                                            <Ionicons name="eye-outline" size={16} color="#3b82f6" />
                                            <Text className="text-xs font-semibold text-blue-500">Tap to reveal answer</Text>
                                        </View>
                                    )}
                                </TouchableOpacity>

                                {/* Flashcard Navigation */}
                                <View className="flex-row justify-between gap-3">
                                    <TouchableOpacity
                                        onPress={() => {
                                            if (cardIndex > 0) {
                                                setCardIndex(cardIndex - 1);
                                                setRevealed(false);
                                            }
                                        }}
                                        disabled={cardIndex === 0}
                                        className="flex-1 flex-row items-center justify-center py-3 rounded-xl border gap-1.5"
                                        style={{ backgroundColor: cardBg, borderColor, opacity: cardIndex === 0 ? 0.4 : 1 }}
                                    >
                                        <Ionicons name="arrow-back" size={16} color={theme.text} />
                                        <Text className="text-xs font-semibold" style={{ color: theme.text }}>Previous</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={() => {
                                            if (cardIndex < activeSubject.flashcards.length - 1) {
                                                setCardIndex(cardIndex + 1);
                                                setRevealed(false);
                                            }
                                        }}
                                        disabled={cardIndex === activeSubject.flashcards.length - 1}
                                        className="flex-1 flex-row items-center justify-center py-3 rounded-xl border gap-1.5"
                                        style={{
                                            backgroundColor: cardBg,
                                            borderColor,
                                            opacity: cardIndex === activeSubject.flashcards.length - 1 ? 0.4 : 1,
                                        }}
                                    >
                                        <Text className="text-xs font-semibold" style={{ color: theme.text }}>Next</Text>
                                        <Ionicons name="arrow-forward" size={16} color={theme.text} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ) : (
                            <View className="rounded-xl border p-6 items-center" style={{ backgroundColor: cardBg, borderColor }}>
                                <Text style={{ color: mutedColor }}>No flashcards available for this subject.</Text>
                            </View>
                        )}
                    </View>
                )}

                {/* ─── TAB 3: POMODORO TIMER ─── */}
                {activeTab === 'pomodoro' && (
                    <View>
                        <Text className="text-xs font-bold tracking-wider mb-2.5 px-0.5 uppercase" style={{ color: mutedColor }}>
                            FOCUS POMODORO TIMER
                        </Text>
                        <View
                            className="rounded-2xl border p-5 items-center"
                            style={{ backgroundColor: cardBg, borderColor }}
                        >
                            {/* Mode Pill Toggle */}
                            <View className="flex-row rounded-xl border p-1 mb-5" style={{ backgroundColor: surfaceBg, borderColor }}>
                                <TouchableOpacity
                                    onPress={() => switchPomodoroMode('focus')}
                                    className="px-4 py-1.5 rounded-lg"
                                    style={pomodoroMode === 'focus' ? { backgroundColor: isDark ? '#3b82f6' : '#2563eb' } : undefined}
                                >
                                    <Text
                                        className="text-xs font-semibold"
                                        style={{ color: pomodoroMode === 'focus' ? '#fff' : mutedColor }}
                                    >
                                        Focus (25m)
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => switchPomodoroMode('break')}
                                    className="px-4 py-1.5 rounded-lg"
                                    style={pomodoroMode === 'break' ? { backgroundColor: isDark ? '#10b981' : '#059669' } : undefined}
                                >
                                    <Text
                                        className="text-xs font-semibold"
                                        style={{ color: pomodoroMode === 'break' ? '#fff' : mutedColor }}
                                    >
                                        Break (5m)
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            {/* Digital Countdown Display */}
                            <View className="items-center mb-6">
                                <Text className="text-5xl font-extrabold tracking-widest text-center" style={{ color: theme.text }}>
                                    {formatTime(secondsLeft)}
                                </Text>
                                <Text className="text-xs font-bold tracking-wider mt-1 text-center" style={{ color: pomodoroMode === 'focus' ? '#3b82f6' : '#10b981' }}>
                                    {pomodoroMode === 'focus' ? '🎯 DEEP FOCUS SESSION' : '☕ SHORT BREAK'}
                                </Text>
                            </View>

                            {/* Controls */}
                            <View className="flex-row items-center gap-3 mb-5">
                                <TouchableOpacity
                                    onPress={() => setTimerRunning(!timerRunning)}
                                    activeOpacity={0.8}
                                    className="flex-row items-center px-7 py-3.5 rounded-2xl"
                                    style={{ backgroundColor: timerRunning ? '#ef4444' : '#3b82f6' }}
                                >
                                    <Ionicons
                                        name={timerRunning ? 'pause' : 'play'}
                                        size={20}
                                        color="#ffffff"
                                        className="mr-1.5"
                                    />
                                    <Text className="text-white text-sm font-bold ml-1.5">
                                        {timerRunning ? 'Pause' : 'Start Focus'}
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={resetTimer}
                                    activeOpacity={0.7}
                                    className="w-12 h-12 rounded-2xl border items-center justify-center"
                                    style={{ backgroundColor: surfaceBg, borderColor }}
                                >
                                    <Ionicons name="refresh" size={18} color={mutedColor} />
                                </TouchableOpacity>
                            </View>

                            <View className="flex-row items-center justify-center gap-1.5 border-t pt-3.5 w-full" style={{ borderTopColor: borderColor }}>
                                <Ionicons name="flame" size={16} color="#f97316" />
                                <Text className="text-xs" style={{ color: mutedColor }}>
                                    Sessions Completed Today: <Text className="font-bold" style={{ color: theme.text }}>{completedSessions}</Text>
                                </Text>
                            </View>
                        </View>
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

export default Study;
