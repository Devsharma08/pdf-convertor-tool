// Backend Code
const express = require('express');
const puppeteer = require('puppeteer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Browser instance management (connection pooling)
let browserInstance = null;

const initBrowser = async () => {
  if (!browserInstance) {
    browserInstance = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-web-security'
      ],
      timeout: 30000
    });
  }
  return browserInstance;
};

app.post('/generate-pdf', async (req, res) => {
  let page;
  try {
    let { content, fileName } = req.body;
    if (!content) return res.status(400).json({ error: 'Content is required' });

    // Reuse browser instance
    const browser = await initBrowser();
    page = await browser.newPage();

    // Convert markdown-style formatting to HTML
    content = content
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\r\n/g, '\n')
      .replace(/\n/g, '<br>');

    const hasHindi = /[\u0900-\u097F]/.test(content);
    
    const sanitizeFileName = (name) => {
      if (!name) return 'Worksheet.pdf';
      let cleanName = name.replace(/\.pdf$/i, '');
      cleanName = cleanName
        .replace(/[\u0900-\u097F]/g, '')
        .replace(/[^a-zA-Z0-9_\-\s]/g, '')
        .replace(/\s+/g, '_')
        .trim();
      if (!cleanName) cleanName = 'Worksheet';
      return `${cleanName}.pdf`;
    };

    const dynamicFileName = sanitizeFileName(fileName);

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;700&family=Inter:wght@400;500;700&display=swap');

body {
  font-family: ${hasHindi ? "'Noto Sans Devanagari','Inter',Arial,sans-serif" : "'Inter',Arial,sans-serif"};
  line-height: 1.5; 
  font-size: 14px; 
  color: #333; 
  margin:0; 
  padding:30px 40px 60px 40px; 
  background:white;
}
p, div, li { margin: 0 0 8px 0; }

.watermark {
  position: fixed; 
  top: 50%; 
  left: 50%; 
  transform: translate(-50%,-50%) rotate(-45deg);
  font-size: 100px; 
  font-weight: bold; 
  color: rgba(0,0,0,0.08); 
  z-index:-1; 
  pointer-events:none; 
  white-space: nowrap;
}
.header{
  text-align:center;
  margin-bottom:20px;
  border-bottom:2px solid #e5e7eb;
  padding-bottom:15px;
}
.logo-container{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:15px;
  margin-bottom:10px;
}
.logo{
  width:50px;
  height:50px;
  background:#2563eb;
  border-radius:8px;
  display:flex;
  align-items:center;
  justify-content:center;
  color:white;
  font-weight:bold;
  font-size:20px;
}
.company-info{text-align:left;}
.company-name{color:#2563eb;font-size:28px;font-weight:bold;margin:0;}
.tagline{color:#6b7280;font-size:16px;margin:2px 0;}
.website{font-size:14px;color:#2563eb;margin:0;}
.header-text{font-size:14px;color:#4b5563;margin:10px 0 0 0;line-height:1.4;}
.content{
  font-size:14px;
  line-height:1.6;
  padding-bottom:20px;
}
.page-number-space{height:40px;width:100%;}

.terms-page {
  page-break-before: always; 
  color: #666; 
  font-size: 0.7em; 
  margin-top:100px; 
  line-height:1.5;
}
.terms-page a {color:#2563eb; text-decoration:none;}
</style>
</head>
<body>
<div class="watermark">EASCODE</div>

<div class="header">
  <div class="logo-container">
    <div class="logo">E</div>
    <div class="company-info">
      <h1 class="company-name">Eascode</h1>
      <p class="tagline">For Parents by Parents</p>
      <p>For more worksheets based on your school syllabus and pattern visit: 
       <p class="website"> <a href="https://eascode.web.app/login">https://eascode.web.app/login</a> </p> 
      </p>
    </div>
  </div>
</div>

<div class="content">${content}</div>
<div class="page-number-space"></div>

<div class="terms-page">

<b>Terms & Conditions:</b><br><br>
This document is provided for personal use only. Unauthorized copying, reproduction, distribution, or modification of any part of this content is strictly prohibited. No portion of this material may be stored in a retrieval system, transmitted, or otherwise used in any form or by any means—electronic, mechanical, photocopying, recording, or otherwise—without the prior written permission of Eascode. All intellectual property rights, including but not limited to copyrights, trademarks, and design rights, are fully reserved.<br><br>
© Eascode Pvt. Ltd. ${new Date().getFullYear()}. All rights reserved. Unauthorized use of this document or its contents may result in civil and/or criminal liability under applicable laws.<br><br>
By using, viewing, or distributing this document, you expressly agree to comply with these terms.
</div>
</body>
</html>
`;

    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '30px', right: '20px', bottom: '40px', left: '20px' },
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate: `<div style="width:100%;text-align:center;font-size:10px;color:#666;padding:10px 0;">© Eascode | Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>`
    });

    await page.close();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${dynamicFileName}"`);
    res.send(pdfBuffer);

  } catch (err) {
    if (page) await page.close();
    console.error('PDF generation error:', err);
    res.status(500).json({ error: 'Failed to generate PDF: ' + err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`PDF Generation service running on http://localhost:${PORT}`));