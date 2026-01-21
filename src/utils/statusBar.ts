import * as vscode from 'vscode';

export class StatusBarManager {
    private statusBarItem: vscode.StatusBarItem;

    constructor() {
        this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
        this.statusBarItem.show();
    }

    showScanning(): void {
        this.statusBarItem.text = '$(sync~spin) Nexula: Scanning...';
        this.statusBarItem.backgroundColor = undefined;
    }

    showResults(issueCount: number): void {
        if (issueCount === 0) {
            this.statusBarItem.text = '$(check) Nexula: No issues';
            this.statusBarItem.backgroundColor = undefined;
        } else {
            this.statusBarItem.text = `$(warning) Nexula: ${issueCount} issues`;
            this.statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
        }
    }

    showLoggedIn(username: string): void {
        this.statusBarItem.text = `$(account) Nexula: ${username}`;
        this.statusBarItem.backgroundColor = undefined;
    }

    showLoggedOut(): void {
        this.statusBarItem.text = '$(account) Nexula: Not logged in';
        this.statusBarItem.backgroundColor = undefined;
        this.statusBarItem.command = 'nexula.login';
    }

    dispose(): void {
        this.statusBarItem.dispose();
    }
}
