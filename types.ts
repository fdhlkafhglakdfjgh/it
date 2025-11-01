export enum Status {
    IDLE = 'idle',
    LOADING = 'loading',
    SUCCESS = 'success',
    ERROR = 'error',
}

export interface CommercialAdvocateAnalysis {
    strengths: string[];
    opportunities: string[];
}

export interface RiskAnalystAnalysis {
    risks: string[];
    technical_debt: string[];
    license_issues: string[];
}

export interface CodeSuggestion {
    explanation: string;
    code: string;
    language: string;
}

export interface LeadArchitectAnalysis {
    summary: string;
    actionable_steps: string[];
    code_suggestion: CodeSuggestion;
}

export interface AnalysisResult {
    commercial_advocate: CommercialAdvocateAnalysis;
    risk_analyst: RiskAnalystAnalysis;
    lead_architect: LeadArchitectAnalysis;
}