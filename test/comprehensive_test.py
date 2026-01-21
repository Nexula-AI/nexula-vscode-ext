"""
Test file for Nexula IDE Scanner - 150+ Patterns
Tests Python, JavaScript, and multi-language detection
"""

# Python Critical Issues
import pickle
data = pickle.load(open('model.pkl', 'rb'))  # PY-001: Unsafe Pickle

eval(user_input)  # PY-002: Code Injection
exec(malicious_code)  # PY-003: Code Injection

import os
os.system('rm -rf ' + directory)  # PY-005: Command Injection

import subprocess
subprocess.run(f'git clone {repo}', shell=True)  # PY-006: Shell Injection

# AI/ML Framework Issues
import torch
model = torch.load('model.pth')  # PY-PT-001: Unsafe PyTorch deserialization

from transformers import AutoModel
model = AutoModel.from_pretrained('model', trust_remote_code=True)  # PY-HF-001: Remote code execution

import tensorflow as tf
model = tf.keras.models.load_model('model.h5', compile=True)  # PY-TF-001: Unsafe TensorFlow loading

# Data Processing Issues
import pandas as pd
df = pd.read_pickle('data.pkl')  # PY-PD-002: Unsafe pandas pickle

import numpy as np
data = np.load('data.npy', allow_pickle=True)  # PY-NP-001: NumPy pickle deserialization

# Cryptography Issues
import hashlib
hash_obj = hashlib.md5(password.encode())  # PY-010: Weak hash (MD5)

import random
token = random.randint(1000, 9999)  # PY-009: Weak random for security

# SQL Injection
cursor.execute(f"SELECT * FROM users WHERE id = {user_id}")  # PY-SQL-002: SQL injection via f-string

print("✅ Test file created with 13 critical vulnerabilities")
print("Expected findings: 13 issues across Python patterns")
