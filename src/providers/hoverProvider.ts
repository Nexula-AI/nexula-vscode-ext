import * as vscode from 'vscode';
import { Finding } from '../api';

export class HoverProvider implements vscode.HoverProvider {
    private findingsMap: Map<string, Finding[]> = new Map();

    updateFindings(uri: vscode.Uri, findings: Finding[]) {
        this.findingsMap.set(uri.toString(), findings);
    }

    provideHover(
        document: vscode.TextDocument,
        position: vscode.Position
    ): vscode.ProviderResult<vscode.Hover> {
        const findings = this.findingsMap.get(document.uri.toString()) || [];
        
        for (const finding of findings) {
            const range = new vscode.Range(finding.line_start, 0, finding.line_end, 1000);
            if (range.contains(position)) {
                const markdown = new vscode.MarkdownString();
                markdown.isTrusted = true;
                markdown.supportHtml = true;
                
                const severityIcon = finding.severity === 'Critical' ? '🔴' : 
                                    finding.severity === 'High' ? '🟠' : 
                                    finding.severity === 'Medium' ? '🟡' : '🔵';
                
                markdown.appendMarkdown(`### ${severityIcon} ${finding.title}\n\n`);
                markdown.appendMarkdown(`**Severity:** ${finding.severity}\n\n`);
                markdown.appendMarkdown(`${finding.description}\n\n`);
                
                if (finding.fix_suggestion) {
                    markdown.appendMarkdown(`**💡 How to Fix:**\n${finding.fix_suggestion}\n\n`);
                }
                
                if (finding.example) {
                    markdown.appendMarkdown(`**📝 Example:**\n\`\`\`\n${finding.example}\n\`\`\`\n\n`);
                }
                
                if (finding.cwe) {
                    markdown.appendMarkdown(`**CWE:** ${finding.cwe}\n\n`);
                }
                
                markdown.appendMarkdown(`[View Details](command:nexula.showFindingDetails) | [Ignore](command:nexula.ignoreIssue)`);
                
                return new vscode.Hover(markdown, range);
            }
        }
        
        return null;
    }
}
