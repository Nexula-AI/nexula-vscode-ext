import * as vscode from 'vscode';
import { NexulaAPI } from './api';
import { SecurityScanner } from './scanner';
import { DiagnosticsManager } from './diagnostics';
import { IssuesTreeProvider } from './views/issuesTree';
import { DependenciesTreeProvider } from './views/dependenciesTree';
import { StatsTreeProvider } from './views/statsTree';
import { RemediationHistoryTreeProvider } from './views/remediationHistoryTree';
import { FindingDetailsPanel } from './views/findingDetailsPanel';
import { CustomRulesPanel } from './views/customRulesPanel';
import { CodeActionProvider } from './providers/codeActionProvider';
import { HoverProvider } from './providers/hoverProvider';
import { NexulaCodeLensProvider } from './providers/codeLensProvider';
import { StatusBarManager } from './utils/statusBar';
import { CacheManager } from './utils/cache';
import { RemediationHistoryManager } from './utils/remediationHistory';

let diagnosticsManager: DiagnosticsManager;
let scanner: SecurityScanner;
let api: NexulaAPI;
let statusBar: StatusBarManager;
let issuesProvider: IssuesTreeProvider;
let dependenciesProvider: DependenciesTreeProvider;
let statsProvider: StatsTreeProvider;
let historyProvider: RemediationHistoryTreeProvider;
let cacheManager: CacheManager;
let codeLensProvider: NexulaCodeLensProvider;
let historyManager: RemediationHistoryManager;

export function activate(context: vscode.ExtensionContext) {
    console.log('🛡️ Nexula AI Security Extension Activated');

    // Initialize core components
    api = new NexulaAPI(context);
    cacheManager = new CacheManager();
    historyManager = new RemediationHistoryManager(context);
    diagnosticsManager = new DiagnosticsManager();
    scanner = new SecurityScanner(api, diagnosticsManager);
    statusBar = new StatusBarManager();

    // Initialize tree view providers
    issuesProvider = new IssuesTreeProvider();
    dependenciesProvider = new DependenciesTreeProvider();
    statsProvider = new StatsTreeProvider();
    historyProvider = new RemediationHistoryTreeProvider();
    
    context.subscriptions.push(
        vscode.window.registerTreeDataProvider('nexula-issues', issuesProvider),
        vscode.window.registerTreeDataProvider('nexula-dependencies', dependenciesProvider),
        vscode.window.registerTreeDataProvider('nexula-stats', statsProvider),
        vscode.window.registerTreeDataProvider('nexula-history', historyProvider)
    );

    // Register code action provider (Quick Fixes)
    context.subscriptions.push(
        vscode.languages.registerCodeActionsProvider(
            ['python', 'javascript', 'typescript'],
            new CodeActionProvider(),
            { providedCodeActionKinds: [vscode.CodeActionKind.QuickFix] }
        )
    );

    // Register hover provider (Enhanced tooltips)
    const hoverProvider = new HoverProvider();
    context.subscriptions.push(
        vscode.languages.registerHoverProvider(
            ['python', 'javascript', 'typescript', 'java', 'go', 'cpp', 'rust', 'php', 'ruby'],
            hoverProvider
        )
    );

    // Register CodeLens provider (Inline action buttons)
    codeLensProvider = new NexulaCodeLensProvider();
    context.subscriptions.push(
        vscode.languages.registerCodeLensProvider(
            ['python', 'javascript', 'typescript', 'java', 'go', 'cpp', 'rust', 'php', 'ruby'],
            codeLensProvider
        )
    );

    // Store providers reference for updates
    (scanner as any).hoverProvider = hoverProvider;
    (scanner as any).codeLensProvider = codeLensProvider;

    // Register commands
    registerCommands(context);

    // Setup event listeners
    setupEventListeners(context);

    // Show welcome message
    showWelcomeMessage(context);

    // Auto-scan workspace on startup
    setTimeout(() => {
        if (api.isAuthenticated()) {
            vscode.commands.executeCommand('nexula.scanWorkspace');
        }
    }, 2000);
}

function registerCommands(context: vscode.ExtensionContext) {
    // Scan current file
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.scanFile', async () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                vscode.window.showWarningMessage('No active file to scan');
                return;
            }

            statusBar.showScanning();
            const results = await scanner.scanFile(editor.document);
            if (results && results.findings) {
                statusBar.showResults(results.findings.length);
                issuesProvider.refresh(results.findings);
                
                vscode.window.showInformationMessage(
                    `Nexula: Found ${results.findings.length} issues`
                );
            }
        })
    );

    // Scan entire workspace
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.scanWorkspace', async () => {
            statusBar.showScanning();
            
            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'Nexula: Scanning workspace...',
                cancellable: false
            }, async (progress) => {
                const results = await scanner.scanWorkspace();
                if (results && results.findings) {
                    statusBar.showResults(results.findings.length);
                    issuesProvider.refresh(results.findings);
                    dependenciesProvider.refresh(results.dependencies || []);
                    statsProvider.refresh(results.stats || {});
                    
                    vscode.window.showInformationMessage(
                        `Nexula: Workspace scan complete. Found ${results.findings.length} issues.`
                    );
                } else {
                    vscode.window.showErrorMessage('Scan failed. Check backend connection.');
                }
            });
        })
    );

    // Login
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.login', async () => {
            const email = await vscode.window.showInputBox({
                prompt: 'Enter your Nexula email',
                placeHolder: 'user@example.com',
                validateInput: (value) => {
                    return value.includes('@') ? null : 'Please enter a valid email';
                }
            });

            if (!email) return;

            const password = await vscode.window.showInputBox({
                prompt: 'Enter your password',
                password: true
            });

            if (!password) return;

            const success = await api.login(email, password);
            if (success) {
                vscode.window.showInformationMessage('✅ Logged in to Nexula AI');
                statusBar.showLoggedIn('User');
                vscode.commands.executeCommand('nexula.scanWorkspace');
            } else {
                vscode.window.showErrorMessage('❌ Login failed. Check credentials.');
            }
        })
    );

    // Logout
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.logout', async () => {
            await api.logout();
            statusBar.showLoggedOut();
            diagnosticsManager.clearAll();
            issuesProvider.refresh([]);
            vscode.window.showInformationMessage('Logged out from Nexula AI');
        })
    );

    // View dashboard
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.viewDashboard', () => {
            const config = vscode.workspace.getConfiguration('nexula');
            const apiUrl = config.get<string>('apiUrl', 'http://localhost:8000');
            const dashboardUrl = apiUrl.replace(':8000', ':5173');
            vscode.env.openExternal(vscode.Uri.parse(dashboardUrl));
        })
    );

    // Apply fix inline (one-click auto-fix)
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.applyFixInline', async (finding: any, document: vscode.TextDocument) => {
            const editor = vscode.window.activeTextEditor;
            if (!editor || editor.document !== document) {
                vscode.window.showErrorMessage('Document not active');
                return;
            }

            const originalCode = document.getText();
            const result = await api.applyFix(originalCode, finding);
            
            if (result.success) {
                const edit = new vscode.WorkspaceEdit();
                const fullRange = new vscode.Range(
                    document.positionAt(0),
                    document.positionAt(originalCode.length)
                );
                edit.replace(document.uri, fullRange, result.fixed_code);
                
                const applied = await vscode.workspace.applyEdit(edit);
                if (applied) {
                    // Add to history
                    historyManager.addToHistory({
                        timestamp: Date.now(),
                        finding,
                        originalCode,
                        fixedCode: result.fixed_code,
                        filePath: document.uri.fsPath,
                        lineStart: finding.line_start,
                        lineEnd: finding.line_end
                    });
                    historyProvider.refresh(historyManager.getHistory());
                    
                    vscode.window.showInformationMessage(`✅ Fixed: ${finding.title}`);
                    // Re-scan to update diagnostics
                    setTimeout(() => {
                        vscode.commands.executeCommand('nexula.scanFile');
                    }, 500);
                }
            } else {
                vscode.window.showErrorMessage('Failed to apply fix');
            }
        })
    );

    // Batch fix all issues
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.batchFixAll', async () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                vscode.window.showWarningMessage('No active file');
                return;
            }

            const issues = scanner.getIssuesForFile(editor.document.uri);
            const fixableIssues = issues.filter(i => i.fix_suggestion);
            
            if (fixableIssues.length === 0) {
                vscode.window.showInformationMessage('No auto-fixable issues found');
                return;
            }

            const choice = await vscode.window.showInformationMessage(
                `Fix all ${fixableIssues.length} auto-fixable issues?`,
                'Yes', 'No'
            );

            if (choice !== 'Yes') return;

            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: `Fixing ${fixableIssues.length} issues...`,
                cancellable: false
            }, async (progress) => {
                let code = editor.document.getText();
                let fixedCount = 0;

                for (const issue of fixableIssues) {
                    const result = await api.applyFix(code, issue);
                    if (result.success) {
                        code = result.fixed_code;
                        fixedCount++;
                    }
                }

                if (fixedCount > 0) {
                    const edit = new vscode.WorkspaceEdit();
                    const fullRange = new vscode.Range(
                        editor.document.positionAt(0),
                        editor.document.positionAt(editor.document.getText().length)
                    );
                    edit.replace(editor.document.uri, fullRange, code);
                    await vscode.workspace.applyEdit(edit);
                    
                    vscode.window.showInformationMessage(`✅ Fixed ${fixedCount} issues`);
                    setTimeout(() => {
                        vscode.commands.executeCommand('nexula.scanFile');
                    }, 500);
                }
            });
        })
    );

    // View fix suggestion
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.fixIssue', async (args: any) => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) return;

            const diagnostic = args?.diagnostic;
            if (!diagnostic) return;

            const finding = {
                title: diagnostic.code || 'Unknown',
                code_snippet: editor.document.lineAt(diagnostic.range.start.line).text.trim(),
                description: diagnostic.message
            };

            const response = await scanner.getQuickFix(finding);
            if (response && !response.includes('No automatic fix available')) {
                // Show suggestion in new editor
                const doc = await vscode.workspace.openTextDocument({
                    content: response,
                    language: 'markdown'
                });
                await vscode.window.showTextDocument(doc, vscode.ViewColumn.Beside);
            } else {
                vscode.window.showWarningMessage('No fix suggestion available for this issue');
            }
        })
    );

    // Ignore issue
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.ignoreIssue', async (issue: any) => {
            await scanner.ignoreIssue(issue);
            vscode.window.showInformationMessage('Issue ignored');
            issuesProvider.refresh([]);
        })
    );

    // Refresh issues
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.refreshIssues', async () => {
            await vscode.commands.executeCommand('nexula.scanWorkspace');
        })
    );

    // Clear cache
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.clearCache', async () => {
            cacheManager.clear();
            vscode.window.showInformationMessage('Cache cleared');
        })
    );

    // Interactive remediation wizard
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.startWizard', async () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                vscode.window.showWarningMessage('No active file');
                return;
            }

            const issues = scanner.getIssuesForFile(editor.document.uri);
            if (issues.length === 0) {
                vscode.window.showInformationMessage('No issues found');
                return;
            }

            let currentIndex = 0;
            const processNextIssue = async () => {
                if (currentIndex >= issues.length) {
                    vscode.window.showInformationMessage('✅ Wizard complete!');
                    return;
                }

                const issue = issues[currentIndex];
                const choice = await vscode.window.showInformationMessage(
                    `[${currentIndex + 1}/${issues.length}] ${issue.severity}: ${issue.title}`,
                    { modal: true, detail: issue.description },
                    '🔧 Fix', '💡 Suggestions', '👁️ Details', '⏭️ Skip', '❌ Cancel'
                );

                if (choice === '🔧 Fix' && issue.fix_suggestion) {
                    const code = editor.document.getText();
                    const result = await api.applyFix(code, issue);
                    if (result.success) {
                        const edit = new vscode.WorkspaceEdit();
                        const fullRange = new vscode.Range(
                            editor.document.positionAt(0),
                            editor.document.positionAt(code.length)
                        );
                        edit.replace(editor.document.uri, fullRange, result.fixed_code);
                        await vscode.workspace.applyEdit(edit);
                        vscode.window.showInformationMessage('✅ Fixed!');
                    }
                    currentIndex++;
                    setTimeout(processNextIssue, 500);
                } else if (choice === '💡 Suggestions') {
                    await vscode.commands.executeCommand('nexula.viewSuggestions', issue);
                    setTimeout(processNextIssue, 100);
                } else if (choice === '👁️ Details') {
                    FindingDetailsPanel.show(issue);
                    setTimeout(processNextIssue, 100);
                } else if (choice === '⏭️ Skip') {
                    currentIndex++;
                    setTimeout(processNextIssue, 100);
                } else {
                    vscode.window.showInformationMessage('Wizard cancelled');
                }
            };

            processNextIssue();
        })
    );

    // View AI suggestions
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.viewSuggestions', async (finding: any) => {
            const suggestions = await api.getSuggestions(finding);
            
            if (suggestions.length === 0) {
                vscode.window.showInformationMessage('No suggestions available');
                return;
            }

            const items = suggestions.map((s, i) => ({
                label: `$(lightbulb) ${s.approach}`,
                description: `${s.confidence}% confidence | ${s.effort} effort`,
                detail: `Pros: ${s.pros.join(', ')}\nCons: ${s.cons.join(', ')}`,
                suggestion: s
            }));

            const selected = await vscode.window.showQuickPick(items, {
                placeHolder: 'Choose a fix approach',
                matchOnDescription: true,
                matchOnDetail: true
            });

            if (selected) {
                const doc = await vscode.workspace.openTextDocument({
                    content: `# ${selected.suggestion.approach}\n\n${selected.suggestion.code}\n\n## Pros\n${selected.suggestion.pros.map(p => `- ${p}`).join('\n')}\n\n## Cons\n${selected.suggestion.cons.map(c => `- ${c}`).join('\n')}`,
                    language: 'markdown'
                });
                await vscode.window.showTextDocument(doc, vscode.ViewColumn.Beside);
            }
        })
    );

    // View finding details in webview
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.viewDetails', async (finding: any) => {
            FindingDetailsPanel.show(finding);
        })
    );

    // View remediation history
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.viewHistory', async () => {
            historyProvider.refresh(historyManager.getHistory());
        })
    );

    // Undo last fix
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.undoFix', async (historyItem: any) => {
            const success = await historyManager.undo(historyItem.historyItem);
            if (success) {
                vscode.window.showInformationMessage('↩️ Undo successful');
                historyProvider.refresh(historyManager.getHistory());
                setTimeout(() => {
                    vscode.commands.executeCommand('nexula.scanFile');
                }, 500);
            } else {
                vscode.window.showErrorMessage('Undo failed');
            }
        })
    );

    // Clear history
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.clearHistory', async () => {
            const choice = await vscode.window.showWarningMessage(
                'Clear all remediation history?',
                'Yes', 'No'
            );
            if (choice === 'Yes') {
                historyManager.clearHistory();
                historyProvider.refresh([]);
                vscode.window.showInformationMessage('History cleared');
            }
        })
    );

    // Open custom rules editor
    context.subscriptions.push(
        vscode.commands.registerCommand('nexula.editCustomRules', async () => {
            CustomRulesPanel.show(context);
        })
    );
}

function setupEventListeners(context: vscode.ExtensionContext) {
    const config = vscode.workspace.getConfiguration('nexula');

    // Real-time scanning (debounced)
    if (config.get<boolean>('enableRealTimeScan', true)) {
        let timeout: NodeJS.Timeout;
        context.subscriptions.push(
            vscode.workspace.onDidChangeTextDocument(async (event) => {
                if (!api.isAuthenticated()) return;
                
                const doc = event.document;
                if (doc.languageId === 'python' || 
                    doc.languageId === 'javascript' ||
                    doc.languageId === 'typescript') {
                    
                    clearTimeout(timeout);
                    timeout = setTimeout(async () => {
                        statusBar.showScanning();
                        const results = await scanner.scanFile(doc);
                        if (results && results.findings) {
                            statusBar.showResults(results.findings.length);
                            issuesProvider.refresh(results.findings);
                        }
                    }, 2000);
                }
            })
        );
    }

    // Scan on save
    if (config.get<boolean>('scanOnSave', true)) {
        context.subscriptions.push(
            vscode.workspace.onDidSaveTextDocument(async (document) => {
                if (!api.isAuthenticated()) return;
                
                statusBar.showScanning();
                const results = await scanner.scanFile(document);
                if (results && results.findings) {
                    statusBar.showResults(results.findings.length);
                    issuesProvider.refresh(results.findings);
                }
            })
        );
    }

    // Scan on file open
    context.subscriptions.push(
        vscode.workspace.onDidOpenTextDocument(async (document) => {
            if (!api.isAuthenticated()) return;
            
            if (document.languageId === 'python' || 
                document.fileName.endsWith('requirements.txt') ||
                document.fileName.endsWith('package.json') ||
                document.fileName.endsWith('Dockerfile')) {
                
                const results = await scanner.scanFile(document);
                if (results && results.findings) {
                    issuesProvider.refresh(results.findings);
                }
            }
        })
    );

    // Update status bar on active editor change
    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor((editor) => {
            if (editor) {
                const issues = scanner.getIssuesForFile(editor.document.uri);
                statusBar.showResults(issues.length);
            }
        })
    );
}

function showWelcomeMessage(context: vscode.ExtensionContext) {
    const hasShownWelcome = context.globalState.get('nexula.welcomed');
    if (!hasShownWelcome) {
        vscode.window.showInformationMessage(
            '🛡️ Nexula AI Security is active! Login to start scanning.',
            'Login', 'Later', 'Learn More'
        ).then(selection => {
            if (selection === 'Login') {
                vscode.commands.executeCommand('nexula.login');
            } else if (selection === 'Learn More') {
                vscode.env.openExternal(vscode.Uri.parse('https://docs.nexula.one'));
            }
        });
        context.globalState.update('nexula.welcomed', true);
    }
}

export function deactivate() {
    console.log('Nexula AI Security Extension Deactivated');
    statusBar.dispose();
}
