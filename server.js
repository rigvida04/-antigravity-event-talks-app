const express = require('express');
const https = require('https');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 5000;

app.use('/static', express.static(path.join(__dirname, 'static')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'templates', 'index.html'));
});

app.get('/api/release-notes', (req, res) => {
  const FEED_URL = 'https://docs.cloud.google.com/feeds/bigquery-release-notes.xml';
  
  https.get(FEED_URL, (response) => {
    let data = '';
    response.on('data', (chunk) => { data += chunk; });
    response.on('end', () => {
      try {
        const entries = [];
        
        // Find all <entry> tags using regex
        const entryMatches = data.match(/<entry>[\s\S]*?<\/entry>/g) || [];
        
        for (const entryXml of entryMatches) {
          const titleMatch = entryXml.match(/<title>([\s\S]*?)<\/title>/);
          const date = titleMatch ? titleMatch[1].trim() : '';
          
          const updatedMatch = entryXml.match(/<updated>([\s\S]*?)<\/updated>/);
          const updated = updatedMatch ? updatedMatch[1].trim() : '';
          
          const linkMatch = entryXml.match(/<link[^>]*?href=["'](.*?)["']/);
          const link = linkMatch ? linkMatch[1].trim() : '';
          
          const contentMatch = entryXml.match(/<content[^>]*?>([\s\S]*?)<\/content>/);
          let contentHtml = contentMatch ? contentMatch[1].trim() : '';
          
          if (contentHtml.startsWith('<![CDATA[')) {
            contentHtml = contentHtml.substring(9, contentHtml.length - 3);
          }
          
          const sub_updates = parseSubUpdates(contentHtml, date, link);
          
          entries.push({
            date,
            updated,
            link,
            sub_updates
          });
        }
        
        res.json({ success: true, entries });
      } catch (err) {
        res.status(500).json({ success: false, error: err.message });
      }
    });
  }).on('error', (err) => {
    res.status(500).json({ success: false, error: err.message });
  });
});

function parseSubUpdates(html, dateStr, baseLink) {
  if (!html) return [];
  
  const parts = html.split(/<h3>(.*?)<\/h3>/g);
  const subUpdates = [];
  
  if (parts.length === 1) {
    const cleanText = html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    subUpdates.push({
      id: `${dateStr.replace(/\s+/g, '_')}_0`,
      type: 'Update',
      html: html,
      text: cleanText,
      link: baseLink
    });
    return subUpdates;
  }
  
  const leadingText = parts[0].trim();
  if (leadingText) {
    const cleanText = leadingText.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    subUpdates.push({
      id: `${dateStr.replace(/\s+/g, '_')}_init`,
      type: 'Info',
      html: leadingText,
      text: cleanText,
      link: baseLink
    });
  }
  
  for (let i = 1; i < parts.length; i += 2) {
    const header = parts[i].trim();
    const body = parts[i + 1] ? parts[i + 1].trim() : '';
    const cleanText = body.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    
    subUpdates.push({
      id: `${dateStr.replace(/\s+/g, '_')}_${Math.floor(i / 2)}`,
      type: header,
      html: `<h3>${header}</h3>${body}`,
      text: cleanText,
      link: baseLink
    });
  }
  
  return subUpdates;
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
