import os
import urllib.request
import zipfile

url = "https://github.com/git-for-windows/git/releases/download/v2.45.2.windows.1/MinGit-2.45.2-64-bit.zip"
zip_path = "mingit.zip"
extract_path = "git_portable"

print("Downloading MinGit...")
try:
    # Use urllib to download the zip file
    urllib.request.urlretrieve(url, zip_path)
    print("Downloaded successfully. Extracting...")
    
    # Extract the zip contents to the git_portable directory
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(extract_path)
    
    print("Extracted successfully!")
    # Clean up zip file
    if os.path.exists(zip_path):
        os.remove(zip_path)
except Exception as e:
    print("Error during download/extraction:", e)
