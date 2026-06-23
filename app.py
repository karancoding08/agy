import os
import time
import urllib.request
import xml.etree.ElementTree as ET
from flask import Flask, render_template, jsonify, request
import requests
from bs4 import BeautifulSoup

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"
CACHE_FILE = "release_notes_cache.xml"
CACHE_EXPIRY_SECONDS = 3600  # 1 hour

def fetch_feed_data(force=False):
    """
    Fetches the feed from the URL or returns the cached version if it's still valid.
    """
    now = time.time()
    
    # Check if cache exists and is fresh
    if not force and os.path.exists(CACHE_FILE):
        file_age = now - os.path.getmtime(CACHE_FILE)
        if file_age < CACHE_EXPIRY_SECONDS:
            try:
                with open(CACHE_FILE, 'r', encoding='utf-8') as f:
                    return f.read(), "cache"
            except Exception as e:
                print(f"Error reading cache file: {e}")

    # Fetch from URL
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        response = requests.get(FEED_URL, headers=headers, timeout=15)
        response.raise_for_status()
        xml_content = response.text
        
        # Save to cache
        with open(CACHE_FILE, 'w', encoding='utf-8') as f:
            f.write(xml_content)
            
        return xml_content, "fresh"
    except Exception as e:
        print(f"Error fetching feed: {e}")
        # Fallback to cache if available, even if expired
        if os.path.exists(CACHE_FILE):
            try:
                with open(CACHE_FILE, 'r', encoding='utf-8') as f:
                    return f.read(), "fallback_cache"
            except Exception as read_err:
                print(f"Error reading fallback cache file: {read_err}")
        raise e

def parse_entry_content(html_content):
    """
    Parses the HTML content of a feed entry and splits it into individual updates
    categorized by their headers (e.g. Feature, Issue, Change, Announcement).
    """
    soup = BeautifulSoup(html_content, 'html.parser')
    updates = []
    
    # Find all h3 tags
    h3_tags = soup.find_all('h3')
    if not h3_tags:
        # If there are no h3 tags, treat the whole content as one update
        return [{
            "type": "Update",
            "html": str(soup),
            "text": soup.get_text().strip()
        }]
        
    for h3 in h3_tags:
        update_type = h3.get_text().strip()
        
        # Gather all siblings until the next h3
        siblings = []
        for sibling in h3.next_siblings:
            if sibling.name == 'h3':
                break
            siblings.append(str(sibling))
            
        html_body = "".join(siblings)
        # Parse the gathered sibling HTML to extract plain text nicely
        body_soup = BeautifulSoup(html_body, 'html.parser')
        text_body = body_soup.get_text().strip()
        
        updates.append({
            "type": update_type,
            "html": html_body,
            "text": text_body
        })
        
    return updates

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/release-notes')
def get_release_notes():
    force_refresh = request.args.get('refresh', 'false').lower() == 'true'
    
    try:
        xml_content, source = fetch_feed_data(force=force_refresh)
        
        # Parse XML
        # Atom feeds have namespaces, let's register them or use local-name queries
        # The namespace is usually http://www.w3.org/2005/Atom
        root = ET.fromstring(xml_content.encode('utf-8'))
        
        # Namespace map
        ns = {'atom': 'http://www.w3.org/2005/Atom'}
        
        feed_title = root.find('atom:title', ns)
        feed_title_text = feed_title.text if feed_title is not None else "BigQuery Release Notes"
        
        entries = []
        for entry in root.findall('atom:entry', ns):
            title = entry.find('atom:title', ns)
            date_str = title.text if title is not None else "Unknown Date"
            
            link_el = entry.find('atom:link[@rel="alternate"]', ns)
            if link_el is None:
                link_el = entry.find('atom:link', ns)
            link = link_el.attrib.get('href', '') if link_el is not None else ''
            
            content_el = entry.find('atom:content', ns)
            raw_html = content_el.text if content_el is not None else ''
            
            # Parse updates inside the entry html
            updates = parse_entry_content(raw_html)
            
            entries.append({
                "date": date_str,
                "link": link,
                "updates": updates
            })
            
        return jsonify({
            "success": True,
            "title": feed_title_text,
            "source": source,
            "entries": entries
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5000)
