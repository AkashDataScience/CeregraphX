
import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Sparkles, Loader2, StopCircle } from 'lucide-react';
import LogViewer from './LogViewer';

const ChatInterface = () => {
    const [query, setQuery] = useState('');
    const [logs, setLogs] = useState([]);
    const [result, setResult] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);

    // Auto-scroll for logs and results
    const logsEndRef = useRef(null);

    useEffect(() => {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/api/ws/chat`;

        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
            console.log('Connected to CeregraphX Backend');
            setConnected(true);
        };

        ws.onclose = () => {
            console.log('Disconnected');
            setConnected(false);
        };

        ws.onmessage = (event) => {
            try {
                const msg = JSON.parse(event.data);

                if (msg.type === 'log') {
                    setLogs(prev => [...prev, msg]);
                }
                else if (msg.type === 'result') {
                    setResult(msg.content);
                    setIsThinking(false);
                }
                else if (msg.type === 'error') {
                    setLogs(prev => [...prev, { title: `Error: ${msg.message}`, symbol: '❌' }]);
                    setIsThinking(false);
                }
            } catch (e) {
                console.error("Failed to parse WS message", e);
            }
        };

        setSocket(ws);
        return () => ws.close();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!query.trim() || !connected) return;

        setLogs([]);
        setResult('');
        setIsThinking(true);

        socket.send(JSON.stringify({ query }));
    };

    return (
        <div className="flex flex-col h-full relative">

            {/* Main Canvas Area */}
            <div className="flex-1 overflow-y-auto p-8 md:p-12 scroll-smooth">
                <div className="max-w-4xl mx-auto space-y-12">

                    {/* Welcome / Empty State */}
                    {!result && logs.length === 0 && !isThinking && (
                        <div className="mt-20 text-center space-y-4 opacity-40">
                            <div className="inline-block p-4 rounded-full bg-gray-100 mb-4">
                                <Sparkles className="w-8 h-8 text-gray-400" />
                            </div>
                            <h2 className="text-2xl font-semibold text-gray-700">How can I help you today?</h2>
                        </div>
                    )}

                    {/* Active Logs / Thoughts */}
                    {(logs.length > 0 || isThinking) && (
                        <div className="space-y-4">
                            {!result && (
                                <div className="flex items-center gap-2 text-sm text-blue-600 font-medium animate-pulse">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Processing Request...</span>
                                </div>
                            )}
                            <LogViewer logs={logs} />
                        </div>
                    )}

                    {/* Final Result Card */}
                    {result && (
                        <div className="animate-fade-in group relative">
                            <div className="absolute -inset-2 bg-gradient-to-r from-blue-100 to-indigo-50 rounded-2xl opacity-50 blur-lg -z-10 group-hover:opacity-100 transition duration-500" />
                            <div className="bg-white border border-gray-100 rounded-xl p-8 shadow-sm">
                                <article className="prose prose-slate prose-lg max-w-none prose-headings:font-semibold prose-a:text-blue-600 hover:prose-a:text-blue-500">
                                    <ReactMarkdown>{result}</ReactMarkdown>
                                </article>
                            </div>
                        </div>
                    )}

                    <div ref={logsEndRef} />
                </div>
            </div>

            {/* Input Floating Dock */}
            <div className="p-6 md:p-8 bg-gradient-to-t from-white via-white to-transparent sticky bottom-0 z-10">
                <div className="max-w-3xl mx-auto relative shadow-2xl rounded-2xl bg-white border border-gray-200">
                    <form onSubmit={handleSubmit} className="flex flex-col">
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Ask detailed questions..."
                            className="w-full bg-transparent text-gray-800 placeholder-gray-400 px-6 py-4 rounded-t-2xl focus:outline-none text-base resize-none"
                            disabled={isThinking || !connected}
                            autoFocus
                        />
                        <div className="px-4 py-2 flex justify-between items-center border-t border-gray-50 bg-gray-50/50 rounded-b-2xl">
                            <div className="flex gap-2">
                                <span className={`text-xs px-2 py-0.5 rounded-full border ${connected ? 'bg-green-50 border-green-100 text-green-600' : 'bg-red-50 border-red-100 text-red-600'}`}>
                                    {connected ? 'System Online' : 'Connecting...'}
                                </span>
                            </div>
                            <button
                                type="submit"
                                disabled={!query.trim() || isThinking || !connected}
                                className="p-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white rounded-lg transition-all"
                            >
                                {isThinking ? <StopCircle className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                            </button>
                        </div>
                    </form>
                </div>
                <div className="text-center mt-2 text-[10px] text-gray-400">
                    CeregraphX AI Agent
                </div>
            </div>
        </div>
    );
};

export default ChatInterface;
