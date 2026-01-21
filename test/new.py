# test_nexula_scanner.py - Live Test File
import pickle
import os
import yaml
import hashlib
import random
import subprocess
import requests

# CRITICAL: Insecure pickle deserialization
def load_model():
    model = pickle.load(open('model.pkl', 'rb'))
    return model

# CRITICAL: Code injection with eval
def calculate(user_input):
    result = eval(user_input)
    return result

# CRITICAL: Unsafe YAML loading
def load_config():
    config = yaml.load(open('config.yml'))
    return config

# HIGH: Command injection
def backup_file(filename):
    os.system(f'tar -czf backup.tar.gz {filename}')

# HIGH: Shell injection
def compress_folder(path):
    subprocess.run(f'zip -r archive.zip {path}', shell=True)

# HIGH: SQL injection
def get_user(username):
    sql = f"SELECT * FROM users WHERE name = '{username}'"
    return sql

# HIGH: SSL verification disabled
def fetch_api(url):
    response = requests.get(url, verify=False)
    return response.json()

# MEDIUM: Weak MD5 hash
def hash_password(password):
    return hashlib.md5(password.encode()).hexdigest()

# MEDIUM: Weak random for token
def generate_token():
    return random.randint(1000, 9999)

print("Test complete - should see 9 red/yellow underlines!")
