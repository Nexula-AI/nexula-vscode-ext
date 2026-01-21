import * as vscode from 'vscode';

export class DiagnosticsManager {
    private diagnosticCollection: vscode.DiagnosticCollection;

    constructor() {
        this.diagnosticCollection = vscode.languages.createDiagnosticCollection('nexula');
    }

    updateDiagnostics(uri: vscode.Uri, findings: any[]): void {
        const diagnostics: vscode.Diagnostic[] = [];

        for (const finding of findings) {
            const line = Math.max(0, (finding.line_start || 0));
            const range = new vscode.Range(
                new vscode.Position(line, 0),
                new vscode.Position(line, 1000)
            );
            
            const severity = this.getSeverity(finding.severity);
            const message = `[Nexula] ${finding.title}\n${finding.description || ''}\n\nSuggested Fix: ${finding.fix_suggestion || 'N/A'}`;
            
            const diagnostic = new vscode.Diagnostic(range, message, severity);
            diagnostic.source = 'Nexula AI';
            diagnostic.code = finding.cve_id || finding.scanner_type || 'SAST';
            
            diagnostics.push(diagnostic);
        }

        this.diagnosticCollection.set(uri, diagnostics);
    }

    clearAll(): void {
        this.diagnosticCollection.clear();
    }

    dispose(): void {
        this.diagnosticCollection.dispose();
    }

    private getSeverity(severity: string): vscode.DiagnosticSeverity {
        switch (severity.toLowerCase()) {
            case 'critical':
            case 'high':
                return vscode.DiagnosticSeverity.Error;
            case 'medium':
                return vscode.DiagnosticSeverity.Warning;
            case 'low':
            case 'info':
                return vscode.DiagnosticSeverity.Information;
            default:
                return vscode.DiagnosticSeverity.Warning;
        }
    }
}
