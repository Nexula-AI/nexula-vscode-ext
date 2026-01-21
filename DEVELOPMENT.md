# VS Code Extension Development Guide

## Complete Setup Instructions

### Prerequisites

1. **Node.js** (v18 or higher)
```bash
node --version  # Should be v18+
```

2. **VS Code** (latest version)

3. **Nexula Backend** (running on localhost:8000)

---

## Step-by-Step Development

### 1. Install Dependencies

```bash
cd /Users/redfoxhotels/nexula/vscode-extension
npm install
```

This installs:
- `typescript` - TypeScript compiler
- `@types/vscode` - VS Code API types
- `@types/node` - Node.js types
- `axios` - HTTP client for API calls
- `vsce` - VS Code extension packager

### 2. Compile TypeScript

```bash
npm run compile
```

This compiles `src/*.ts` → `out/*.js`

### 3. Test Extension Locally

**Method A: Debug Mode (Recommended)**

1. Open extension folder in VS Code:
```bash
code /Users/redfoxhotels/nexula/vscode-extension
```

2. Press **F5** (or Run → Start Debugging)

3. A new VS Code window opens with extension loaded

4. Test commands:
   - Press `Cmd+Shift+P`
   - Type "Nexula"
   - Try "Nexula: Login"

**Method B: Install Locally**

1. Package extension:
```bash
npm run package
```

2. Install .vsix file:
```bash
code --install-extension nexula-ai-1.0.0.vsix
```

### 4. Add Backend Endpoints

The extension needs these API endpoints (add to backend):

**File**: `backend/api/v1/endpoints/ide_scanner.py`

```python
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from core.deps import get_current_user

router = APIRouter(prefix="/scanner", tags=["IDE Scanner"])

class CodeScanRequest(BaseModel):
    code: str
    language: str
    file_path: str

class DependencyScanRequest(BaseModel):
    content: str
    file_type: str

@router.post("/scan-code")
async def scan_code(
    request: CodeScanRequest,
    current_user = Depends(get_current_user)
):
    """Scan code for vulnerabilities (for IDE plugin)"""
    findings = []
    
    # Simple pattern matching for demo
    if "pickle.load" in request.code:
        findings.append({
            "title": "Insecure Deserialization",
            "description": "pickle.load() can execute arbitrary code",
            "severity": "high",
            "line_start": request.code.split('\n').index([l for l in request.code.split('\n') if 'pickle.load' in l][0]),
            "scanner_type": "sast"
        })
    
    if "eval(" in request.code:
        findings.append({
            "title": "Code Injection",
            "description": "eval() executes arbitrary code",
            "severity": "critical",
            "line_start": request.code.split('\n').index([l for l in request.code.split('\n') if 'eval(' in l][0]),
            "scanner_type": "sast"
        })
    
    return {"findings": findings}

@router.post("/scan-dependencies")
async def scan_dependencies(
    request: DependencyScanRequest,
    current_user = Depends(get_current_user)
):
    """Scan dependencies for vulnerabilities"""
    vulnerabilities = []
    
    # Parse requirements.txt
    if request.file_type == "requirements.txt":
        for line in request.content.split('\n'):
            if 'tensorflow==2.8' in line:
                vulnerabilities.append({
                    "package_name": "tensorflow",
                    "title": "TensorFlow has 3 critical CVEs",
                    "description": "Upgrade to 2.12.0",
                    "severity": "critical"
                })
    
    return {"vulnerabilities": vulnerabilities}
```

**Add to main.py**:
```python
from api.v1.endpoints import ide_scanner
app.include_router(ide_scanner.router, prefix="/api/v1")
```

### 5. Test End-to-End

1. **Start backend**:
```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload
```

2. **Open extension in debug mode** (F5)

3. **Create test file**:
```python
# test.py
import pickle

data = pickle.load(open('data.pkl', 'rb'))
result = eval(user_input)
```

4. **Save file** - Should see red squiggly lines!

5. **Hover over warnings** - Should see details

---

## Architecture

```
VS Code Extension
    ↓
extension.ts (main entry)
    ↓
├─→ api.ts (HTTP client)
│   └─→ Nexula Backend API
│       └─→ /scanner/scan-code
│       └─→ /scanner/scan-dependencies
│
├─→ scanner.ts (scan logic)
│   └─→ Calls API
│   └─→ Returns findings
│
└─→ diagnostics.ts (UI)
    └─→ Shows red squiggly lines
    └─→ Hover tooltips
```

---

## Key Files Explained

### `package.json`
- Extension manifest
- Defines commands, settings, activation events
- Like `AndroidManifest.xml` or `Info.plist`

### `src/extension.ts`
- Main entry point
- `activate()` called when extension loads
- Registers commands, event listeners

### `src/api.ts`
- HTTP client for Nexula backend
- Handles login, token storage
- Makes API calls

### `src/scanner.ts`
- Scans files
- Calls API
- Returns findings

### `src/diagnostics.ts`
- Shows inline warnings (red squiggly lines)
- Manages VS Code diagnostics API

---

## Publishing to VS Code Marketplace

### 1. Create Publisher Account

1. Go to https://marketplace.visualstudio.com/manage
2. Sign in with Microsoft account
3. Create publisher (e.g., "nexula")

### 2. Get Personal Access Token

1. Go to https://dev.azure.com
2. User Settings → Personal Access Tokens
3. Create token with "Marketplace (Manage)" scope
4. Copy token

### 3. Login with vsce

```bash
vsce login nexula
# Paste your token
```

### 4. Publish

```bash
vsce publish
```

Extension will be live at:
`https://marketplace.visualstudio.com/items?itemName=nexula.nexula-ai`

---

## Advanced Features (Phase 2)

### Quick Fix Actions

Add to `src/extension.ts`:

```typescript
vscode.languages.registerCodeActionsProvider('python', {
    provideCodeActions(document, range, context) {
        const fixes: vscode.CodeAction[] = [];
        
        for (const diagnostic of context.diagnostics) {
            if (diagnostic.message.includes('pickle.load')) {
                const fix = new vscode.CodeAction(
                    'Replace with joblib.load()',
                    vscode.CodeActionKind.QuickFix
                );
                fix.edit = new vscode.WorkspaceEdit();
                fix.edit.replace(
                    document.uri,
                    range,
                    'joblib.load(open(\'data.pkl\', \'rb\'))'
                );
                fixes.push(fix);
            }
        }
        
        return fixes;
    }
});
```

### Sidebar Panel

Add to `package.json`:

```json
"viewsContainers": {
    "activitybar": [{
        "id": "nexula-sidebar",
        "title": "Nexula AI",
        "icon": "resources/icon.svg"
    }]
}
```

### Status Bar Item

```typescript
const statusBar = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
);
statusBar.text = "$(shield) Nexula: 3 issues";
statusBar.show();
```

---

## Debugging Tips

### View Extension Logs

1. View → Output
2. Select "Nexula AI" from dropdown

### Debug API Calls

Add to `src/api.ts`:

```typescript
console.log('API Request:', method, url, data);
console.log('API Response:', response.data);
```

### Test Without Backend

Mock API responses in `src/api.ts`:

```typescript
async scanCode(code: string): Promise<any> {
    // Mock response for testing
    return {
        findings: [{
            title: "Test Finding",
            severity: "high",
            line_start: 5
        }]
    };
}
```

---

## Performance Optimization

### Debounce Real-Time Scanning

```typescript
let timeout: NodeJS.Timeout;
vscode.workspace.onDidChangeTextDocument((event) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
        scanner.scanFile(event.document);
    }, 2000); // Wait 2s after typing stops
});
```

### Cache Results

```typescript
const cache = new Map<string, any>();

async scanFile(document: vscode.TextDocument) {
    const hash = this.hashContent(document.getText());
    if (cache.has(hash)) {
        return cache.get(hash);
    }
    
    const result = await this.api.scanCode(...);
    cache.set(hash, result);
    return result;
}
```

---

## Next Steps

1. ✅ Install dependencies (`npm install`)
2. ✅ Compile TypeScript (`npm run compile`)
3. ✅ Add backend endpoints (ide_scanner.py)
4. ✅ Test in debug mode (F5)
5. ✅ Package extension (`npm run package`)
6. ✅ Publish to marketplace (`vsce publish`)

---

## Support

Questions? Email: dev@nexula.one
