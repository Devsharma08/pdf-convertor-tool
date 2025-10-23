import React from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import logo from './assets/logo.png';

function App3() {
  const generatePdf = async () => {
    try {
      const pdfDoc = await PDFDocument.create();
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      let logoImage = null;
      try {
        const logoUrl = logo;
        const logoBytes = await fetch(logoUrl).then((res) => res.arrayBuffer());
        const uint8Array = new Uint8Array(logoBytes);
        
        if (uint8Array[0] === 0x89 && uint8Array[1] === 0x50 && uint8Array[2] === 0x4E && uint8Array[3] === 0x47) {
          logoImage = await pdfDoc.embedPng(logoBytes);
        } else if (uint8Array[0] === 0xFF && uint8Array[1] === 0xD8) {
          logoImage = await pdfDoc.embedJpg(logoBytes);
        }
      } catch (error) {
        console.warn("Failed to load logo:", error);
      }

      const pageWidth = 595.28;
      const pageHeight = 841.89;
      const margin = 50;
      const contentWidth = pageWidth - margin * 2;

      const textColor = rgb(0, 0, 0);
      const grayColor = rgb(0.5, 0.5, 0.5);
      const blueColor = rgb(0, 0.3, 0.7);

      const drawFooter = (page, pageNumber, totalPages) => {
        const footerText = `© Eascode Pvt. Ltd. ${new Date().getFullYear()} | Page ${pageNumber} of ${totalPages}`;
        page.drawText(footerText, {
          x: pageWidth / 2 - helveticaFont.widthOfTextAtSize(footerText, 9) / 2,
          y: 25,
          size: 9,
          font: helveticaFont,
          color: grayColor,
        });
      };

      const drawFirstPageHeader = (page) => {
        const companyName = "Eascode";
        const tagline = "For Parents by Parents";
        const websiteText = "For more worksheets based on your school syllabus and pattern visit :";
        const websiteUrl = "https://eascode.web.app";
        
        const centerX = pageWidth / 2;
        
        if (logoImage) {
          const logoWidth = 50;
          const logoHeight = 50;
          page.drawImage(logoImage, {
            x: centerX - logoWidth / 2,
            y: pageHeight - margin - logoHeight,
            width: logoWidth,
            height: logoHeight,
          });
        }
        
        const companyNameY = pageHeight - margin - (logoImage ? 80 : 30);
        page.drawText(companyName, {
          x: centerX - helveticaBold.widthOfTextAtSize(companyName, 24) / 2,
          y: companyNameY,
          size: 24,
          font: helveticaBold,
          color: blueColor,
        });
        
        const taglineY = companyNameY - 25;
        page.drawText(tagline, {
          x: centerX - helveticaFont.widthOfTextAtSize(tagline, 12) / 2,
          y: taglineY,
          size: 12,
          font: helveticaFont,
          color: grayColor,
        });
        
        const websiteTextY = taglineY - 25;
        page.drawText(websiteText, {
          x: centerX - helveticaFont.widthOfTextAtSize(websiteText, 10) / 2,
          y: websiteTextY,
          size: 10,
          font: helveticaFont,
          color: textColor,
        });

        const websiteUrlY = websiteTextY - 15;
        page.drawText(websiteUrl, {
          x: centerX - helveticaFont.widthOfTextAtSize(websiteUrl, 10) / 2,
          y: websiteUrlY,
          size: 10,
          font: helveticaFont,
          color: blueColor,
        });

        const lineY = websiteUrlY - 20;
        page.drawLine({
          start: { x: margin, y: lineY },
          end: { x: pageWidth - margin, y: lineY },
          thickness: 1,
          color: grayColor,
        });

        return lineY - 30;
      };

      const wrapText = (text, font, size, maxWidth) => {
        const paragraphs = text.split('\n');
        const lines = [];
        
        for (const paragraph of paragraphs) {
          if (paragraph.trim() === '') {
            lines.push({ text: '', type: 'empty' });
            continue;
          }
          
          const words = paragraph.split(' ');
          let currentLine = '';
          
          let lineType = 'normal';
          let cleanParagraph = paragraph.replace(/\*\*/g, ''); // Remove all stars
          
          if (paragraph.startsWith('## ')) {
            lineType = 'main-heading';
            cleanParagraph = paragraph.replace('## ', '');
          } else if (paragraph.trim().startsWith('**') && paragraph.trim().endsWith('**') && paragraph.split('**').length === 3) {
            lineType = 'bold-heading';
            cleanParagraph = paragraph.replace(/\*\*/g, '');
          } else if (/^[IVX]+\./.test(paragraph.trim())) {
            lineType = 'section-heading';
          } else if (/^\d+\./.test(paragraph.trim())) {
            lineType = 'question';
          }
          
          for (let i = 0; i < words.length; i++) {
            const word = words[i].replace(/\*\*/g, ''); // Remove stars from individual words
            const cleanWord = word.replace(/[^\x00-\xFF]/g, '');
            
            if (cleanWord === '') continue;
            
            const testLine = currentLine ? `${currentLine} ${cleanWord}` : cleanWord;
            const testWidth = font.widthOfTextAtSize(testLine, size);
            
            if (testWidth <= maxWidth) {
              currentLine = testLine;
            } else {
              if (currentLine) {
                lines.push({ text: currentLine, type: lineType });
              }
              currentLine = cleanWord;
            }
          }
          
          if (currentLine) {
            lines.push({ text: currentLine, type: lineType });
          }
        }
        
        return lines;
      };

      const worksheetContent = `**Worksheet - Standard 9 Maths**

**Topic: Comparison - Greater or Smaller**

1.  Which is greater: 3456 or 3546?
2.  Which is smaller: 9876 or 9786?
3.  Which is greater: -1234 or -1324?
4.  Which is smaller: -4567 or -4576?
5.  Which is greater: 2345/6789 or 3456/7890?
6.  Which is smaller: 5678/9012 or 6789/12345?
7.  Which is greater: (1234 + 5678) or (1235 + 5677)?
8.  Which is smaller: (9876 - 4321) or (9875 - 4320)?
9.  Which is greater: (123 * 456) or (124 * 455)?
10. Which is smaller: (789 / 3) or (790 / 3)?

**Topic: Comparison - Multiple Choice Questions**

1.  Which of the following is the greatest?
    (a) 1234 + 567  (b) 1235 + 566 (c) 1233 + 568  (d) 1236 + 565
2.  Which of the following is the smallest?
    (a) 9876 - 123 (b) 9875 - 124 (c) 9877 - 122 (d) 9874 - 125
3.  Which of the following is the greatest?
    (a) 4567 * 2 (b) 4566 * 3 (c) 4568 * 1 (d) 4565 * 4
4.  Which of the following is the smallest?
    (a) 7890 / 2 (b) 7891 / 3 (c) 7889 / 1 (d) 7892 / 4
5.  Which of the following is the greatest?
    (a) (234 + 567) * 2 (b) (235 + 566) * 3 (c) (233 + 568) * 1 (d) (236 + 565) * 4
6.  Which of the following is the smallest?
    (a) (1111 - 111) / 2 (b) (1110 - 110) / 3 (c) (1112 - 112) / 1 (d) (1109 - 109) / 4
7.  Which of the following is the greatest?
    (a) 2468/1 (b) 1234+1 (c) 5678-1 (d) 3579/1
8.  Which of the following is the smallest?
    (a) 1357*0 (b) 2468*0 (c) 3579*0 (d) 4680*0
9.  If x = 1234 and y = 5678, which expression yields the greatest result?
    (a) x + y (b) x - y (c) y - x (d) x * y
10. If a = 9876 and b = 4321, which expression yields the smallest result?
    (a) a + b (b) a - b (c) b - a (d) a / b

**Answers**

**Topic: Comparison - Greater or Smaller**

1.  3546
2.  9786
3.  -1234
4.  -4576
5.  3456/7890
6.  5678/9012
7.  (1234 + 5678)
8.  (9875 - 4320)
9.  (124 * 455)
10. (789 / 3)

**Topic: Comparison - Multiple Choice Questions**

1.  (d)
2.  (d)
3.  (a)
4.  (d)
5.  (d)
6.  (a)
7.  (d)
8.  (a), (b), (c), (d) (All are equal)
9.  (d)
10. (c)

`;

      const lines = wrapText(worksheetContent, helveticaFont, 10, contentWidth);

      let page = pdfDoc.addPage([pageWidth, pageHeight]);
      const startY = drawFirstPageHeader(page);
      let y = startY;

      for (let i = 0; i < lines.length; i++) {
        if (y < margin + 80) {
          page = pdfDoc.addPage([pageWidth, pageHeight]);
          y = pageHeight - margin - 60;
        }
        
        const line = lines[i];
        
        if (line.type === 'empty') {
          y -= 12;
          continue;
        }
        
        let textSize = 10;
        let isBold = false;
        let spacing = 12;
        
        switch (line.type) {
          case 'main-heading':
            textSize = 16;
            isBold = true;
            spacing = 18;
            y -= 5;
            break;
          case 'bold-heading':
            textSize = 12;
            isBold = true;
            spacing = 14;
            break;
          case 'section-heading':
            textSize = 11;
            isBold = true;
            spacing = 14;
            y -= 3;
            break;
          default:
            textSize = 10;
            isBold = false;
            spacing = 12;
        }
        
        page.drawText(line.text, {
          x: margin,
          y,
          size: textSize,
          font: isBold ? helveticaBold : helveticaFont,
          color: textColor,
        });
        y -= spacing;
      }

      const termsText =
        "Terms & Conditions:\n\n" +
        "This document is provided for personal use only. Unauthorized copying, " +
        "reproduction, distribution, or modification of any part of this content is strictly prohibited. " +
        "No portion of this material may be stored in a retrieval system, transmitted, or otherwise " +
        "used in any form or by any means—electronic, mechanical, photocopying, recording, or otherwise— " +
        "without the prior written permission of Eascode. All intellectual property rights, including " +
        "but not limited to copyrights, trademarks, and design rights, are fully reserved.\n\n" +
        `© Eascode Pvt. Ltd. ${new Date().getFullYear()}.\n` +
        "All rights reserved. Unauthorized use of this document or its contents may result in " +
        "civil and/or criminal liability under applicable laws.\n\n" +
        "By using, viewing, or distributing this document, you expressly agree to comply with these terms.";

      const termsLines = wrapText(termsText, helveticaFont, 9, contentWidth);
      const termsPage = pdfDoc.addPage([pageWidth, pageHeight]);
      let termsY = pageHeight - margin - 60;

      termsPage.drawLine({
        start: { x: margin, y: termsY },
        end: { x: pageWidth - margin, y: termsY },
        thickness: 1,
        color: grayColor,
      });

      termsY -= 20;

      for (let t of termsLines) {
        if (t.text !== '') {
          termsPage.drawText(t.text, {
            x: margin,
            y: termsY,
            size: 9,
            font: helveticaFont,
            color: grayColor,
          });
        }
        termsY -= 11;
      }

      const totalPages = pdfDoc.getPages().length;
      pdfDoc.getPages().forEach((pg, i) => {
        drawFooter(pg, i + 1, totalPages);
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      
      // Dynamic PDF name based on worksheet content
      const worksheetTitle = worksheetContent.split('\n')[0].replace(/[^a-zA-Z0-9\s]/g, '');
      a.download = `${worksheetTitle || 'Worksheet'}.pdf`;
      
      a.click();
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Check console for details.");
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-4 text-blue-700">
        PDF Worksheet Generator
      </h1>
      <p className="text-gray-600 mb-6">
        Generate Standard 9 English Language Worksheet with Antonyms exercises.
      </p>
      <button
        onClick={generatePdf}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        Generate Worksheet PDF
      </button>
    </div>
  );
}

export default App3;