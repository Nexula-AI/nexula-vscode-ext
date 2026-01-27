# VS Code Extension - Quick Test Card

## 🚀 Start Testing (3 Steps)

### 1. Open Extension
```bash
cd /Users/redfoxhotels/nexula/vscode-extension
code .
```

### 2. Press F5
- New VS Code window opens
- Extension is loaded

### 3. Open Test File
- File → Open: `test/comprehensive_vulnerabilities.py`
- This file has 40+ vulnerabilities

---

## ⚡ Quick Commands

| Action | Command |
|--------|---------|
| Login | `Cmd+Shift+P` → "Nexula: Login" |
| Scan File | `Cmd+Shift+P` → "Nexula: Scan Current File" |
| Wizard | `Cmd+Shift+P` → "Nexula: Start Interactive Remediation Wizard" |
| Batch Fix | `Cmd+Shift+P` → "Nexula: Fix All Auto-Fixable Issues" |
| History | `Cmd+Shift+P` → "Nexula: View Remediation History" |
| Custom Rules | `Cmd+Shift+P` → "Nexula: Edit Custom Rules" |

---

## ✅ What You Should See

### After Scan:
1. ✅ **40+ red squiggly lines** under vulnerable code
2. ✅ **Inline buttons** above each vulnerability:
   ```
   🔧 Fix | 💡 Suggestions | 📋 Details | 🚫 Ignore
   ```
3. ✅ **Sidebar "Security Issues"** shows 40+ items
4. ✅ **Status bar** shows "🛡️ Nexula: 40+ Issues"

### Test Each Feature:
- Click 🔧 Fix → Code changes instantly
- Click 💡 Suggestions → See 2-3 approaches
- Click 📋 Details → Rich HTML panel opens
- Run Wizard → Modal dialogs for each issue
- Batch Fix → All fixable issues resolved
- Check History → All fixes tracked
- Undo → Code reverted

---

## 🎯 Expected Vulnerabilities (40+)

**Critical (7):**
- pickle.load/loads
- eval()
- exec()
- os.system()
- subprocess shell=True
- yaml.load()

**High (7):**
- SQL injection (2 types)
- Path traversal
- MD5/SHA1 hashing
- Insecure random (2 types)

**Medium (6):**
- Hardcoded credentials
- verify=False
- Insecure temp files
- Debug mode
- Logging passwords

**AI/ML (4):**
- Model poisoning
- Prompt injection
- Unsafe serialization
- Data poisoning

**Container (2):**
- Privileged mode
- Exposed secrets

**Additional (14+):**
- XSS, SSRF, XXE, etc.

---

## 🐛 Troubleshooting

**No squiggles?**
- Check backend running: http://localhost:8000
- Check logged in: Status bar shows "Ready"
- Save file and wait 2 seconds

**Buttons not showing?**
- Save file first
- Check CodeLens enabled in settings

**Fix not working?**
- Check Debug Console for errors
- Verify backend endpoint working

---

## 📊 Performance Benchmarks

- **Scan Time:** < 3 seconds for 40+ issues
- **Fix Time:** < 500ms per fix
- **Batch Fix:** < 5 seconds for all
- **Memory:** < 100MB overhead

---

## 🎉 Success Criteria

✅ All 40+ vulnerabilities detected
✅ Inline buttons appear
✅ One-click fix works
✅ AI suggestions show 2-3 options
✅ Wizard walks through issues
✅ Batch fix resolves all
✅ History tracks everything
✅ Undo restores code
✅ Custom rules work

**If all ✅ → Extension is perfect!** 🚀
