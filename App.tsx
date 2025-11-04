
import React, { useState, useCallback, useEffect } from 'react';
import { UrlInputForm } from './components/UrlInputForm';
import { AnalysisDisplay } from './components/AnalysisDisplay';
import { performExpertAnalysis } from './services/geminiService';
import { Status, AnalysisResult } from './types';
import { KeyIcon } from './components/icons/KeyIcon';

const API_KEY_SESSION_STORAGE = 'gemini-api-key';

const App: React.FC = () => {
    const [repoUrl, setRepoUrl] = useState<string>('');
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
    const [status, setStatus] = useState<Status>(Status.IDLE);
    const [error, setError] = useState<string | null>(null);
    
    const [apiKey, setApiKey] = useState<string>('');
    const [tempApiKey, setTempApiKey] = useState<string>('');

    useEffect(() => {
        const storedKey = sessionStorage.getItem(API_KEY_SESSION_STORAGE);
        if (storedKey) {
            setApiKey(storedKey);
        }
    }, []);

    const handleApiKeySubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (tempApiKey.trim()) {
            sessionStorage.setItem(API_KEY_SESSION_STORAGE, tempApiKey);
            setApiKey(tempApiKey);
        }
    };

    const handleAnalyze = useCallback(async () => {
        if (!repoUrl.trim() || !repoUrl.includes('github.com')) {
            setError("Please enter a valid GitHub repository URL.");
            setStatus(Status.ERROR);
            return;
        }

        setStatus(Status.LOADING);
        setError(null);
        setAnalysis(null);

        try {
            const result = await performExpertAnalysis(repoUrl, apiKey);
            setAnalysis(result);
            setStatus(Status.SUCCESS);
        } catch (err) {
            console.error("Analysis Error:", err);
            let errorMessage = err instanceof Error ? err.message : "An unknown error occurred during analysis.";

            if (errorMessage.includes('API key not valid')) {
                errorMessage = "Your API Key is invalid. Please enter a valid one to continue.";
                sessionStorage.removeItem(API_KEY_SESSION_STORAGE);
                setApiKey('');
            }
            
            setError(`Failed to analyze repository. ${errorMessage}`);
            setStatus(Status.ERROR);
        }
    }, [repoUrl, apiKey]);
    
    if (!apiKey) {
        return (
            <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 font-sans">
                <div className="w-full max-w-md bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-slate-700">
                    <h2 className="text-2xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 mb-2">
                        Enter Your API Key
                    </h2>
                    <p className="text-slate-400 text-center text-sm mb-6">
                        A Google Gemini API key is required to analyze projects. Your key is stored in your browser's session storage.
                    </p>
                    <form onSubmit={handleApiKeySubmit}>
                        <label htmlFor="api-key-input" className="sr-only">Gemini API Key</label>
                        <div className="relative">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <KeyIcon className="h-5 w-5 text-slate-400" />
                            </div>
                            <input
                                id="api-key-input"
                                type="password"
                                value={tempApiKey}
                                onChange={(e) => setTempApiKey(e.target.value)}
                                placeholder="Enter your Gemini API Key"
                                className="block w-full rounded-md border-0 bg-slate-700 py-3 pl-10 pr-3 text-white ring-1 ring-inset ring-slate-600 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm sm:leading-6 transition-all duration-200"
                                required
                            />
                        </div>
                        {error && <p className="text-red-400 text-sm mt-2 text-center">{error}</p>}
                        <button
                            type="submit"
                            className="w-full mt-6 inline-flex items-center justify-center gap-x-2 rounded-md bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600 transition-opacity duration-200"
                        >
                            Save and Continue
                        </button>
                    </form>
                     <p className="text-xs text-slate-500 text-center mt-4">
                        You can get a key from{' '}
                        <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
                            Google AI Studio
                        </a>.
                    </p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
            <header className="w-full max-w-6xl text-center mb-8">
                <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
                    AI Committee: Project Analysis
                </h1>
                <p className="mt-2 text-lg text-slate-400">
                    Three AI experts debate the commercial viability of your codebase.
                </p>
            </header>

            <main className="w-full max-w-6xl flex flex-col items-center gap-8">
                <div className="w-full bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl p-6 border border-slate-700 sticky top-4 z-10">
                    <UrlInputForm
                        repoUrl={repoUrl}
                        setRepoUrl={setRepoUrl}
                        onAnalyze={handleAnalyze}
                        isLoading={status === Status.LOADING}
                    />
                </div>

                <AnalysisDisplay
                    status={status}
                    analysis={analysis}
                    error={error}
                />
            </main>
            
            <footer className="w-full max-w-6xl text-center mt-auto pt-8">
                <p className="text-slate-500 text-sm">Powered by Google Gemini</p>
            </footer>
        </div>
    );
};

export default App;
