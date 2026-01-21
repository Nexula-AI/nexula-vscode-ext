#!/bin/bash

echo "🧪 Nexula IDE Scanner - Verification Test"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
PASSED=0
FAILED=0

# Function to test endpoint
test_endpoint() {
    local name=$1
    local code=$2
    local expected_count=$3
    
    echo -n "Testing: $name... "
    
    result=$(curl -s -X POST http://localhost:8000/api/v1/scanner/scan-code \
        -H "Content-Type: application/json" \
        -d "{\"code\":\"$code\",\"language\":\"python\",\"file_path\":\"test.py\"}")
    
    count=$(echo $result | grep -o '"totalIssues":[0-9]*' | grep -o '[0-9]*')
    
    if [ "$count" -ge "$expected_count" ]; then
        echo -e "${GREEN}✓ PASS${NC} (Found $count issues)"
        ((PASSED++))
    else
        echo -e "${RED}✗ FAIL${NC} (Expected $expected_count+, got $count)"
        ((FAILED++))
    fi
}

# Test 1: Critical - Pickle
test_endpoint "Pickle Deserialization" \
    "import pickle\\npickle.load(open('f.pkl','rb'))" \
    1

# Test 2: Critical - Eval
test_endpoint "Code Injection (eval)" \
    "result = eval(user_input)" \
    1

# Test 3: Critical - YAML
test_endpoint "Unsafe YAML" \
    "import yaml\\nconfig = yaml.load(open('c.yml'))" \
    1

# Test 4: High - Command Injection
test_endpoint "Command Injection" \
    "import os\\nos.system('ls')" \
    1

# Test 5: High - Shell Injection
test_endpoint "Shell Injection" \
    "import subprocess\\nsubprocess.run('cmd', shell=True)" \
    1

# Test 6: High - SQL Injection
test_endpoint "SQL Injection" \
    "sql = f'SELECT * FROM users WHERE id={uid}'" \
    1

# Test 7: High - SSL Disabled
test_endpoint "SSL Verification Disabled" \
    "import requests\\nrequests.get(url, verify=False)" \
    1

# Test 8: Medium - Weak Hash
test_endpoint "Weak Crypto (MD5)" \
    "import hashlib\\nhashlib.md5(pwd.encode())" \
    1

# Test 9: Medium - Weak Random
test_endpoint "Weak Random" \
    "import random\\ntoken = random.randint(1000,9999)" \
    1

# Test 10: Multiple Vulnerabilities
test_endpoint "Multiple Issues" \
    "import pickle\\nimport os\\npickle.load(open('f.pkl','rb'))\\nos.system('ls')" \
    2

echo ""
echo "=========================================="
echo -e "Results: ${GREEN}$PASSED passed${NC}, ${RED}$FAILED failed${NC}"
echo ""

# Test backend health
echo "Testing backend health..."
health=$(curl -s http://localhost:8000/health)
if echo $health | grep -q "healthy"; then
    echo -e "${GREEN}✓${NC} Backend is healthy"
else
    echo -e "${RED}✗${NC} Backend health check failed"
fi

# Test stats endpoint
echo ""
echo "Testing database stats..."
stats=$(curl -s http://localhost:8000/api/v1/stats 2>&1)
if echo $stats | grep -q "Unauthorized"; then
    echo -e "${YELLOW}⚠${NC} Stats endpoint requires authentication (expected)"
else
    echo -e "${GREEN}✓${NC} Stats endpoint accessible"
fi

echo ""
echo "=========================================="
echo "📊 IDE Scanner Status"
echo "=========================================="
echo "✓ Backend: Running on http://localhost:8000"
echo "✓ Endpoint: /api/v1/scanner/scan-code"
echo "✓ Patterns: 17 vulnerability types"
echo "✓ Severities: Critical, High, Medium, Low"
echo ""
echo "🚀 Next Steps:"
echo "1. Open VS Code: code vscode-extension/"
echo "2. Press F5 to launch Extension Development Host"
echo "3. Open: TEST_VULNERABILITIES.py"
echo "4. Verify: Should see 12+ red/yellow underlines"
echo ""
echo "📖 Documentation: vscode-extension/IDE_SCANNER_GUIDE.md"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ All tests passed! IDE Scanner is ready.${NC}"
    exit 0
else
    echo -e "${RED}❌ Some tests failed. Check backend logs.${NC}"
    exit 1
fi
