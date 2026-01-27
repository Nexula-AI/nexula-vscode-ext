import * as vscode from 'vscode';

export interface CustomRule {
    id: string;
    name: string;
    pattern: string;
    severity: 'Critical' | 'High' | 'Medium' | 'Low';
    description: string;
    fix_suggestion: string;
    enabled: boolean;
}

export class CustomRulesPanel {
    public static currentPanel: CustomRulesPanel | undefined;
    private readonly _panel: vscode.WebviewPanel;
    private _disposables: vscode.Disposable[] = [];
    private context: vscode.ExtensionContext;

    private constructor(panel: vscode.WebviewPanel, context: vscode.ExtensionContext) {
        this._panel = panel;
        this.context = context;
        this._panel.webview.html = this._getHtmlContent();
        
        this._panel.webview.onDidReceiveMessage(
            message => this._handleMessage(message),
            null,
            this._disposables
        );
        
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
    }

    public static show(context: vscode.ExtensionContext) {
        if (CustomRulesPanel.currentPanel) {
            CustomRulesPanel.currentPanel._panel.reveal(vscode.ViewColumn.One);
        } else {
            const panel = vscode.window.createWebviewPanel(
                'nexulaCustomRules',
                'Nexula: Custom Rules Editor',
                vscode.ViewColumn.One,
                {
                    enableScripts: true,
                    retainContextWhenHidden: true
                }
            );

            CustomRulesPanel.currentPanel = new CustomRulesPanel(panel, context);
        }
    }

    private async _handleMessage(message: any) {
        switch (message.command) {
            case 'saveRule':
                await this._saveRule(message.rule);
                break;
            case 'deleteRule':
                await this._deleteRule(message.ruleId);
                break;
            case 'loadRules':
                const rules = await this._loadRules();
                this._panel.webview.postMessage({ command: 'rulesLoaded', rules });
                break;
        }
    }

    private async _saveRule(rule: CustomRule) {
        const rules = await this._loadRules();
        const existingIndex = rules.findIndex(r => r.id === rule.id);
        
        if (existingIndex >= 0) {
            rules[existingIndex] = rule;
        } else {
            rule.id = Date.now().toString();
            rules.push(rule);
        }
        
        await this.context.globalState.update('nexula.customRules', rules);
        vscode.window.showInformationMessage('Rule saved successfully');
        this._panel.webview.postMessage({ command: 'rulesLoaded', rules });
    }

    private async _deleteRule(ruleId: string) {
        let rules = await this._loadRules();
        rules = rules.filter(r => r.id !== ruleId);
        await this.context.globalState.update('nexula.customRules', rules);
        vscode.window.showInformationMessage('Rule deleted');
        this._panel.webview.postMessage({ command: 'rulesLoaded', rules });
    }

    private async _loadRules(): Promise<CustomRule[]> {
        return this.context.globalState.get('nexula.customRules', []);
    }

    private _getHtmlContent(): string {
        return `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            padding: 20px;
            color: var(--vscode-foreground);
            background: var(--vscode-editor-background);
        }
        .form-group {
            margin: 15px 0;
        }
        label {
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
        }
        input, select, textarea {
            width: 100%;
            padding: 8px;
            background: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border: 1px solid var(--vscode-input-border);
            border-radius: 4px;
        }
        textarea {
            min-height: 80px;
            font-family: monospace;
        }
        button {
            background: #007acc;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 4px;
            cursor: pointer;
            margin-right: 10px;
        }
        button:hover {
            background: #005a9e;
        }
        .rule-item {
            background: var(--vscode-editor-inactiveSelectionBackground);
            padding: 15px;
            margin: 10px 0;
            border-radius: 6px;
            border-left: 3px solid #007acc;
        }
        .rule-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .severity-badge {
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: bold;
        }
        .critical { background: #dc2626; color: white; }
        .high { background: #ea580c; color: white; }
        .medium { background: #f59e0b; color: white; }
        .low { background: #3b82f6; color: white; }
    </style>
</head>
<body>
    <h1>Custom Security Rules</h1>
    
    <div id="ruleForm">
        <h2>Add/Edit Rule</h2>
        <div class="form-group">
            <label>Rule Name</label>
            <input type="text" id="ruleName" placeholder="e.g., Insecure Random">
        </div>
        <div class="form-group">
            <label>Pattern (Regex)</label>
            <input type="text" id="rulePattern" placeholder="e.g., random\\.">
        </div>
        <div class="form-group">
            <label>Severity</label>
            <select id="ruleSeverity">
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
            </select>
        </div>
        <div class="form-group">
            <label>Description</label>
            <textarea id="ruleDescription" placeholder="Describe the security issue..."></textarea>
        </div>
        <div class="form-group">
            <label>Fix Suggestion</label>
            <textarea id="ruleFix" placeholder="How to fix this issue..."></textarea>
        </div>
        <button onclick="saveRule()">Save Rule</button>
        <button onclick="clearForm()">Clear</button>
    </div>

    <h2>Existing Rules</h2>
    <div id="rulesList"></div>

    <script>
        const vscode = acquireVsCodeApi();
        let currentRuleId = null;

        window.addEventListener('message', event => {
            const message = event.data;
            if (message.command === 'rulesLoaded') {
                displayRules(message.rules);
            }
        });

        function saveRule() {
            const rule = {
                id: currentRuleId,
                name: document.getElementById('ruleName').value,
                pattern: document.getElementById('rulePattern').value,
                severity: document.getElementById('ruleSeverity').value,
                description: document.getElementById('ruleDescription').value,
                fix_suggestion: document.getElementById('ruleFix').value,
                enabled: true
            };
            
            if (!rule.name || !rule.pattern) {
                alert('Name and Pattern are required');
                return;
            }
            
            vscode.postMessage({ command: 'saveRule', rule });
            clearForm();
        }

        function clearForm() {
            currentRuleId = null;
            document.getElementById('ruleName').value = '';
            document.getElementById('rulePattern').value = '';
            document.getElementById('ruleSeverity').value = 'Medium';
            document.getElementById('ruleDescription').value = '';
            document.getElementById('ruleFix').value = '';
        }

        function editRule(rule) {
            currentRuleId = rule.id;
            document.getElementById('ruleName').value = rule.name;
            document.getElementById('rulePattern').value = rule.pattern;
            document.getElementById('ruleSeverity').value = rule.severity;
            document.getElementById('ruleDescription').value = rule.description;
            document.getElementById('ruleFix').value = rule.fix_suggestion;
            window.scrollTo(0, 0);
        }

        function deleteRule(ruleId) {
            if (confirm('Delete this rule?')) {
                vscode.postMessage({ command: 'deleteRule', ruleId });
            }
        }

        function displayRules(rules) {
            const container = document.getElementById('rulesList');
            if (rules.length === 0) {
                container.innerHTML = '<p>No custom rules yet. Create one above!</p>';
                return;
            }
            
            container.innerHTML = rules.map(rule => \`
                <div class="rule-item">
                    <div class="rule-header">
                        <div>
                            <strong>\${rule.name}</strong>
                            <span class="severity-badge \${rule.severity.toLowerCase()}">\${rule.severity}</span>
                        </div>
                        <div>
                            <button onclick='editRule(\${JSON.stringify(rule)})'>Edit</button>
                            <button onclick="deleteRule('\${rule.id}')">Delete</button>
                        </div>
                    </div>
                    <p><strong>Pattern:</strong> <code>\${rule.pattern}</code></p>
                    <p>\${rule.description}</p>
                </div>
            \`).join('');
        }

        // Load rules on startup
        vscode.postMessage({ command: 'loadRules' });
    </script>
</body>
</html>`;
    }

    public dispose() {
        CustomRulesPanel.currentPanel = undefined;
        this._panel.dispose();
        while (this._disposables.length) {
            const disposable = this._disposables.pop();
            if (disposable) {
                disposable.dispose();
            }
        }
    }
}
