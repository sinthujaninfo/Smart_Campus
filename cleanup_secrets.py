#!/usr/bin/env python3
import os
import re
import subprocess

# Secrets to remove
secrets = [
    '***REMOVED***',
    '***REMOVED***'
]

# Get all files in the repo
result = subprocess.run(['git', 'ls-files'], capture_output=True, text=True)
files = result.stdout.strip().split('\n')

# Clean each file
for file_path in files:
    if not file_path or not os.path.exists(file_path):
        continue
    
    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
        
        original_content = content
        for secret in secrets:
            if secret in content:
                content = content.replace(secret, 'SECRET_REMOVED')
                print(f"Removed secret from {file_path}")
        
        if content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
    except Exception as e:
        print(f"Error processing {file_path}: {e}")

print("Cleanup complete!")
