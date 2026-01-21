import * as vscode from 'vscode';

export class IssuesTreeProvider implements vscode.TreeDataProvider<IssueItem> {
    private _onDidChangeTreeData = new vscode.EventEmitter<IssueItem | undefined>();
    readonly onDidChangeTreeData = this._onDidChangeTreeData.event;
    private issues: any[] = [];

    refresh(findings: any[]): void {
        this.issues = findings || [];
        this._onDidChangeTreeData.fire(undefined);
    }

    getTreeItem(element: IssueItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: IssueItem): Thenable<IssueItem[]> {
        if (!element) {
            return Promise.resolve(this.issues.map(issue => new IssueItem(issue)));
        }
        return Promise.resolve([]);
    }
}

class IssueItem extends vscode.TreeItem {
    constructor(public readonly issue: any) {
        super(issue.title, vscode.TreeItemCollapsibleState.None);
        this.description = issue.severity;
        this.tooltip = issue.description;
        this.iconPath = new vscode.ThemeIcon(
            issue.severity === 'Critical' || issue.severity === 'High' ? 'error' : 'warning'
        );
    }
}
