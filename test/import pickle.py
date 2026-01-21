# Manual fix required
import os
import subprocess

# Insecure deserialization - Critical
user_data = pickle.load(open('user_session.pkl', 'rb'))

# Command injection - High
filename = input("Enter filename: ")
os.system(f"cat {filename}")

# Code injection - Critical
user_code = input("Enter code: ")
eval(user_code)
exec(user_code)

# Shell injection - High
subprocess.run(f"ls {filename}", shell=True)

# SQL injection pattern
query = f"SELECT * FROM users WHERE id = {user_input}"

# Hardcoded credentials
API_KEY = "sk-1234567890abcdef"
PASSWORD = "admin123"
