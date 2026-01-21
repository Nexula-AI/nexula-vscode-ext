# 🚀 Nexula IDE Scanner - Quick Start

## ⚡ 30-Second Setup

```bash
# 1. Backend is already running ✅
curl http://localhost:8000/health

# 2. Open VS Code
cd vscode-extension && code .

# 3. Press F5 to launch Extension Development Host

# 4. In new window, open test file
# File → Open → TEST_VULNERABILITIES.py

# 5. See 12+ security warnings instantly! 🎉
```

## 🎯 What You Get

- **Real-time scanning** as you type
- **17 vulnerability patterns** (Critical → Low)
- **Inline warnings** with red underlines
- **AI-powered fixes** via GPT-4o
- **Sidebar panel** with all findings
- **Hover tooltips** with detailed info

## 🔍 Detects These Vulnerabilities

| Severity | Examples |
|----------|----------|
| 🔴 Critical | pickle.load, eval, exec, yaml.load |
| 🟠 High | os.system, shell=True, SQL injection, verify=False |
| 🟡 Medium | MD5, SHA1, random, tempfile.mktemp |
| 🔵 Low | assert statements |

## 📝 Commands

- `Cmd+Shift+P` → "Nexula: Login"
- `Cmd+Shift+P` → "Nexula: Scan Current File"
- `Cmd+.` → Quick Fix menu
- Hover over red line → See details

## ✅ Verification

Run automated tests:
```bash
./verify_scanner.sh
# Should show: ✅ All tests passed!
```

## 📚 Full Documentation

- `IDE_SCANNER_GUIDE.md` - Complete guide
- `FIXES_SUMMARY.md` - Technical details
- `README_COMPLETE.md` - Full summary

## 🎊 Status: READY! ✅

All tests passed. Extension compiled. Backend running.

**Press F5 in VS Code to start!**
