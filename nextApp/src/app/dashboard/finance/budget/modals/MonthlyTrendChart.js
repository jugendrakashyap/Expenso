import { useState, useMemo } from 'react'

export default function MonthlyTrendChart({ entries, monthFilter }) {
    const W = 700, H = 220, PL = 56, PR = 16, PT = 20, PB = 36;
    const cW = W - PL - PR, cH = H - PT - PB;

    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    // ⚠ All hooks must be declared before any conditional returns
    const [hovered, setHovered] = useState(null);

    const data = useMemo(() => {
        const map = {};
        const isDaily = monthFilter !== 'All';
        entries.forEach(item => {
            const d = new Date(item.date);
            const key = isDaily
                ? `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
                : `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`;

            if (!map[key]) {
                map[key] = {
                    income: 0,
                    expense: 0,
                    label: isDaily ? `${d.getDate()} ${MONTHS[d.getMonth()]}` : `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
                };
            }
            map[key].income += Number(item.amount) || 0;
            item.expenses?.forEach(exp => { map[key].expense += Number(exp.amount) || 0; });
        });
        return Object.entries(map).sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
    }, [entries, monthFilter]);

    if (data.length === 0) return (
        <div className="flex items-center justify-center h-40 text-sm text-text-muted">
            No data for selected filters
        </div>
    );

    const maxVal = Math.max(...data.flatMap(d => [d.income, d.expense]), 1);
    const xStep = data.length > 1 ? cW / (data.length - 1) : cW;
    const yScale = v => PT + cH - (v / maxVal) * cH;
    const xPos = i => PL + (data.length > 1 ? i * xStep : cW / 2);

    const toPath = (key) => data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i)} ${yScale(d[key])}`).join(' ');
    const toArea = (key) => {
        const last = data.length - 1;
        return `${toPath(key)} L ${xPos(last)} ${H - PB} L ${xPos(0)} ${H - PB} Z`;
    };

    const gridVals = [0, 0.25, 0.5, 0.75, 1].map(f => Math.round(maxVal * f));

    return (
        <div className="relative w-full overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-80">
                <defs>
                    <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22c55e" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ef4444" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                    </linearGradient>
                </defs>

                {/* Grid */}
                {gridVals.map((v, i) => {
                    const y = yScale(v);
                    return (
                        <g key={i}>
                            <line x1={PL} y1={y} x2={W - PR} y2={y} className="stroke-border" strokeWidth="1" strokeDasharray="4 3" />
                            <text x={PL - 6} y={y + 4} textAnchor="end" fontSize="10" className="fill-text-muted">
                                {v >= 1000 ? `${Math.round(v / 1000)}k` : v}
                            </text>
                        </g>
                    );
                })}

                {/* Areas */}
                <path d={toArea('income')} fill="url(#incGrad)" />
                <path d={toArea('expense')} fill="url(#expGrad)" />

                {/* Lines */}
                <path d={toPath('income')} className="stroke-green-500" strokeWidth="1" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <path d={toPath('expense')} className="stroke-red-500" strokeWidth="1" fill="none" strokeLinecap="round" strokeLinejoin="round" />

                {/* Points + hover */}
                {data.map((d, i) => {
                    const x = xPos(i);
                    const isH = hovered === i;
                    return (
                        <g key={i} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} className="cursor-pointer">
                            <rect x={x - 20} y={PT} width={40} height={cH} fill="transparent" />
                            {isH && <line x1={x} y1={PT} x2={x} y2={H - PB} className="stroke-border" strokeWidth="1" strokeDasharray="3 2" />}
                            <circle cx={x} cy={yScale(d.income)} r={isH ? 5 : 4} className="fill-green-500 stroke-white" strokeWidth="2" />
                            <circle cx={x} cy={yScale(d.expense)} r={isH ? 5 : 4} className="fill-red-500 stroke-white" strokeWidth="2" />
                            {isH && (
                                <g>
                                    <rect x={Math.min(x - 4, W - 130)} y={PT} width={120} height={52} rx="6" className="fill-surface stroke-border" strokeWidth="1" />
                                    <text x={Math.min(x - 4, W - 130) + 8} y={PT + 16} fontSize="10" fontWeight="600" className="fill-text">{d.label}</text>
                                    <text x={Math.min(x - 4, W - 130) + 8} y={PT + 30} fontSize="10" className="fill-green-500">↑ ₹{d.income.toLocaleString()}</text>
                                    <text x={Math.min(x - 4, W - 130) + 8} y={PT + 44} fontSize="10" className="fill-red-500">↓ ₹{d.expense.toLocaleString()}</text>
                                </g>
                            )}
                            {data.length <= 8 && (
                                <text x={x} y={H - PB + 14} textAnchor="middle" fontSize="9" className="fill-text-muted">{d.label}</text>
                            )}
                        </g>
                    );
                })}

                {/* Legend */}
                <g>
                    <circle cx={PL} cy={H - 6} r={4} className="fill-green-500" />
                    <text x={PL + 8} y={H - 2} fontSize="10" className="fill-text-muted">Income</text>
                    <circle cx={PL + 65} cy={H - 6} r={4} className="fill-red-500" />
                    <text x={PL + 73} y={H - 2} fontSize="10" className="fill-text-muted">Expenses</text>
                </g>
            </svg>
        </div>
    )
}
