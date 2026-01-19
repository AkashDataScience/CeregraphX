
import React, { useEffect, useRef } from 'react';
import { Terminal, CheckCircle2, AlertCircle, Info } from 'lucide-react';

const LogViewer = ({ logs = [] }) => {
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    if (logs.length === 0) return null;

    return (
        <div className="rounded-lg border border-gray-200 bg-gray-50 overflow-hidden text-sm font-mono my-6">
            <div className="px-4 py-2 bg-white border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-500">
                    <Terminal className="w-4 h-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Agent Stream</span>
                </div>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                    {logs.length} step{logs.length !== 1 && 's'}
                </span>
            </div>

            <div
                ref={scrollRef}
                className="max-h-64 overflow-y-auto p-4 space-y-3 bg-gray-50/50"
            >
                {logs.map((log, i) => {
                    let Icon = Info;
                    let colorClass = "text-blue-500";

                    if (log.symbol?.includes('❌') || log.title.toLowerCase().includes('error')) {
                        Icon = AlertCircle;
                        colorClass = "text-red-500";
                    } else if (log.symbol?.includes('✅') || log.symbol?.includes('🟢')) {
                        Icon = CheckCircle2;
                        colorClass = "text-green-600";
                    }

                    return (
                        <div key={i} className="flex gap-3 group animate-fade-in">
                            <div className={`mt-0.5 shrink-0 opacity-80 ${colorClass}`}>
                                <Icon className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-gray-700 leading-relaxed break-words">{log.title}</p>
                                {log.payload && (
                                    <div className="mt-1.5 ml-1 pl-3 border-l-2 border-gray-200 text-xs text-gray-500 overflow-x-auto pb-1">
                                        <pre className="font-mono whitespace-pre-wrap break-all">
                                            {typeof log.payload === 'string'
                                                ? log.payload
                                                : JSON.stringify(log.payload, null, 2).slice(0, 300) + (JSON.stringify(log.payload).length > 300 ? '...' : '')}
                                        </pre>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default LogViewer;
