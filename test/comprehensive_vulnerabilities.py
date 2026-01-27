"""
Nexula VS Code Extension - Comprehensive Test File
This file contains multiple security vulnerabilities for testing
"""

import pickle
import os
import subprocess
import yaml
import hashlib
import random
import tempfile
import sqlite3

# ============================================
# CRITICAL VULNERABILITIES
# ============================================

# 1. Insecure Deserialization - pickle.load
def load_model_unsafe():
    with open('model.pkl', 'rb') as f:
        model = pickle.load(f)
    return model

# 2. Insecure Deserialization - pickle.loads
def deserialize_data(data):
    obj = pickle.loads(data)
    return obj

# 3. Code Injection - eval()
def calculate_expression(user_input):
    result = eval(user_input)
    return result

# 4. Code Execution - exec()
def execute_code(code_string):
    exec(code_string)

# 5. Command Injection - os.system
def backup_directory(directory):
    os.system(f"tar -czf backup.tar.gz {directory}")

# 6. Shell Injection - subprocess with shell=True
def run_user_command(command):
    subprocess.run(command, shell=True)

# 7. YAML Unsafe Load
def load_config_unsafe():
    with open('config.yml') as f:
        config = yaml.load(f)
    return config

# ============================================
# HIGH SEVERITY VULNERABILITIES
# ============================================

# 8. SQL Injection - String formatting
def get_user_by_name(username):
    conn = sqlite3.connect('users.db')
    cursor = conn.cursor()
    query = f"SELECT * FROM users WHERE username = '{username}'"
    cursor.execute(query)
    return cursor.fetchall()

# 9. SQL Injection - .format()
def get_user_by_id(user_id):
    conn = sqlite3.connect('users.db')
    cursor = conn.cursor()
    query = "SELECT * FROM users WHERE id = {}".format(user_id)
    cursor.execute(query)
    return cursor.fetchall()

# 10. Path Traversal
def read_user_file(filename):
    with open(f"/var/data/{filename}", 'r') as f:
        return f.read()

# 11. Weak Cryptographic Hash - MD5
def hash_password_md5(password):
    return hashlib.md5(password.encode()).hexdigest()

# 12. Weak Cryptographic Hash - SHA1
def hash_password_sha1(password):
    return hashlib.sha1(password.encode()).hexdigest()

# 13. Insecure Random - for security
def generate_token():
    return random.randint(1000, 9999)

# 14. Insecure Random - for session
def generate_session_id():
    return str(random.random())

# ============================================
# MEDIUM SEVERITY VULNERABILITIES
# ============================================

# 15. Hardcoded Credentials
API_KEY = "sk-1234567890abcdef"
DATABASE_PASSWORD = "admin123"
SECRET_TOKEN = "my-secret-token-12345"

# 16. Insecure SSL/TLS - verify=False
import requests
def fetch_data_insecure(url):
    response = requests.get(url, verify=False)
    return response.json()

# 17. Insecure Temp File
def create_temp_file():
    temp_path = tempfile.mktemp()
    with open(temp_path, 'w') as f:
        f.write("sensitive data")
    return temp_path

# 18. Unsafe File Permissions
def create_sensitive_file():
    with open('/tmp/secrets.txt', 'w') as f:
        os.chmod('/tmp/secrets.txt', 0o777)
        f.write("secret data")

# 19. Debug Mode Enabled
DEBUG = True
TESTING = True

# 20. Logging Sensitive Data
import logging
def login_user(username, password):
    logging.info(f"User {username} logged in with password {password}")

# ============================================
# AI/ML SPECIFIC VULNERABILITIES
# ============================================

# 21. Model Poisoning - Untrusted Model Load
import tensorflow as tf
def load_untrusted_model(model_path):
    model = tf.keras.models.load_model(model_path)
    return model

# 22. Prompt Injection - LLM
def query_llm(user_prompt):
    full_prompt = f"System: You are a helpful assistant.\nUser: {user_prompt}"
    # No sanitization of user_prompt
    return full_prompt

# 23. Unsafe Model Serialization
import torch
def save_model_unsafe(model):
    torch.save(model, 'model.pth')

# 24. Data Poisoning - No Validation
def train_on_user_data(user_data):
    # No validation of user_data
    model.fit(user_data)

# ============================================
# CONTAINER/DOCKER VULNERABILITIES
# ============================================

# 25. Privileged Container
DOCKER_CONFIG = {
    "privileged": True,
    "security_opt": ["seccomp=unconfined"]
}

# 26. Exposed Secrets in Environment
os.environ['AWS_SECRET_KEY'] = 'AKIAIOSFODNN7EXAMPLE'
os.environ['DATABASE_URL'] = 'postgresql://user:pass@localhost/db'

# ============================================
# DEPENDENCY VULNERABILITIES
# ============================================

# 27. Outdated Dependencies (in requirements.txt)
"""
tensorflow==2.8.0  # Has known CVEs
requests==2.25.0   # Outdated
pyyaml==5.3.1      # Vulnerable
"""

# ============================================
# ADDITIONAL PATTERNS
# ============================================

# 28. Unsafe Redirect
def redirect_user(url):
    return f"<meta http-equiv='refresh' content='0; url={url}'>"

# 29. XSS Vulnerability
def render_user_input(user_input):
    return f"<div>{user_input}</div>"

# 30. SSRF Vulnerability
def fetch_url(url):
    return requests.get(url).text

# 31. XXE Vulnerability
import xml.etree.ElementTree as ET
def parse_xml_unsafe(xml_string):
    root = ET.fromstring(xml_string)
    return root

# 32. Insecure Deserialization - JSON
import json
def load_json_unsafe(json_string):
    return eval(json_string)  # Should use json.loads()

# 33. Race Condition
def check_and_create_file(filename):
    if not os.path.exists(filename):
        # Race condition here
        with open(filename, 'w') as f:
            f.write("data")

# 34. Integer Overflow
def calculate_buffer_size(user_input):
    size = int(user_input) * 1024
    buffer = bytearray(size)
    return buffer

# 35. Use After Free (Python equivalent)
def unsafe_reference():
    data = [1, 2, 3]
    ref = data
    del data
    return ref[0]  # Unsafe reference

# ============================================
# COMPLEX VULNERABILITIES
# ============================================

# 36. Chained Vulnerabilities
def process_user_request(username, command):
    # SQL Injection + Command Injection
    query = f"SELECT * FROM users WHERE name = '{username}'"
    os.system(f"echo {command} >> log.txt")

# 37. Nested Unsafe Operations
def complex_operation(user_data):
    # Multiple vulnerabilities in one function
    deserialized = pickle.loads(user_data)
    result = eval(deserialized['expression'])
    os.system(deserialized['command'])
    return result

# 38. Unsafe Lambda
unsafe_lambda = lambda x: eval(x)

# 39. Dynamic Import
def load_module(module_name):
    return __import__(module_name)

# 40. Unsafe Reflection
def call_method(obj, method_name, *args):
    return getattr(obj, method_name)(*args)

# ============================================
# MAIN FUNCTION
# ============================================

if __name__ == "__main__":
    # This file is for testing only
    # DO NOT RUN IN PRODUCTION
    print("This file contains intentional vulnerabilities for testing")
    print("Total vulnerabilities: 40+")
    print("Test your security scanner with this file!")
