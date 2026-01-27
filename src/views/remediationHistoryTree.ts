import * as vscode from 'vscode';
import { RemediationHistoryItem } from '../utils/remediationHistory';

export class RemediationHistoryTreeProvider implements vscode.TreeDataProvider<HistoryItem> {
    private _onDidChangeTreeData = new vscode.EventEmitter<HistoryItem | undefined>();
    readonly onDidChangeTreeData = this._onDidChangeTreeData.event;
    private history: RemediationHistoryItem[] = [];

    refresh(history: RemediationHistoryItem[]): void {
        this.history = history || [];
        this._onDidChangeTreeData.fire(undefined);
    }

    getTreeItem(element: HistoryItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: HistoryItem): Thenable<HistoryItem[]> {
        if (!element) {
            return Promise.resolve(this.history.map(item => new HistoryItem(item)));
        }
        return Promise.resolve([]);
    }
}

class HistoryItem extends vscode.TreeItem {
    constructor(public readonly historyItem: RemediationHistoryItem) {
        const date = new Date(historyItem.timestamp);
        const timeStr = date.toLocaleTimeString();
        
        super(`${historyItem.finding.title}`, vscode.TreeItemCollapsibleState.None);
        this.description = timeStr;
        this.tooltip = `Fixed at ${date.toLocaleString()}\nFile: ${historyItem.filePath}`;
        this.iconPath = new vscode.ThemeIcon('history');
        this.contextValue = 'historyItem';
    }
}
