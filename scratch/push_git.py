import subprocess
import os
import sys

git_bin = os.path.abspath("git_portable/cmd/git.exe")
repo_url = "https://github.com/karancoding08/agy.git"

def run_git(args, capture=True):
    cmd = [git_bin] + args
    print(f"Running: {' '.join(cmd)}")
    if capture:
        result = subprocess.run(cmd, capture_output=True, text=True)
        print("STDOUT:", result.stdout)
        print("STDERR:", result.stderr)
        return result.returncode == 0, result.stdout, result.stderr
    else:
        result = subprocess.run(cmd)
        print("EXIT CODE:", result.returncode)
        return result.returncode == 0, "", ""

# Ensure we have git_portable
if not os.path.exists(git_bin):
    print(f"Error: {git_bin} not found!")
    sys.exit(1)

# 1. Git Init
if not os.path.exists(".git"):
    run_git(["init"])

# 2. Config dummy user info so commit doesn't fail
# Checking if global user exists first
success, out, err = run_git(["config", "user.name"])
if not out.strip():
    run_git(["config", "user.name", "karancoding08"])
    run_git(["config", "user.email", "karan@example.com"])

# 3. Git Add
run_git(["add", "."])

# 4. Git Commit
run_git(["commit", "-m", "Initial commit of BigQuery Release Notes Explorer"])

# 5. Git Remote
run_git(["remote", "remove", "origin"])
run_git(["remote", "add", "origin", repo_url])

# 6. Branch -M main
run_git(["branch", "-M", "main"])

# 7. Git Push
print("--- Attempting Git Push ---")
print("Note: If authentication is required, a sign-in popup may appear on your screen.")
# We run push with capture=False so that Windows Git Credential Manager popup can display.
success, _, _ = run_git(["push", "-u", "origin", "main"], capture=False)

if success:
    print("PUSH SUCCESSFUL!")
else:
    print("PUSH FAILED. See error output above.")
