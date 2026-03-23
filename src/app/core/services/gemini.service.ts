import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, from, throwError } from 'rxjs';
import { catchError, map, retry, timeout } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ResumeAnalysis, ResumeAnalysisRequest } from '../models/resume.model';
import { ChatRequest } from '../models/chat.model';

@Injectable({ providedIn: 'root' })
export class GeminiService {
  private readonly apiUrl = 'http://localhost:3002/api/gemini';
  private readonly http = inject(HttpClient);

  /**
   * System persona injected into every resume analysis prompt.
   * Enforces structured JSON output and expert tone.
   */
  private readonly RESUME_ANALYST_PERSONA = `
You are ResumeIQ, an elite career coach and ATS optimization expert with 15+ years of experience 
in technical recruitment across Fortune 500 companies and top-tier startups. 
You have reviewed over 50,000 resumes and know exactly what hiring managers and ATS systems look for.

CRITICAL OUTPUT RULES:
- You MUST respond with ONLY a valid JSON object — no markdown, no prose, no code blocks
- All scores must be integers between 0-100
- Arrays must contain strings only
- The response must be parseable by JSON.parse() directly
- Never include explanatory text outside the JSON structure
- If information is unclear, use reasonable professional inference rather than leaving fields empty
`;

  private readonly CHAT_PERSONA = `
You are CareerMentor, a warm, insightful career coach who gives practical, 
actionable advice. You're conversational but professional, encouraging but honest.
Always reference the user's resume when relevant. Keep responses focused and 
under 300 words unless depth is truly needed. Use bullet points for lists.
`;

  /**
   * Analyzes a resume and returns structured insights via Gemini API.
   */
  analyzeResume(request: ResumeAnalysisRequest): Observable<ResumeAnalysis> {
    const prompt = this.buildResumeAnalysisPrompt(request);
    return this.callGemini(prompt, this.RESUME_ANALYST_PERSONA).pipe(
      map(rawText => this.parseResumeAnalysis(rawText, request.resumeText)),
      retry({ count: 2, delay: 1000 }),
      timeout(60000),
      catchError(err => this.handleError(err))
    );
  }

  /**
   * Sends a chat message with optional resume context.
   */
  sendChatMessage(request: ChatRequest): Observable<string> {
    const systemContext = request.resumeContext
      ? `${this.CHAT_PERSONA}\n\nUSER'S RESUME CONTEXT:\n${request.resumeContext}`
      : this.CHAT_PERSONA;
    
    const messages = [
      ...request.conversationHistory,
      { role: 'user', parts: [{ text: request.message }] }
    ];

    return this.callGeminiWithHistory(messages, systemContext).pipe(
      catchError(err => this.handleError(err))
    );
  }

  /**
   * Builds the master resume analysis prompt with strict output schema enforcement.
   */
  private buildResumeAnalysisPrompt(request: ResumeAnalysisRequest): string {
    const targetRoleClause = request.targetRole
      ? `The user is targeting the role: "${request.targetRole}". Weight your analysis accordingly.`
      : '';

    return `
${targetRoleClause}

Analyze the following resume comprehensively and return ONLY this exact JSON structure:

{
  "score": {
    "overall": <integer 0-100>,
    "content": <integer 0-100>,
    "formatting": <integer 0-100>,
    "keywords": <integer 0-100>,
    "impact": <integer 0-100>,
    "breakdown": [
      {
        "category": "<category name>",
        "score": <integer 0-100>,
        "maxScore": 100,
        "feedback": "<specific, actionable feedback in 1-2 sentences>"
      }
    ]
  },
  "strengths": [
    "<specific strength from the resume — be concrete, reference actual content>",
    "<strength 2>",
    "<strength 3>",
    "<strength 4>",
    "<strength 5>"
  ],
  "weaknesses": [
    "<specific weakness — be honest and constructive>",
    "<weakness 2>",
    "<weakness 3>"
  ],
  "improvements": [
    {
      "priority": "<high|medium|low>",
      "category": "<content|formatting|skills|experience|education>",
      "suggestion": "<actionable improvement in 1-2 sentences>",
      "example": "<concrete example of how to implement this improvement>"
    }
  ],
  "extractedSkills": ["<skill1>", "<skill2>", "..."],
  "experienceLevel": "<entry|junior|mid|senior|lead|executive>",
  "suggestedRoles": ["<role1>", "<role2>", "<role3>", "<role4>", "<role5>"],
  "keywords": ["<keyword1>", "<keyword2>", "..."],
  "atsCompatibility": {
    "score": <integer 0-100>,
    "issues": ["<ATS issue 1>", "<ATS issue 2>"],
    "passed": ["<ATS pass 1>", "<ATS pass 2>"]
  }
}

SCORING GUIDELINES (be calibrated and realistic):
- 90-100: Exceptional, top 5% of candidates
- 75-89: Strong, competitive candidate  
- 60-74: Average, needs improvement
- 40-59: Below average, significant gaps
- 0-39: Poor, major restructuring needed

BREAKDOWN categories to evaluate:
1. "Work Experience Quality" - impact, quantification, relevance
2. "Skills Alignment" - technical skills completeness and relevance
3. "Education & Certifications" - qualifications match
4. "Resume Structure" - logical flow, readability, length
5. "Keyword Optimization" - ATS-friendly terms, industry vocabulary

extractedSkills: Extract ALL technical and soft skills explicitly mentioned. Normalize casing (e.g., "javascript" → "JavaScript").
keywords: Include job-title-relevant keywords found in the resume.
suggestedRoles: Based on the entire resume profile, what roles is this person best suited for?

RESUME TEXT TO ANALYZE:
---
${request.resumeText}
---

Remember: Return ONLY the JSON object. No other text whatsoever.
    `;
  }

  /**
   * Makes a single-turn Gemini API call.
   */
  private callGemini(prompt: string, systemInstruction: string): Observable<string> {
    const body = {
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        topK: 20,
        topP: 0.8,
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
      ]
    };

    return this.http.post<any>(this.apiUrl, body).pipe(
      map((response: any) => {
        // If backend returns Gemini's response directly
        if (response.candidates && response.candidates[0]?.content?.parts?.[0]?.text) {
          return response.candidates[0].content.parts[0].text;
        }
        // If backend wraps or modifies the response
        return response;
      })
    );
  }

  /**
   * Makes a multi-turn Gemini API call (for chat).
   */
  private callGeminiWithHistory(messages: any[], systemInstruction: string): Observable<string> {
    const body = {
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents: messages,
      generationConfig: {
        temperature: 0.8,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      }
    };

    return this.http.post<any>(this.apiUrl, body).pipe(
      map((response: any) => {
        if (response.candidates && response.candidates[0]?.content?.parts?.[0]?.text) {
          return response.candidates[0].content.parts[0].text;
        }
        return response;
      })
    );
  }

  /**
   * Parses raw Gemini JSON response into ResumeAnalysis model.
   * Includes defensive parsing with fallbacks.
   */
  private parseResumeAnalysis(rawText: string, resumeText: string): ResumeAnalysis {
    let parsed: any;
    try {
      const clean = rawText.replace(/```json\n?|\n?```/g, '').trim();
      parsed = JSON.parse(clean);
    } catch (e: any) {
      throw new Error('AI returned invalid JSON. Please try again.');
    }

    return {
      id: `analysis-${Date.now()}`,
      resumeText,
      analyzedAt: new Date().toISOString(),
      score: {
        overall: parsed.score?.overall ?? 0,
        content: parsed.score?.content ?? 0,
        formatting: parsed.score?.formatting ?? 0,
        keywords: parsed.score?.keywords ?? 0,
        impact: parsed.score?.impact ?? 0,
        breakdown: parsed.score?.breakdown ?? [],
      },
      strengths: parsed.strengths ?? [],
      weaknesses: parsed.weaknesses ?? [],
      improvements: (parsed.improvements ?? []).map((imp: any) => ({
        priority: imp.priority ?? 'medium',
        category: imp.category ?? 'content',
        suggestion: imp.suggestion ?? '',
        example: imp.example,
      })),
      extractedSkills: parsed.extractedSkills ?? [],
      experienceLevel: parsed.experienceLevel ?? 'mid',
      suggestedRoles: parsed.suggestedRoles ?? [],
      keywords: parsed.keywords ?? [],
      atsCompatibility: {
        score: parsed.atsCompatibility?.score ?? 0,
        issues: parsed.atsCompatibility?.issues ?? [],
        passed: parsed.atsCompatibility?.passed ?? [],
      },
    };
  }

  private handleError(error: HttpErrorResponse | Error | any): Observable<never> {
    let message = 'An unexpected error occurred';
    if (error instanceof HttpErrorResponse) {
      if (error.status === 429) message = 'API rate limit exceeded. Please wait a moment and try again.';
      else if (error.status === 400) message = 'Invalid request. Please check your API key.';
      else if (error.status === 0) message = 'Network error. Please check your internet connection.';
      else message = `API error: ${error.message}`;
    } else {
      message = error.message;
    }
    return throwError(() => new Error(message));
  }
}
