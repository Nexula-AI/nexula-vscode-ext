import * as vscode from 'vscode';
import { NexulaAPI } from './api';
import { SecurityScanner } from './scanner';
import { DiagnosticsManager } from './diagnostics';
import { IssuesTreeProvider } from './views/issuesTree';
import { DependenciesTreeProvider } from './views/dependenciesTree';
import { StatsTreeProvider } from './views/statsTree';
import { CodeActionProvider } from './providers/codeActionProvider';
import { HoverProvider } from './providers/hoverProvider';
import { StatusBarManager } from './utils/statusBar';
import { CacheManager } from './utils/cache';

let diagnosticsManager: DiagnosticsManager;
let scanner: SecurityScanner;
let api: NexulaAPI;
let statusBar: StatusBarManager;
let issuesProvider: IssuesTreeProvider;
let dependenciesProvider: DependenciesTreeProvider;
let statsProvider: StatsTreeProvider;
let cacheManager: CacheManager;

export function activate(context: vscode.ExtensionContext) {
    console.log('🛡️ Nexula AI Security Extension Activated');

    // Initialize core components
    api = new NexulaAPI(context);
    cacheManager = new CacheManager();
    diagnosticsManager = new DiagnosticsManager();
    scanner = new SecurityScanner(api, diagnosticsManager);
    statusBar = new StatusBarManager();

    // Initialize tree view providers
    issuesProvider = new IssuesTreeProvider();
    dependenciesProvider = new DependenciesTreeProvider();
    statsProvider = new StatsTreeProvider();
    
    context.subscriptions.push(
        vscode.window.registerTreeDataProvider('nexula-issues', issuesProvider),
        vscode.window.registerTreeDataProvider('nexula-dependencies', dependenciesProvider),
        vscode.window.registerTreeDataProvider('nexula-stats', statsProvider)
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

    // Store hover provider reference for updates
    (scanner as any).hoverProvider = hoverProvider;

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
