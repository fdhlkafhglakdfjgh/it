import React from 'react';
import { Status, AnalysisResult } from '../types';
import { ThumbsUpIcon } from './icons/ThumbsUpIcon';
import { ShieldExclamationIcon } from './icons/ShieldExclamationIcon';
import { WrenchScrewdriverIcon } from './icons/WrenchScrewdriverIcon';
import { CodeBlock } from './CodeBlock';

interface AnalysisDisplayProps {
    status: Status;
    analysis: AnalysisResult | null;
    error: string | null;
}

const ExpertCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="bg-slate-800/50 rounded-lg p-5 border border-slate-700 flex-1 min-w-[300px]">
        <h3 className="text-lg font-semibold text-cyan-400 flex items-center mb-3">
            {icon}
            <span className="ml-2">{title}</span>
        </h3>
        <div className="text-slate-300 space-y-3 text-sm">
            {children}
        </div>
    </div>
);

const Section: React.FC<{ title: string; items: string[] }> = ({ title, items }) => (
    <div>
        <h4 className="font-semibold text-slate-200 mb-2">{title}</h4>
        <ul className="list-none space-y-2">
            {items.map((item, i) => <ListItem key={i}>{item}</ListItem>)}
        </ul>
    </div>
);

const ListItem: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <li className="flex items-start">
        <svg className="h-4 w-4 mr-2.5 mt-1 flex-shrink-0 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{children}</span>
    </li>
);

const LoadingSkeleton: React.FC = () => (
    <div className="w-full animate-pulse space-y-6">
        <div className="flex flex-col md:flex-row gap-6">
            <div className="h-64 bg-slate-700 rounded-lg flex-1"></div>
            <div className="h-64 bg-slate-700 rounded-lg flex-1"></div>
        </div>
        <div className="h-80 bg-slate-700 rounded-lg"></div>
    </div>
);

export const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ status, analysis, error }) => {
    if (status === Status.LOADING) {
        return <LoadingSkeleton />;
    }

    if (status === Status.ERROR && error) {
        return (
            <div className="w-full text-center bg-red-900/50 border border-red-700 text-red-300 p-6 rounded-lg">
                <h3 className="font-bold text-lg mb-2">Analysis Failed</h3>
                <p>{error}</p>
            </div>
        );
    }
    
    if (status === Status.IDLE || !analysis) {
        return (
            <div className="w-full text-center text-slate-500 p-10 border-2 border-dashed border-slate-700 rounded-lg">
                <p>Enter a GitHub repository URL to begin the AI committee analysis.</p>
            </div>
        );
    }

    if (status === Status.SUCCESS && analysis) {
        const { commercial_advocate, risk_analyst, lead_architect } = analysis;
        return (
            <div className="w-full space-y-8">
                {/* --- DEBATE SECTION --- */}
                <div className="flex flex-col lg:flex-row gap-6">
                    <ExpertCard title="Commercial Advocate" icon={<ThumbsUpIcon className="w-6 h-6 text-green-400" />}>
                        <Section title="Strengths" items={commercial_advocate.strengths} />
                        <Section title="Opportunities" items={commercial_advocate.opportunities} />
                    </ExpertCard>
                    <ExpertCard title="Risk Analyst" icon={<ShieldExclamationIcon className="w-6 h-6 text-red-400" />}>
                        <Section title="Risks" items={risk_analyst.risks} />
                        <Section title="Technical Debt" items={risk_analyst.technical_debt} />
                        <Section title="License Issues" items={risk_analyst.license_issues} />
                    </ExpertCard>
                </div>

                {/* --- VERDICT SECTION --- */}
                <div className="bg-slate-800 rounded-2xl p-6 border-2 border-cyan-500/50 shadow-2xl">
                    <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 flex items-center mb-4">
                        <WrenchScrewdriverIcon className="w-8 h-8 mr-3" />
                        Lead Architect's Verdict
                    </h2>
                    
                    <div className="space-y-6">
                        <div>
                            <h4 className="font-semibold text-slate-200 mb-2 text-lg">Executive Summary</h4>
                            <p className="text-slate-300">{lead_architect.summary}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-slate-200 mb-2 text-lg">Actionable Steps</h4>
                            <ul className="list-none space-y-2">
                                {lead_architect.actionable_steps.map((step, i) => <ListItem key={i}>{step}</ListItem>)}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-slate-200 mb-2 text-lg">Code Suggestion</h4>
                            <p className="text-slate-400 text-sm mb-3">{lead_architect.code_suggestion.explanation}</p>
                            <CodeBlock 
                                code={lead_architect.code_suggestion.code}
                                language={lead_architect.code_suggestion.language}
                            />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return null;
};