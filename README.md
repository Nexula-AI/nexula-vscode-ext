# Nexula AI Security

Real-time AI/ML security scanning directly in your IDE. Detect vulnerabilities, insecure dependencies, and AI-specific threats as you code.

## Features

- ✅ **Real-time SAST scanning** - Find vulnerabilities as you type
- ✅ **Dependency scanning** - Scan requirements.txt, package.json
- ✅ **AI/ML security** - Detect model poisoning, prompt injection
- ✅ **Inline warnings** - Red squiggly lines under vulnerable code
- ✅ **CERT-IN compliance** - India-specific vulnerability checks
- ✅ **Auto-remediation** - Quick fix suggestions

## Installation

1. Install from VS Code Marketplace (search "Nexula AI")
2. Or run: `code --install-extension nexula.nexula-ai`

## Getting Started

1. **Login to Nexula**:
   - Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows)
   - Type "Nexula: Login"
   - Enter your credentials (register at [cloud.nexula.one](https://cloud.nexula.one))

2. **Start coding!** - Extension scans automatically

## Usage

### Commands

- `Nexula: Scan Current File` - Scan the active file
- `Nexula: Scan Entire Workspace` - Scan all Python files
- `Nexula: Login` - Login to Nexula AI
- `Nexula: Logout` - Logout
- `Nexula: Open Dashboard` - Open web dashboard

### Automatic Scanning

Extension automatically scans:
- On file save (default: enabled)
- On file open (Python files)
- Real-time as you type (default: enabled, 2s debounce)

### Inline Warnings

Vulnerabilities appear as:
- 🔴 **Red squiggly lines** - Critical/High severity
- 🟡 **Yellow squiggly lines** - Medium severity
- 🔵 **Blue squiggly lines** - Low/Info severity

Hover over the line to see:
- Vulnerability title
- Description
- Severity
- CVE ID (if applicable)

## Configuration

Open VS Code settings and search for "Nexula":

```json
{
  "nexula.enableRealTimeScan": true,
  "nexula.scanOnSave": true,
  "nexula.showInlineWarnings": true
}
```

## Example

### Before (Vulnerable Code):
```python
import tensorflow as tf  # No warning yet

model = pickle.load(open('model.pkl', 'rb'))  # No warning yet
```

### After (With Nexula Extension):
```python
import tensorflow as tf  # ⚠️ TensorFlow 2.8.0 has 3 CVEs
                         # Hover: Upgrade to 2.12.0

model = pickle.load(open('model.pkl', 'rb'))  # 🔴 High: Pickle Deserialization
                                              # Hover: Use joblib.load() instead
```

## Requirements

- VS Code 1.80.0 or higher
- Nexula account (register at [cloud.nexula.one](https://cloud.nexula.one))

## Supported Languages

- Python (full support)
- JavaScript/TypeScript (coming soon)
- Java (coming soon)

## Supported Files

- `.py` - Python source files
- `requirements.txt` - Python dependencies
- `package.json` - Node.js dependencies (coming soon)
- `Dockerfile` - Container security (coming soon)

## Troubleshooting

### Extension not working?

1. Check you're logged in:
   - Run "Nexula: Login" command

2. Check extension logs:
   - View → Output → Select "Nexula AI"

### No warnings showing?

1. Check settings:
   - `nexula.showInlineWarnings` should be `true`

2. Save the file:
   - Extension scans on save by default

3. Check file type:
   - Only Python files supported currently

## Support

- Documentation: [docs.nexula.one](https://docs.nexula.one)
- Dashboard: [cloud.nexula.one](https://cloud.nexula.one)
- Email: support@nexula.one

## License

MIT License - Copyright © 2026 Nexula AI Labs
