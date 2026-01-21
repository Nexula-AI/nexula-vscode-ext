import * as vscode from 'vscode';

export class StatsTreeProvider implements vscode.TreeDataProvider<StatItem> {
    private _onDidChangeTreeData = new vscode.EventEmitter<StatItem | undefined>();
    readonly onDidChangeTreeData = this._onDidChangeTreeData.event;
    private stats: any = {};

    refresh(statistics: any): void {
        this.stats = statistics || {};
        this._onDidChangeTreeData.fire(undefined);
    }

    getTreeItem(element: StatItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: StatItem): Thenable<StatItem[]> {
        if (!element) {
            return Promise.resolve([
                new StatItem('Total Issues', this.stats.totalIssues || 0),
                new StatItem('Critical', this.stats.critical || 0),
                new StatItem('High', this.stats.high || 0),
                new StatItem('Medium', this.stats.medium || 0),
                new StatItem('Low', this.stats.low || 0)
            ]);
        }
        return Promise.resolve([]);
    }
}

class StatItem extends vscode.TreeItem {
    constructor(label: string, value: number) {
        super(`${label}: ${value}`, vscode.TreeItemCollapsibleState.None);
        this.iconPath = new vscode.ThemeIcon('graph');
    }
}
