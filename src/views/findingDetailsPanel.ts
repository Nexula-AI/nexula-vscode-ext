import * as vscode from 'vscode';
import { Finding } from '../api';

export class FindingDetailsPanel {
    public static currentPanel: FindingDetailsPanel | undefined;
    private readonly _panel: vscode.WebviewPanel;
    private _disposables: vscode.Disposable[] = [];

    private constructor(panel: vscode.WebviewPanel, finding: Finding) {
        this._panel = panel;
        this._panel.webview.html = this._getHtmlContent(finding);
        
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
    }

    public static show(finding: Finding) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;

        if (FindingDetailsPanel.currentPanel) {
            FindingDetailsPanel.currentPanel._panel.reveal(column);
            FindingDetailsPanel.currentPanel._panel.webview.html = 
                FindingDetailsPanel.currentPanel._getHtmlContent(finding);
        } else {
            const panel = vscode.window.createWebviewPanel(
                'nexulaFindingDetails',
                'Nexula: Finding Details',
                column || vscode.ViewColumn.Two,
                {
                    enableScripts: true,
                    retainContextWhenHidden: true
                }
            );

            FindingDetailsPanel.currentPanel = new FindingDetailsPanel(panel, finding);
        }
    }

    private _getHtmlContent(finding: Finding): string {
        const severityColor = finding.severity === 'Critical' ? '#dc2626' :
                             finding.severity === 'High' ? '#ea580c' :
                             finding.severity === 'Medium' ? '#f59e0b' : '#3b82f6';

        return `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            padding: 20px;
            line-height: 1.6;
            color: var(--vscode-foreground);
            background: var(--vscode-editor-background);
        }
        .header {
            border-bottom: 2px solid ${severityColor};
            padding-bottom: 15px;
            margin-bottom: 20px;
        }
        .severity-badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 12px;
            background: ${severityColor};
            color: white;
            font-weight: bold;
            font-size: 12px;
            margin-left: 10px;
        }
        .section {
            margin: 20px 0;
            padding: 15px;
            background: var(--vscode-editor-inactiveSelectionBackground);
            border-radius: 8px;
        }
        .section-title {
            font-weight: bold;
            font-size: 16px;
            margin-bottom: 10px;
            color: ${severityColor};
        }
        pre {
            background: var(--vscode-textCodeBlock-background);
            padding: 12px;
            border-radius: 6px;
            overflow-x: auto;
            border-left: 3px solid ${severityColor};
        }
        code {
            font-family: 'Courier New', monospace;
            font-size: 13px;
        }
        .button {
            background: ${severityColor};
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 6px;
            cursor: pointer;
            font-weight: bold;
            margin-right: 10px;
        }
        .button:hover {
            opacity: 0.9;
        }
        .meta {
            display: flex;
            gap: 20px;
            margin: 15px 0;
        }
        .meta-item {
            display: flex;
            flex-direction: column;
        }
        .meta-label {
            font-size: 11px;
            text-transform: uppercase;
            opacity: 0.7;
        }
        .meta-value {
            font-weight: bold;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>
            ${finding.title}
            <span class="severity-badge">${finding.severity}</span>
        </h1>
        <div class="meta">
            <div class="meta-item">
                <span class="meta-label">File</span>
                <span class="meta-value">${finding.file_path}</span>
            </div>
            <div class="meta-item">
                <span class="meta-label">Line</span>
                <span class="meta-value">${finding.line_start + 1}</span>
            </div>
            ${finding.cwe ? `
            <div class="meta-item">
                <span class="meta-label">CWE</span>
                <span class="meta-value">${finding.cwe}</span>
            </div>
            ` : ''}
        </div>
    </div>

    <div class="section">
        <div class="section-title">📋 Description</div>
        <p>${finding.description}</p>
    </div>

    ${finding.code_snippet ? `
    <div class="section">
        <div class="section-title">🔍 Vulnerable Code</div>
        <pre><code>${this._escapeHtml(finding.code_snippet)}</code></pre>
    </div>
    ` : ''}

    ${finding.fix_suggestion ? `
    <div class="section">
        <div class="section-title">💡 How to Fix</div>
        <p>${finding.fix_suggestion}</p>
    </div>
    ` : ''}

    ${finding.example ? `
    <div class="section">
        <div class="section-title">✅ Secure Example</div>
        <pre><code>${this._escapeHtml(finding.example)}</code></pre>
    </div>
    ` : ''}

    <div style="margin-top: 30px;">
        <button class="button" onclick="applyFix()">🔧 Apply Fix</button>
        <button class="button" onclick="viewSuggestions()">💡 View Suggestions</button>
    </div>

    <script>
        const vscode = acquireVsCodeApi();
        
        function applyFix() {
            vscode.postMessage({ command: 'applyFix' });
        }
        
        function viewSuggestions() {
            vscode.postMessage({ command: 'viewSuggestions' });
        }
    </script>
</body>
</html>`;
    }

    private _escapeHtml(text: string): string {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    public dispose() {
        FindingDetailsPanel.currentPanel = undefined;
        this._panel.dispose();
        while (this._disposables.length) {
            const disposable = this._disposables.pop();
            if (disposable) {
                disposable.dispose();
            }
        }
    }
}
