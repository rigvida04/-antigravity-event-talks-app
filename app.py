import os
import xml.etree.ElementTree as ET
import urllib.request
import re
import ssl
from flask import Flask, render_template, jsonify

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

def parse_sub_updates(html_content, date_str, base_link):
    if not html_content:
        return []
    
    parts = re.split(r'<h3>(.*?)</h3>', html_content)
    sub_updates = []
    
    if len(parts) == 1:
        clean_text = re.sub(r'<[^>]+>', '', html_content)
        clean_text = ' '.join(clean_text.split())
        sub_updates.append({
            'id': f"{date_str.replace(' ', '_')}_0",
            'type': 'Update',
            'html': html_content,
            'text': clean_text,
            'link': base_link
        })
        return sub_updates
    
    leading_text = parts[0].strip()
    if leading_text:
        clean_text = re.sub(r'<[^>]+>', '', leading_text)
        clean_text = ' '.join(clean_text.split())
        sub_updates.append({
            'id': f"{date_str.replace(' ', '_')}_init",
            'type': 'Info',
            'html': leading_text,
            'text': clean_text,
            'link': base_link
        })
        
    for i in range(1, len(parts), 2):
        header = parts[i].strip()
        body = parts[i+1].strip() if i+1 < len(parts) else ''
        
        clean_text = re.sub(r'<[^>]+>', '', body)
        clean_text = ' '.join(clean_text.split())
        
        sub_updates.append({
            'id': f"{date_str.replace(' ', '_')}_{i//2}",
            'type': header,
            'html': f"<h3>{header}</h3>{body}",
            'text': clean_text,
            'link': base_link
        })
        
    return sub_updates

def fetch_feed_data():
    try:
        ssl_context = ssl._create_unverified_context()
        req = urllib.request.Request(FEED_URL, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, context=ssl_context) as response:
            xml_data = response.read()
        
        root = ET.fromstring(xml_data)
        ns = {'atom': 'http://www.w3.org/2005/Atom'}
        
        entries = []
        for entry_elem in root.findall('atom:entry', ns):
            title = entry_elem.find('atom:title', ns).text
            updated = entry_elem.find('atom:updated', ns).text
            
            link_elem = entry_elem.find('atom:link[@rel="alternate"]', ns)
            if link_elem is None:
                link_elem = entry_elem.find('atom:link', ns)
            link = link_elem.attrib.get('href', '') if link_elem is not None else ''
            
            content_elem = entry_elem.find('atom:content', ns)
            content_html = content_elem.text if content_elem is not None else ''
            
            sub_updates = parse_sub_updates(content_html, title, link)
            
            entries.append({
                'date': title,
                'updated': updated,
                'link': link,
                'sub_updates': sub_updates
            })
        return entries, None
    except Exception as e:
        return [], str(e)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/release-notes')
def get_release_notes():
    entries, error = fetch_feed_data()
    if error:
        return jsonify({'success': False, 'error': error}), 500
    return jsonify({'success': True, 'entries': entries})

if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5000)
