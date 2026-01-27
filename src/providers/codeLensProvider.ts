import * as vscode from 'vscode';
import { Finding } from '../api';

export class NexulaCodeLensProvider implements vscode.CodeLensProvider {
    private findingsMap: Map<string, Finding[]> = new Map();
    private _onDidChangeCodeLenses = new vscode.EventEmitter<void>();
    public readonly onDidChangeCodeLenses = this._onDidChangeCodeLenses.event;

    updateFindings(uri: vscode.Uri, findings: Finding[]) {
        this.findingsMap.set(uri.toString(), findings);
        this._onDidChangeCodeLenses.fire();
    }

    provideCodeLenses(document: vscode.TextDocument): vscode.CodeLens[] {
        const findings = this.findingsMap.get(document.uri.toString()) || [];
        const codeLenses: vscode.CodeLens[] = [];

        for (const finding of findings) {
            const range = new vscode.Range(finding.line_start, 0, finding.line_start, 0);
            
            // Fix button
            if (finding.fix_suggestion) {
                codeLenses.push(new vscode.CodeLens(range, {
                    title: `🔧 Fix: ${finding.title}`,
                    command: 'nexula.applyFixInline',
                    arguments: [finding, document]
                }));
            }
            
            // Suggestions button
            codeLenses.push(new vscode.CodeLens(range, {
                title: '💡 Suggestions',
                command: 'nexula.viewSuggestions',
                arguments: [finding]
            }));
            
            // Details button
            codeLenses.push(new vscode.CodeLens(range, {
                title: '📋 Details',
                command: 'nexula.viewDetails',
                arguments: [finding]
            }));
            
            // Ignore button
            codeLenses.push(new vscode.CodeLens(range, {
                title: '🚫 Ignore',
                command: 'nexula.ignoreIssue',
                arguments: [finding]
            }));
        }

        return codeLenses;
    }
}
