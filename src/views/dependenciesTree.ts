import * as vscode from 'vscode';

export class DependenciesTreeProvider implements vscode.TreeDataProvider<DependencyItem> {
    private _onDidChangeTreeData = new vscode.EventEmitter<DependencyItem | undefined>();
    readonly onDidChangeTreeData = this._onDidChangeTreeData.event;
    private dependencies: any[] = [];

    refresh(deps: any[]): void {
        this.dependencies = deps || [];
        this._onDidChangeTreeData.fire(undefined);
    }

    getTreeItem(element: DependencyItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: DependencyItem): Thenable<DependencyItem[]> {
        if (!element) {
            return Promise.resolve(this.dependencies.map(dep => new DependencyItem(dep)));
        }
        return Promise.resolve([]);
    }
}

class DependencyItem extends vscode.TreeItem {
    constructor(public readonly dependency: any) {
        super(dependency.name, vscode.TreeItemCollapsibleState.None);
        this.description = dependency.version;
        this.tooltip = dependency.vulnerabilities ? `${dependency.vulnerabilities} vulnerabilities` : 'No vulnerabilities';
        this.iconPath = new vscode.ThemeIcon(dependency.vulnerabilities > 0 ? 'warning' : 'check');
    }
}
