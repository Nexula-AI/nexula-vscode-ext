# VS Code Extension - Testing Guide

## Prerequisites

1. ✅ Backend running on `http://localhost:8000`
2. ✅ VS Code installed
3. ✅ Extension compiled successfully

---

## Step 1: Start Backend

```bash
cd /Users/redfoxhotels/nexula/backend
source venv/bin/activate  # or activate your venv
uvicorn main:app --reload
```

**Verify:** Backend running at http://localhost:8000

---

## Step 2: Compile Extension

```bash
cd /Users/redfoxhotels/nexula/vscode-extension
npm install  # if not done
npm run compile
```

**Expected:** No TypeScript errors

---

## Step 3: Launch Extension in Debug Mode

### Option A: From VS Code
1. Open `/Users/redfoxhotels/nexula/vscode-extension` in VS Code
2. Press `F5` (or Run → Start Debugging)
3. New VS Code window opens with extension loaded

### Option B: From Command Line
```bash
cd /Users/redfoxhotels/nexula/vscode-extension
code .
# Then press F5
```

---

## Step 4: Create Test File

In the new VS Code window, create `test_vulnerabilities.py`:

```python
import pickle
import os

# Test 1: Pickle vulnerability
def load_model():
    model = pickle.load(open('model.pkl', 'rb'))
    return model

# Test 2: eval vulnerability
def process_input(user_input):
    result = eval(user_input)
    return result

# Test 3: os.system vulnerability
def backup_files(directory):
    os.system(f"tar -czf backup.tar.gz {directory}")

# Test 4: Shell injection
import subprocess
def run_command(cmd):
    subprocess.run(cmd, shell=True)

# Test 5: YAML load
import yaml
def load_config():
    with open('config.yml') as f:
        config = yaml.load(f)
    return config
```

---

## Step 5: Test Features

### 5.1 Login
1. Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows)
2. Type "Nexula: Login"
3. Enter email and password
4. **Expected:** "✅ Logged in to Nexula AI"

### 5.2 Scan File
1. With `test_vulnerabilities.py` open
2. Press `Cmd+Shift+P` → "Nexula: Scan Current File"
3. **Expected:** 
   - Red squiggly lines appear under vulnerable code
   - Status bar shows "Nexula: X Issues"
   - Sidebar shows issues

### 5.3 Inline CodeLens Buttons
1. Look above each vulnerable line
2. **Expected:** See buttons:
   ```
   🔧 Fix: Insecure Deserialization | 💡 Suggestions | 📋 Details | 🚫 Ignore
   ```

### 5.4 One-Click Fix
1. Click 🔧 Fix button above `pickle.load`
2. **Expected:**
   - Code changes to `json.load`
   - Notification: "✅ Fixed: Insecure Deserialization"
   - File re-scans automatically

### 5.5 AI Suggestions
1. Click 💡 Suggestions button
2. **Expected:**
   - Quick pick menu shows 2-3 approaches
   - Each with confidence score and effort
   - Select one to see code example

### 5.6 Details Panel
1. Click 📋 Details button
2. **Expected:**
   - Rich HTML panel opens
   - Shows vulnerability details
   - Color-coded severity
   - Fix suggestions
   - Code examples

### 5.7 Interactive Wizard
1. Press `Cmd+Shift+P` → "Nexula: Start Interactive Remediation Wizard"
2. **Expected:**
   - Modal dialog for each issue
   - Shows [1/5] progress
   - Options: Fix / Suggestions / Details / Skip / Cancel
3. Click through issues

### 5.8 Batch Fix All
1. Press `Cmd+Shift+P` → "Nexula: Fix All Auto-Fixable Issues"
2. Confirm "Yes"
3. **Expected:**
   - Progress notification
   - All fixable issues resolved
   - "✅ Fixed X issues"

### 5.9 Remediation History
1. Open sidebar → "Remediation History" panel
2. **Expected:**
   - See all applied fixes
   - Timestamp for each
   - File path shown

### 5.10 Undo Fix
1. Right-click on history item
2. Click "Undo Fix"
3. **Expected:**
   - Code reverted to original
   - "↩️ Undo successful"

### 5.11 Custom Rules Editor
1. Press `Cmd+Shift+P` → "Nexula: Edit Custom Rules"
2. Fill in form:
   - Name: "Hardcoded Secret"
   - Pattern: `password\s*=\s*['"]`
   - Severity: Critical
   - Description: "Hardcoded password detected"
   - Fix: "Use environment variables"
3. Click "Save Rule"
4. **Expected:**
   - "Rule saved successfully"
   - Rule appears in list

### 5.12 Test Custom Rule
1. Add to test file:
   ```python
   password = "secret123"
   ```
2. Scan file
3. **Expected:**
   - New issue detected with your custom rule

---

## Step 6: Test Sidebar Panels

### Security Issues Panel
- **Expected:** List of all vulnerabilities
- Click item → jumps to code
- Right-click → Fix / Ignore options

### Dependencies Panel
- **Expected:** Shows package vulnerabilities (if any)

### Statistics Panel
- **Expected:** Shows counts:
  - Total Issues: X
  - Critical: X
  - High: X
  - Medium: X
  - Low: X

### Remediation History Panel
- **Expected:** Shows all fixes with timestamps
- Right-click → Undo option

---

## Step 7: Test Hover Tooltips

1. Hover over red squiggly line
2. **Expected:**
   - Rich tooltip appears
   - Shows severity, description
   - Fix suggestion
   - Links to actions

---

## Step 8: Test Status Bar

1. Look at bottom-right status bar
2. **Expected:**
   - Shows "🛡️ Nexula: X Issues"
   - Click → opens dashboard
   - Color changes based on severity

---

## Troubleshooting

### Extension Not Loading
```bash
# Check compilation
cd vscode-extension
npm run compile

# Check for errors in Debug Console
# View → Debug Console
```

### No Issues Detected
1. Check backend is running: http://localhost:8000
2. Check login status
3. Check file is Python (.py)
4. Try manual scan: Cmd+Shift+P → "Nexula: Scan Current File"

### Inline Buttons Not Showing
1. Save file first
2. Wait 2 seconds (debounce)
3. Check CodeLens is enabled in VS Code settings

### Fix Not Working
1. Check backend logs
2. Verify API endpoint: http://localhost:8000/api/v1/ide-scanner/apply-fix
3. Check network tab in Debug Console

---

## Expected Results Summary

✅ **Login:** Successful authentication
✅ **Scan:** Red squiggles appear
✅ **Inline Buttons:** 4 buttons above each issue
✅ **One-Click Fix:** Code changes instantly
✅ **AI Suggestions:** 2-3 approaches shown
✅ **Details Panel:** Rich HTML opens
✅ **Wizard:** Step-by-step modal dialogs
✅ **Batch Fix:** All issues fixed at once
✅ **History:** All fixes tracked
✅ **Undo:** Code reverted successfully
✅ **Custom Rules:** New rule created and applied
✅ **Sidebar:** 4 panels populated
✅ **Hover:** Rich tooltips appear
✅ **Status Bar:** Shows issue count

---

## Performance Checks

- **Scan Time:** < 2 seconds for small file
- **Fix Time:** < 500ms per fix
- **UI Response:** Instant button clicks
- **Memory:** < 100MB extension overhead

---

## Debug Console Commands

```javascript
// In Debug Console (Cmd+Shift+Y)

// Check extension state
console.log('Extension active:', vscode.extensions.getExtension('nexula.nexula-ai'))

// Check API connection
// Look for "Scanning file:" logs
```

---

## Test Checklist

- [ ] Backend running
- [ ] Extension compiled
- [ ] Extension loaded (F5)
- [ ] Login successful
- [ ] Scan detects issues
- [ ] Inline buttons appear
- [ ] One-click fix works
- [ ] AI suggestions show
- [ ] Details panel opens
- [ ] Wizard flows correctly
- [ ] Batch fix works
- [ ] History tracks fixes
- [ ] Undo restores code
- [ ] Custom rules work
- [ ] All 4 sidebar panels work
- [ ] Hover tooltips appear
- [ ] Status bar updates

---

## Next Steps After Testing

1. ✅ All features work → Package extension
2. ❌ Issues found → Debug and fix
3. 📝 Document any bugs
4. 🚀 Prepare for marketplace

---

## Package Extension (After Testing)

```bash
cd vscode-extension
npm install -g vsce
vsce package
# Creates nexula-ai-1.0.3.vsix
```

**Test .vsix:**
```bash
code --install-extension nexula-ai-1.0.3.vsix
```

---

Ready to test! Press F5 in VS Code to start! 🚀
