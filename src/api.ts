import * as vscode from 'vscode';

export interface ScanResult {
    findings: Finding[];
    dependencies: Dependency[];
    stats: Stats;
}

export interface Finding {
    title: string;
    severity: string;
    description: string;
    line_start: number;
    line_end: number;
    file_path: string;
    fix_suggestion?: string;
    code_snippet?: string;
    example?: string;
    cwe?: string;
    pattern_id?: string;
}

export interface Dependency {
    name: string;
    version: string;
    vulnerabilities: number;
}

export interface Stats {
    totalIssues: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
}

export interface FixSuggestion {
    approach: string;
    code: string;
    confidence: number;
    effort: string;
    pros: string[];
    cons: string[];
}

export interface ApplyFixRequest {
    code: string;
    finding: Finding;
}

export interface ApplyFixResponse {
    success: boolean;
    fixed_code: string;
    line_start: number;
    line_end: number;
}

export class NexulaAPI {
    private baseUrl: string;
    private token: string | null = null;
    private context: vscode.ExtensionContext;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        const config = vscode.workspace.getConfiguration('nexula');
        this.baseUrl = config.get<string>('apiUrl', 'http://localhost:8000');
        this.token = context.globalState.get('nexula.token') || null;
    }

    isAuthenticated(): boolean {
        return this.token !== null;
    }

    async login(email: string, password: string): Promise<boolean> {
        try {
            const response = await fetch(`${this.baseUrl}/api/v1/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data: any = await response.json();
            if (data.access_token) {
                this.token = data.access_token;
                await this.context.globalState.update('nexula.token', this.token);
                return true;
            }
            return false;
        } catch (error) {
            return false;
        }
    }

    async logout(): Promise<void> {
        this.token = null;
        await this.context.globalState.update('nexula.token', null);
    }

    async scanCode(code: string, language: string, filePath: string): Promise<ScanResult> {
        console.log('API scanCode called');
        console.log('Endpoint:', `${this.baseUrl}/api/v1/ide-scanner/scan-code`);
        console.log('Token:', this.token ? 'Present' : 'Missing');
        
        try {
            const response = await fetch(`${this.baseUrl}/api/v1/ide-scanner/scan-code`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({ code, language, file_path: filePath })
            });
            
            console.log('Response status:', response.status);
            const result = await response.json() as ScanResult;
            console.log('API response:', JSON.stringify(result));
            return result;
        } catch (error) {
            console.error('API error:', error);
            return { findings: [], dependencies: [], stats: { totalIssues: 0, critical: 0, high: 0, medium: 0, low: 0 } };
        }
    }

    async scanWorkspace(files: { path: string; content: string; language: string }[]): Promise<ScanResult> {
        try {
            const response = await fetch(`${this.baseUrl}/api/v1/ide-scanner/scan-workspace`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({ files })
            });
            return await response.json() as ScanResult;
        } catch (error) {
            return { findings: [], dependencies: [], stats: { totalIssues: 0, critical: 0, high: 0, medium: 0, low: 0 } };
        }
    }

    async getQuickFix(finding: Finding): Promise<string> {
        const response = await fetch(`${this.baseUrl}/api/v1/ide-scanner/quick-fix`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.token}`
            },
            body: JSON.stringify({ finding })
        });
        const data: any = await response.json();
        return data.fix || '';
    }

    async applyFix(code: string, finding: Finding): Promise<{ success: boolean; fixed_code: string; line_start: number; line_end: number }> {
        try {
            const response = await fetch(`${this.baseUrl}/api/v1/ide-scanner/apply-fix`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({ code, finding })
            });
            const result = await response.json() as { success: boolean; fixed_code: string; line_start: number; line_end: number };
            return result;
        } catch (error) {
            console.error('Apply fix failed:', error);
            return { success: false, fixed_code: code, line_start: 0, line_end: 0 };
        }
    }

    async getSuggestions(finding: Finding): Promise<FixSuggestion[]> {
        try {
            const response = await fetch(`${this.baseUrl}/api/v1/ide-scanner/get-suggestions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({ finding })
            });
            const data = await response.json() as { suggestions: FixSuggestion[] };
            return data.suggestions || [];
        } catch (error) {
            console.error('Get suggestions failed:', error);
            return [];
        }
    }
}
