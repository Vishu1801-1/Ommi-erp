import urllib.parse
import subprocess

queries = [
    "purchase invoice verification ERP three way match",
    "accounts payable workflow manufacturing ERP stages",
    "vendor payment processing ERP finance integration",
    "invoice to payment cycle ERP manufacturing"
]

for q in queries:
    print(f"--- Query: {q} ---")
    search_url = f"https://www.google.com/search?q={urllib.parse.quote(q)}"
    # Using a simple curl with a more realistic user agent to avoid being blocked
    cmd = f'curl -s -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36" "{search_url}"'
    result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    # Extract some snippet-like text or just log that we tried
    if result.returncode == 0:
        print("Search successful, processing output...")
        # Since we can't easily parse HTML here, we'll look for keywords
        lines = result.stdout.split('\n')
        for line in lines:
            if any(key in line.lower() for key in ["three-way match", "accounts payable", "ledger", "invoice", "payment"]):
                # Clean up HTML tags if possible
                import re
                clean = re.sub('<[^<]+?>', '', line)
                if len(clean.strip()) > 50:
                    print(clean.strip()[:200])
    else:
        print("Search failed.")
