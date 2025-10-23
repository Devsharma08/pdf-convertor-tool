const generatePdfBlob = async () => {
  return new Promise((resolve, reject) => {
    const wrapper = document.createElement("div");
    wrapper.style.position = "relative";
    wrapper.style.fontFamily = "Arial, sans-serif";
    wrapper.style.whiteSpace = "pre-wrap";
    wrapper.style.padding = "40px 40px 40px 40px"; // top, right, bottom, left;
    wrapper.style.width = "90%";

    // Add image
    const placeholderImage = document.createElement("img");
    placeholderImage.src = logo; // <-- replace with actual URL or base64
    placeholderImage.style.display = "block";
    placeholderImage.style.margin = "0 auto"; // center
    placeholderImage.style.width = "150px"; // adjust size
    placeholderImage.style.height = "auto";
    wrapper.appendChild(placeholderImage);

    // Add placeholder (first half of first page)
    const placeholder = document.createElement("div");
    placeholder.innerText = "Eascode";
    placeholder.style.fontSize = "48px";
    placeholder.style.fontWeight = "bold";
    placeholder.style.textAlign = "center";
    placeholder.style.marginTop = "10px";
    placeholder.style.marginBottom = "10px";
    wrapper.appendChild(placeholder);

    const placeholder_value = document.createElement("div");
    placeholder_value.innerText = "For Parents by Parents";
    placeholder_value.style.fontSize = "24px";
    placeholder_value.style.fontWeight = "bold";
    placeholder_value.style.textAlign = "center";
    placeholder_value.style.marginTop = "10px";
    placeholder_value.style.marginBottom = "10px";
    wrapper.appendChild(placeholder_value);

    // Add label before URL
    const toolUrlLabel = document.createElement("div");
    toolUrlLabel.innerText =
      "For more worksheets based on your school syllabus and pattern visit : :";
    toolUrlLabel.style.fontSize = "16px";
    toolUrlLabel.style.fontWeight = "bold";
    toolUrlLabel.style.textAlign = "center";
    toolUrlLabel.style.marginBottom = "5px";
    wrapper.appendChild(toolUrlLabel);

    // Add tool URL (clickable)
    const toolUrl = document.createElement("a");
    toolUrl.href = "https://eascode.web.app/login"; // <-- replace with your tool URL
    toolUrl.innerText = "https://eascode.web.app/login";
    toolUrl.style.fontSize = "16px";
    toolUrl.style.color = "blue";
    toolUrl.style.textAlign = "center";
    toolUrl.style.display = "block";
    toolUrl.style.marginBottom = "50px";
    toolUrl.style.textDecoration = "underline";
    wrapper.appendChild(toolUrl);

    // Actual AI result after placeholder
    const content = document.createElement("div");
    content.innerText = aiResult;
    wrapper.appendChild(content);

    //wrapper.innerText = aiResult;

    const watermark = document.createElement("div");
    watermark.innerText = "Eascode";
    watermark.style.position = "fixed";
    watermark.style.top = "50%";
    watermark.style.left = "50%";
    watermark.style.transform = "translate(-50%, -50%) rotate(-30deg)";
    watermark.style.fontSize = "120px";
    watermark.style.color = "rgba(0, 0, 0, 0.05)";
    watermark.style.zIndex = "0";
    watermark.style.pointerEvents = "none";
    watermark.style.userSelect = "none";
    watermark.style.width = "100%";
    watermark.style.textAlign = "center";
    wrapper.appendChild(watermark);

    // Add legal terms (last page footer)
    const legalTerms = document.createElement("div");
    legalTerms.innerText =
      "Terms & Conditions:\n\n" +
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

    legalTerms.style.fontSize = "12px";
    legalTerms.style.color = "#444";
    legalTerms.style.textAlign = "justify";
    legalTerms.style.marginTop = "100px";
    legalTerms.style.padding = "20px 40px";
    wrapper.appendChild(legalTerms);

    document.body.appendChild(wrapper);

    const opt = {
      margin: [20, 20, 20, 20], // top, left, bottom, right in mm
      filename: "temp.pdf",
      pagebreak: { mode: ["legacy", "css"], before: ".page-break" }, // add this whole prop.
      image: { type: "png", quality: 1.0 }, // change jpeg and quality .98 to 1 - Use PNG for lossless quality
      html2canvas: { scale: 2, useCORS: true, letterRendering: true }, // add useCors and letterRendering
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }, // change unit from inch to mm
    };

    html2pdf()
      .set(opt)
      .from(wrapper)
      .outputPdf("blob")
      .then((blob) => {
        const totalPages = blob.internal.getNumberOfPages();
        const pageHeight = blob.internal.pageSize.height;
        const pageWidth = blob.internal.pageSize.width;

        // Loop through each page
        for (let i = 1; i <= totalPages; i++) {
          blob.setPage(i); // Set the current page


          // --- Add Footer ---
          blob.setFontSize(9);
          blob.setTextColor(100); // Darker gray for footer
          blob.text(
            `© Eascode Pvt. Ltd. ${new Date().getFullYear()} | Page ${i} of ${totalPages}`,
            pageWidth / 2,
            pageHeight - 15, // 15mm from the bottom
            { align: "center" }
          );
        }

        document.body.removeChild(wrapper);
        resolve(blob);
      })
      .catch((err) => {
        document.body.removeChild(wrapper);
        reject(err);
      });
  });
};
