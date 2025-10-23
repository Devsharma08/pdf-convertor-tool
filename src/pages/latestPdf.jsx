import React, { useMemo, useRef } from 'react';
import html2pdf from 'html2pdf.js';

// --- DATA ---
const worksheetText = `
**Standard 9 English Language Worksheet**

**Topic: Antonyms**

**Instructions:** Read each question carefully and answer to the best of your ability.

**I. Fill in the Blanks:**

1.  The defendant's attempt to ________ the evidence was unsuccessful; the truth, though initially hidden, was eventually revealed.
2.  While the city was known for its ________ nightlife, the surrounding countryside offered a peaceful retreat.
3.  Despite the overwhelming evidence presented against him, the suspect continued to ________ any involvement in the crime.
4.  The once ________ landscape, scarred by years of neglect, is now flourishing under the careful management of the conservationists.
5.  The general ordered his troops to ________ their advance, realizing that pushing forward would lead to unacceptable casualties.
6.  Her ________ demeanor was a stark contrast to the lively and outgoing personality she had displayed in her youth.
7.  Though he initially appeared ________ to the idea, further consideration led him to embrace the project wholeheartedly.
8.  The previously ________ river, once teeming with life, is now polluted due to industrial waste.
9.  The speaker's attempt to ________ the crowd with his inflammatory rhetoric failed; instead, the audience remained calm and rational.
10. Despite his initial reluctance, he began to ________ the opportunity to learn a new language.

**II. Paragraph to Fill:**

Read the following paragraph and fill in the blanks with the antonym of the word in parentheses:

The politician, known for his (transparency) ________ dealings, faced intense scrutiny after allegations of corruption surfaced. His attempts to appear (humble) ________ only fueled suspicion, as his actions contradicted his words. He tried to (simplify) ________ the complex financial transactions, but the evidence was too damning. He had always (supported) ________ the concerns of environmental activists, but now he seemed to ignore them completely. He had hoped the scandal would (strengthen) ________ his position, but it ultimately led to his downfall. He had previously (acknowledged) ________ the need for reform, but now he staunchly defended the status quo. The public, once (apathetic) ________ to his policies, now demanded accountability. His once (optimistic) ________ outlook had soured, replaced by a palpable sense of despair. He felt (secure) ________ in his position, and the fear of losing everything consumed him. His legacy, once (tarnished) ________, now seemed beyond repair.

**III. Rewrite the Sentence with Correct Usage:**

Rewrite the following sentences, replacing the underlined word with its antonym, ensuring the sentence maintains grammatical correctness and logical sense.

1.  The lawyer presented a *conclusive* argument, leaving no room for doubt in the jury's minds.
2.  The *rigid* regulations allowed for flexibility in the implementation of the new policy.
3.  Her *optimistic* outlook on life was refreshing, even in the face of adversity.
4.  The *concise* report provided a detailed and comprehensive analysis of the situation.
5.  The *artificial* decorations added a touch of authenticity to the otherwise bland room.
6.  The *harmonious* relationship between the two countries was disrupted by a series of diplomatic incidents.
7.  The *visible* traces of the struggle confirmed the victim's account of the events.
8.  The *significant* changes had a negligible impact on the overall outcome.
9.  The *permanent* solution provided only a temporary reprieve from the ongoing crisis.
10. The *compulsory* attendance at the workshop was entirely optional for senior staff.

**IV. Identify:**

For each of the following words, choose the word from the list provided that is its most appropriate antonym.

*List: exacerbate, lenient, brevity, condemn, discord, scarcity, amplify, conceal, retreat, amateur*

1.  Reveal
2.  Proficient
3.  Advance
4.  Praise
5.  Stringent
6.  Amplify
7.  Alleviate
8.  Abundance
9.  Unison
10. Lengthiness

**Answer Key:**

**I. Fill in the Blanks:**

1.  conceal
2.  turbulent
3.  concede
4.  barren
5.  continue
6.  vivacious
7.  amenable
8.  thriving
9.  appease
10. reject

**II. Paragraph to Fill:**

*   opaque
*   genuine
*   complicate
*   opposed
*   weaken
*   denied
*   attentive
*   pessimistic
*   insecure
*   pristine

**III. Rewrite the Sentence with Correct Usage:**

1.  The lawyer presented an *inconclusive* argument, leaving much room for doubt in the jury's minds.
2.  The *flexible* regulations allowed for flexibility in the implementation of the new policy. (Or The *inflexible* regulations allowed for little flexibility in the implementation of the new policy.)
3.  Her *pessimistic* outlook on life was unsettling, even in the face of adversity.
4.  The *lengthy* report provided a detailed and comprehensive analysis of the situation.
5.  The *authentic* decorations added a touch of authenticity to the otherwise bland room.
6.  The *discordant* relationship between the two countries was disrupted by a series of diplomatic incidents.
7.  The *invisible* traces of the struggle confirmed the victim's account of the events.
8.  The *insignificant* changes had a negligible impact on the overall outcome.
9.  The *temporary* solution provided only a temporary reprieve from the ongoing crisis.
10. The *optional* attendance at the workshop was entirely optional for senior staff. (Or The *compulsory* attendance at the workshop was entirely required for senior staff.)

**IV. Identify:**

1.  Conceal
2.  Amateur
3.  Retreat
4.  Condemn
5.  Lenient
6.  Brevity
7.  Exacerbate
8.  Scarcity
9.  Discord
10. Lengthiness
`;

const logoUrl = "https://imgs.search.brave.com/keoeAUxl8WZvx9Ag5ScYCDS8_a2rY1-G7vHmMWv00MA/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9pbWFn/ZXMuc2Vla2xvZ28u/Y29tL2xvZ28tcG5n/LzI3LzMvZWFzLWxv/Z28tcG5nX3NlZWts/b2dvLTI3MDk4NS5w/bmc";

// --- PARSER FUNCTION ---
const parseTextToHtml = (text) => {
    if (typeof text !== 'string') return '';
    const lines = text.trim().split('\n').filter(line => line.trim() !== '');
    let htmlOutput = [];
    let inOl = false;

    lines.forEach((line) => {
        const trimmedLine = line.trim();
        const isBoldTitle = /^\*\*(.*)\*\*$/.exec(trimmedLine);
        const isNumberedItem = /^(\d+\.|\d+\)|\(\d+\))\s+(.*)/.exec(trimmedLine);
        const isAnswersTitle = /^\*\*(Answer(s| Key| Section)?)\*\*$/i.exec(trimmedLine);
        const isRomanNumeralTitle = /^(X|IX|IV|V?I{0,3})\.\s+(.*)/i.exec(trimmedLine);

        if (!isNumberedItem && inOl) {
            htmlOutput.push('</ol>');
            inOl = false;
        }
        
        // ✨ FIX: Simplified and corrected the logic to prevent errors.
        if (isAnswersTitle) {
            htmlOutput.push(`<h2 class="answer-key-title page-break">${isAnswersTitle[1]}</h2>`);
        } else if (isRomanNumeralTitle) {
            htmlOutput.push(`<h3>${trimmedLine}</h3>`);
        } else if (isBoldTitle) {
            htmlOutput.push(htmlOutput.length === 0 ? `<h1>${isBoldTitle[1]}</h1>` : `<h2>${isBoldTitle[1]}</h2>`);
        } else if (isNumberedItem) {
            if (!inOl) {
                htmlOutput.push('<ol>');
                inOl = true;
            }
            htmlOutput.push(`<li>${isNumberedItem[2]}</li>`);
        } else {
            htmlOutput.push(`<p>${trimmedLine}</p>`);
        }
    });

    if (inOl) htmlOutput.push('</ol>');
    return htmlOutput.join('');
};

// --- MAIN APP COMPONENT ---
function App() {
    // ✨ FIX: Use useRef to get a stable reference to the content DOM node.
    const contentRef = useRef(null);

    // ✨ FIX: Use useMemo to parse the text only once, improving performance.
    const { contentHtml, legalTerms } = useMemo(() => {
        const parsedHtml = parseTextToHtml(worksheetText);
        const terms = "Terms & Conditions:\n\n" +
      "This document is provided for personal use only. Unauthorized copying, " +
      "reproduction, distribution, or modification of any part of this content is strictly prohibited. " +
      "No portion of this material may be stored in a retrieval system, transmitted, or otherwise " +
      "used in any form or by any means—electronic, mechanical, photocopying, recording, or otherwise— " +
      "without the prior written permission of Eascode. All intellectual property rights, including " +
      "but not limited to copyrights, trademarks, and design rights, are fully reserved.\n\n" +
      "© Eascode Pvt. Ltd." +
      new Date().getFullYear() +
      ". \n All rights reserved. Unauthorized use of this document or its contents may result in " +
      "civil and/or criminal liability under applicable laws.\n\n" +
      "By using, viewing, or distributing this document, you expressly agree to comply with these terms.";
        return { contentHtml: parsedHtml, legalTerms: terms };
    }, []);

    const generatePdf = async () => {
        const elementToCapture = contentRef.current;
        if (!elementToCapture) {
            console.error("PDF content element not found.");
            return;
        }

        const opt = {
            margin: [25, 20, 25, 20],
            filename: 'Eascode_Worksheet.pdf',
            pagebreak: { mode: ['legacy', 'css'], before: '.page-break' },
            image: { type: 'png', quality: 1.0 },
            html2canvas: { scale: 2, useCORS: true, letterRendering: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        };

        try {
            const pdf = await html2pdf().from(elementToCapture).set(opt).toPdf().get("pdf");
            const totalPages = pdf.internal.getNumberOfPages();

            for (let i = 1; i <= totalPages; i++) {
                pdf.setPage(i);
                const { width, height } = pdf.internal.pageSize;

                // Add Watermark
                pdf.setFontSize(100);
                pdf.setTextColor(139, 139, 139);
                pdf.setGState(new pdf.GState({ opacity: 0.33 }));
                pdf.text('Eascode', width / 2, height / 2, { angle: 45, align: 'center', baseline: 'middle' });
                pdf.setGState(new pdf.GState({ opacity: 1 }));

                // Add Footer
                pdf.setFontSize(9);
                pdf.setTextColor(100);
                pdf.text(`© Eascode Pvt. Ltd. ${new Date().getFullYear()} | Page ${i} of ${totalPages}`, width / 2, height - 15, { align: "center" });
            }
            
            pdf.save();

        } catch (err) {
            console.error("PDF generation failed:", err);
        }
    };

    return (
        <>
            <style>{`
                /* ✨ FIX: Target the ref'd element for preview, not a temporary one */
                #pdf-preview-content {
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    max-width: 800px;
                    margin: 20px auto;
                    box-shadow: 0 0 10px rgba(0,0,0,0.1);
                    padding: 20px;
                }
                .app-container { padding: 30px; text-align: center; }
                .pdf-header { text-align: center; margin-bottom: 20mm; }
                .pdf-logo { display: block; margin: 0 auto 10mm; width: 150px; height: auto; }
                .title { font-size: 48px; font-weight: bold; margin: 10px 0; }
                .subtitle { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
                .url-label { font-size: 16px; font-weight: bold; margin-bottom: 5px; }
                .url-link { font-size: 16px; color: blue; text-decoration: underline; }
                .main-content { text-align: justify; white-space: pre-wrap; overflow-wrap: break-word; }
                .main-content h2, .main-content h3, .main-content p, .main-content li { page-break-inside: avoid; margin: 0; }
                .main-content h2, .main-content h3 { padding-top: 8mm; padding-bottom: 4mm; font-weight: bold; }
                .main-content h1 { font-size: 24px; text-align: center; font-weight: bold; }
                .main-content p, .main-content li { padding-bottom: 5mm; }
                .main-content ol { padding-left: 20px; }
                .page-break { page-break-before: always; }
                .answer-key-title { text-align: left !important; border-top: 2px solid #ccc; padding-top: 15mm; }
                .legal-terms { font-size: 10px; color: #444; text-align: justify; white-space: pre-wrap; padding-top: 15mm; }
            `}</style>

            <div className="app-container">
                <h1>PDF Generation Demo</h1>
                <button onClick={generatePdf}>Generate and Download PDF</button>
            </div>

            {/* Hidden div that will be used for PDF generation */}
            <div style={{ position: 'absolute', left: '-9999px', top: 0, width: '210mm' }}>
                <div ref={contentRef} className="pdf-wrapper">
                    <header className="pdf-header">
                        <img src={logoUrl} alt="Eascode Logo" className="pdf-logo" />
                        <h1 className="title">Eascode</h1>
                        <h2 className="subtitle">For Parents by Parents</h2>
                        <p className="url-label">For more worksheets based on your school syllabus and pattern visit:</p>
                        <a href="https://eascode.web.app/login" className="url-link">https://eascode.web.app/login</a>
                    </header>
                    <main className="main-content" dangerouslySetInnerHTML={{ __html: contentHtml }} />
                    <footer className="legal-terms page-break">{legalTerms}</footer>
                </div>
            </div>
        </>
    );
}

export default App;