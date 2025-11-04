
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, CommercialAdvocateAnalysis, RiskAnalystAnalysis, LeadArchitectAnalysis } from '../types';

const model = "gemini-2.5-pro"; // Use a powerful model for nuanced analysis

// --- Schemas for Each Expert ---

const commercialAdvocateSchema = {
    type: Type.OBJECT,
    properties: {
        strengths: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of 3-5 key strengths from a business/commercial perspective (e.g., scalability, modern stack, clear documentation)."
        },
        opportunities: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of 2-3 potential commercial opportunities or features that could be easily built upon the current foundation."
        }
    },
    required: ["strengths", "opportunities"]
};

const riskAnalystSchema = {
    type: Type.OBJECT,
    properties: {
        risks: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of 3-5 major risks for commercial use (e.g., security vulnerabilities, lack of tests, poor error handling)."
        },
        technical_debt: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of 2-3 specific examples of potential technical debt found in the architecture or code patterns."
        },
        license_issues: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Analysis of repository licenses. List any potential conflicts for commercial use, especially from dependencies. If none, state it clearly."
        }
    },
    required: ["risks", "technical_debt", "license_issues"]
};

const leadArchitectSchema = {
    type: Type.OBJECT,
    properties: {
        summary: {
            type: Type.STRING,
            description: "A balanced, executive-level summary (2-3 sentences) synthesizing the pros and cons for commercial viability."
        },
        actionable_steps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A prioritized list of the top 3-5 most critical actions to take to prepare this project for commercial launch."
        },
        code_suggestion: {
            type: Type.OBJECT,
            properties: {
                explanation: {
                    type: Type.STRING,
                    description: "A brief explanation of a critical problem and how the suggested code solves it (e.g., 'To improve deployment, here is a basic Dockerfile')."
                },
                code: {
                    type: Type.STRING,
                    description: "A concrete code snippet that addresses a key issue identified (e.g., a Dockerfile, a GitHub Actions workflow, a refactored function, a test case)."
                },
                language: {
                    type: Type.STRING,
                    description: "The language or type of the code snippet provided (e.g., 'typescript', 'dockerfile', 'yaml', 'python')."
                }
            },
            required: ["explanation", "code", "language"]
        }
    },
    required: ["summary", "actionable_steps", "code_suggestion"]
};

// --- API Call Functions ---

const callExpert = async (ai: GoogleGenAI, prompt: string, schema: object) => {
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: schema,
            temperature: 0.2, // Lower temperature for more factual, less creative analysis
        },
    });
    return JSON.parse(response.text.trim());
};

export const performExpertAnalysis = async (repoUrl: string, apiKey: string): Promise<AnalysisResult> => {
    if (!apiKey) {
        throw new Error("Google Gemini API Key is missing. Please provide it to continue.");
    }
    const ai = new GoogleGenAI({ apiKey });

    try {
        // --- Step 1 & 2: Parallel Analysis by Advocate and Analyst ---
        const commercialPrompt = `You are an expert in software commercialization. Analyze the GitHub repository at ${repoUrl}. Focus ONLY on its strengths and business potential. Ignore all weaknesses.`;
        const riskPrompt = `You are an expert in software risk and compliance. Analyze the GitHub repository at ${repoUrl}. Focus ONLY on its weaknesses, security flaws, technical debt, and license risks for commercial use. Ignore all strengths.`;

        const [commercialResult, riskResult] = await Promise.all([
            callExpert(ai, commercialPrompt, commercialAdvocateSchema) as Promise<CommercialAdvocateAnalysis>,
            callExpert(ai, riskPrompt, riskAnalystSchema) as Promise<RiskAnalystAnalysis>
        ]);

        // --- Step 3: Synthesis by Lead Architect ---
        const architectPrompt = `
            You are a Lead Software Architect tasked with making a final recommendation. 
            You have received two conflicting reports on the project at ${repoUrl}.
            
            Report 1: Commercial Advocate's Findings (Strengths & Opportunities):
            ${JSON.stringify(commercialResult, null, 2)}
            
            Report 2: Risk Analyst's Findings (Weaknesses & Dangers):
            ${JSON.stringify(riskResult, null, 2)}
            
            Your task is to synthesize these reports into a single, balanced, and actionable conclusion. Provide a final verdict and a concrete path forward. Do not simply repeat the points; integrate them into a coherent strategy.
        `;

        const architectResult = await callExpert(ai, architectPrompt, leadArchitectSchema) as LeadArchitectAnalysis;
        
        return {
            commercial_advocate: commercialResult,
            risk_analyst: riskResult,
            lead_architect: architectResult
        };

    } catch (error) {
        console.error("Error during multi-expert analysis:", error);
        if (error instanceof Error && (error.message.includes('API key not valid') || error.message.includes('[400]'))) {
             throw new Error("API key not valid. Please check your key and try again.");
        }
        throw new Error("The AI model committee failed to reach a consensus. Please try again.");
    }
};
