
import React from 'react';
import { GithubIcon } from './icons/GithubIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { Loader } from './Loader';

interface UrlInputFormProps {
    repoUrl: string;
    setRepoUrl: (url: string) => void;
    onAnalyze: () => void;
    isLoading: boolean;
}

export const UrlInputForm: React.FC<UrlInputFormProps> = ({ repoUrl, setRepoUrl, onAnalyze, isLoading }) => {
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAnalyze();
    };

    return (
        <form onSubmit={handleSubmit} className="w-full">
            <label htmlFor="github-url" className="block text-sm font-medium text-slate-300 mb-2">
                GitHub Repository URL
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-grow">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                         <GithubIcon className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                        type="url"
                        id="github-url"
                        value={repoUrl}
                        onChange={(e) => setRepoUrl(e.target.value)}
                        placeholder="https://github.com/facebook/react"
                        className="block w-full rounded-md border-0 bg-slate-700 py-3 pl-10 pr-3 text-white ring-1 ring-inset ring-slate-600 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm sm:leading-6 transition-all duration-200"
                        disabled={isLoading}
                        required
                    />
                </div>
                <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-x-2 rounded-md bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity duration-200"
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <>
                            <Loader />
                            Analyzing...
                        </>
                    ) : (
                        <>
                            <SparklesIcon className="h-5 w-5" />
                            Analyze Project
                        </>
                    )}
                </button>
            </div>
        </form>
    );
};
