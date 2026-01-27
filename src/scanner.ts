import * as vscode from 'vscode';
import { NexulaAPI, ScanResult, Finding } from './api';
import { DiagnosticsManager } from './diagnostics';

export class SecurityScanner {
    private issuesCache: Map<string, Finding[]> = new Map();
    public hoverProvider?: any;

    constructor(
        private api: NexulaAPI,
        private diagnosticsManager: DiagnosticsManager
    ) {}

    async scanFile(document: vscode.TextDocument): Promise<ScanResult> {
        const code = document.getText();
        const language = document.languageId;
        const filePath = document.uri.fsPath;
        
        console.log('Scanning file:', filePath);
        console.log('Code length:', code.length);
        console.log('Language:', language);
        
        const result = await this.api.scanCode(code, language, filePath);
        console.log('Scan result:', JSON.stringify(result));
        console.log('Findings count:', result.findings?.length || 0);
        
        if (result.findings && result.findings.length > 0) {
            // Store findings with full data
            this.issuesCache.set(filePath, result.findings);
            this.diagnosticsManager.updateDiagnostics(document.uri, result.findings);
            
            // Update hover provider with findings
            if (this.hoverProvider) {
                this.hoverProvider.updateFindings(document.uri, result.findings);
            }
            
            // Update CodeLens provider with findings
            if ((this as any).codeLensProvider) {
                (this as any).codeLensProvider.updateFindings(document.uri, result.findings);
            }
        } else {
            // Clear diagnostics if no findings
            this.issuesCache.delete(filePath);
            this.diagnosticsManager.updateDiagnostics(document.uri, []);
            
            if (this.hoverProvider) {
                this.hoverProvider.updateFindings(document.uri, []);
            }
            
            if ((this as any).codeLensProvider) {
                (this as any).codeLensProvider.updateFindings(document.uri, []);
            }
        }
        
        return result;
    }

    async scanWorkspace(): Promise<ScanResult> {
        const files: { path: string; content: string; language: string }[] = [];
        const workspaceFiles = await vscode.workspace.findFiles('**/*.{py,js,ts,java,go}', '**/node_modules/**', 100);
        
        for (const file of workspaceFiles) {
            const document = await vscode.workspace.openTextDocument(file);
            files.push({
                path: file.fsPath,
                content: document.getText(),
                language: document.languageId
            });
        }
        
        const result = await this.api.scanWorkspace(files);
        return result;
    }

    async getQuickFix(issue: any): Promise<string> {
        return await this.api.getQuickFix(issue);
    }

    async ignoreIssue(issue: any): Promise<void> {
        vscode.window.showInformationMessage('Issue ignored');
    }

    getIssuesForFile(uri: vscode.Uri): Finding[] {
        return this.issuesCache.get(uri.fsPath) || [];
    }
}
