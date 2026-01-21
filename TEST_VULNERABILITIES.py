# Test file for Nexula IDE Scanner
# This file contains intentional vulnerabilities for testing

import pickle
import os
import yaml
import hashlib
import random

# CRITICAL: Insecure Deserialization
def load_model():
    with open('model.pkl', 'rb') as f:
        model = pickle.load(f)  # Should trigger Critical warning
    return model

# CRITICAL: Code Injection
def execute_code(user_input):
    result = eval(user_input)  # Should trigger Critical warning
    exec(user_input)  # Should trigger Critical warning
    return result

# HIGH: Command Injection
def run_command(filename):
    os.system(f"cat {filename}")  # Should trigger High warning
    
# HIGH: SQL Injection
def get_user(username):
    sql = f"SELECT * FROM users WHERE name = '{username}'"  # Should trigger High warning
    return sql

# HIGH: Shell Injection
import subprocess
def backup_file(path):
    subprocess.run(f"tar -czf backup.tar.gz {path}", shell=True)  # Should trigger High warning

# CRITICAL: Unsafe YAML
def load_config():
    with open('config.yml') as f:
        config = yaml.load(f)  # Should trigger Critical warning
    return config

# MEDIUM: Weak Crypto
def hash_password(password):
    return hashlib.md5(password.encode()).hexdigest()  # Should trigger Medium warning

# MEDIUM: Weak Random
def generate_token():
    return random.randint(1000, 9999)  # Should trigger Medium warning

# HIGH: SSL Verification Disabled
import requests
def fetch_data(url):
    response = requests.get(url, verify=False)  # Should trigger High warning
    return response.json()

print("This file should trigger 10+ security warnings in VS Code")
