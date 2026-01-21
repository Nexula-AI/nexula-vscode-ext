import * as vscode from 'vscode';

export class CodeActionProvider implements vscode.CodeActionProvider {
    provideCodeActions(
        document: vscode.TextDocument,
        range: vscode.Range,
        context: vscode.CodeActionContext
    ): vscode.CodeAction[] {
        const actions: vscode.CodeAction[] = [];
        
        for (const diagnostic of context.diagnostics) {
            if (diagnostic.source === 'Nexula AI') {
                const fixAction = new vscode.CodeAction('View Fix Suggestion (Nexula AI)', vscode.CodeActionKind.QuickFix);
                fixAction.diagnostics = [diagnostic];
                fixAction.command = {
                    command: 'nexula.fixIssue',
                    title: 'Fix with Nexula AI',
                    arguments: [{ diagnostic, document, range }]
                };
                actions.push(fixAction);

                const ignoreAction = new vscode.CodeAction('Ignore this issue', vscode.CodeActionKind.QuickFix);
                ignoreAction.diagnostics = [diagnostic];
                ignoreAction.command = {
                    command: 'nexula.ignoreIssue',
                    title: 'Ignore Issue',
                    arguments: [{ diagnostic, document, range }]
                };
                actions.push(ignoreAction);
            }
        }
        
        return actions;
    }
}
