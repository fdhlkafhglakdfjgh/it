import React, { useState, useCallback } from 'react';
import { UrlInputForm } from './components/UrlInputForm';
import { AnalysisDisplay } from './components/AnalysisDisplay';
import { performExpertAnalysis } from './services/geminiService';
import { Status, AnalysisResult } from './types';

const App: React.FC = () => {
    const [repoUrl, setRepoUrl] = useState<string>('');
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
    const [status, setStatus] = useState<Status>(Status.IDLE);
    const [error, setError] = useState<string | null>(null);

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
            const result = await performExpertAnalysis(repoUrl);
            setAnalysis(result);
            setStatus(Status.SUCCESS);
        } catch (err) {
            console.error("Analysis Error:", err);
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred during analysis.";
            setError(`Failed to analyze repository. ${errorMessage}`);
            setStatus(Status.ERROR);
        }
    }, [repoUrl]);
    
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