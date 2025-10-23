// src/utils/parseWorksheet.js

const parseWorksheetTextToHtml = (text) => {
  const lines = text.trim().split('\n').filter(line => line.trim() !== '');
  let htmlOutput = [];
  let inOl = false; // Flag to track if we're inside an ordered list

  lines.forEach((line) => {
    const trimmedLine = line.trim();

    // --- More Flexible Regular Expressions ---

    // Recognizes "**Answers**", "**Answer Key**", or "**Answer Section**" (case-insensitive)
    const isAnswersTitle = /^\*\*(Answer(s| Key| Section)?)\*\*$/i.exec(trimmedLine);

    // Recognizes "**Bold Title**" or "SECTION TITLE (with optional instructions)"
    const isSectionTitle = /^\*\*(.*)\*\*$/.exec(trimmedLine) || /^([A-Z\s]+(\s\(.*\))?)$/.exec(trimmedLine);

    // Recognizes "I. Section Title" or "IV. Another Section"
    const isRomanNumeralTitle = /^(X|IX|IV|V?I{0,3})\.\s+(.*)/i.exec(trimmedLine);

    // Recognizes "1. ..." or "1) ..." or "(1) ..."
    const isListItem = /^(\d+\.|\d+\)|\(\d+\))\s+(.*)/.exec(trimmedLine);

    // If the current line isn't a list item but we were in a list, close it.
    if (!isListItem && inOl) {
      htmlOutput.push('</ol>');
      inOl = false;
    }

    // --- Logic with Precedence ---

    if (isAnswersTitle) {
      // The "Answers" section gets a special class to force a page break.
      htmlOutput.push(`<h2 class="answer-key-title page-break">${isAnswersTitle[1]}</h2>`);
    } else if (isRomanNumeralTitle) {
      // Roman numeral sections become <h3>.
      htmlOutput.push(`<h3>${trimmedLine}</h3>`);
    } else if (isSectionTitle) {
      // Other bold or all-caps titles also become <h3>.
      htmlOutput.push(`<h3>${isSectionTitle[1]}</h3>`);
    } else if (isListItem) {
      // If we're not in a list yet, start one.
      if (!inOl) {
        htmlOutput.push('<ol>');
        inOl = true;
      }
      // Add the list item's content. The CSS will handle the numbering.
      htmlOutput.push(`<li>${isListItem[2]}</li>`);
    } else {
      // If it matches no other pattern, treat it as a title or paragraph.
      // This logic can be adjusted, here we assume first lines are titles.
      if (htmlOutput.length === 0) {
        htmlOutput.push(`<h1>${trimmedLine}</h1>`);
      } else if (htmlOutput.length === 1 && htmlOutput[0].startsWith('<h1>')) {
        htmlOutput.push(`<h2>${trimmedLine}</h2>`);
      } else {
        htmlOutput.push(`<p>${trimmedLine}</p>`);
      }
    }
  });

  // If the text ends while inside a list, close the final </ol> tag.
  if (inOl) {
    htmlOutput.push('</ol>');
  }

  return htmlOutput.join('');
};

export default parseWorksheetTextToHtml;