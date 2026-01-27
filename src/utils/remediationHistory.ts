import * as vscode from 'vscode';

export interface RemediationHistoryItem {
    timestamp: number;
    finding: any;
    originalCode: string;
    fixedCode: string;
    filePath: string;
    lineStart: number;
    lineEnd: number;
}

export class RemediationHistoryManager {
    private history: RemediationHistoryItem[] = [];
    private maxHistorySize = 50;
    private context: vscode.ExtensionContext;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.loadHistory();
    }

    addToHistory(item: RemediationHistoryItem) {
        this.history.unshift(item);
        if (this.history.length > this.maxHistorySize) {
            this.history.pop();
        }
        this.saveHistory();
    }

    getHistory(): RemediationHistoryItem[] {
        return this.history;
    }

    async undo(item: RemediationHistoryItem): Promise<boolean> {
        try {
            const uri = vscode.Uri.file(item.filePath);
            const document = await vscode.workspace.openTextDocument(uri);
            const edit = new vscode.WorkspaceEdit();
            const fullRange = new vscode.Range(
                document.positionAt(0),
                document.positionAt(document.getText().length)
            );
            edit.replace(uri, fullRange, item.originalCode);
            const success = await vscode.workspace.applyEdit(edit);
            
            if (success) {
                this.history = this.history.filter(h => h.timestamp !== item.timestamp);
                this.saveHistory();
            }
            
            return success;
        } catch (error) {
            console.error('Undo failed:', error);
            return false;
        }
    }

    clearHistory() {
        this.history = [];
        this.saveHistory();
    }

    private saveHistory() {
        this.context.globalState.update('nexula.remediationHistory', this.history);
    }

    private loadHistory() {
        this.history = this.context.globalState.get('nexula.remediationHistory', []);
    }
}
