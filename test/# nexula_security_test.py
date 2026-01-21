# vulnerable_app.py - Test file for Nexula IDE Scanner
import pickle
import os
import yaml
import hashlib
import random
import subprocess
import requests
import tempfile

# CRITICAL: Insecure model loading
def load_ml_model(model_file):
    with open(model_file, 'rb') as f:
        model = pickle.load(f)
    return model

# CRITICAL: Dynamic code execution
def calculate(expression):
    result = eval(expression)
    return result

# CRITICAL: Unsafe YAML parsing
def load_config(config_path):
    with open(config_path) as f:
        config = yaml.load(f)
    return config

# HIGH: Command injection vulnerability
def backup_database(db_name):
    os.system(f'pg_dump {db_name} > backup.sql')

# HIGH: Shell injection in subprocess
def compress_files(folder):
    subprocess.run(f'tar -czf archive.tar.gz {folder}', shell=True)

# HIGH: SQL injection
def get_user_data(username):
    query = f"SELECT * FROM users WHERE username = '{username}'"
    return query

# HIGH: Disabled SSL verification
def fetch_api_data(url):
    response = requests.get(url, verify=False)
    return response.json()

# MEDIUM: Weak password hashing
def hash_password(password):
    return hashlib.md5(password.encode()).hexdigest()

# MEDIUM: Insecure random token
def generate_api_key():
    return str(random.randint(100000000, 999999999))

# MEDIUM: Race condition in temp file
def create_temp():
    temp_file = tempfile.mktemp()
    return temp_file

print("Vulnerable app loaded - Nexula should detect 10 security issues")
