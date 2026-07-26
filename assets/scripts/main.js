 const API_URL = "https://motivational-spark-api.vercel.app/api/quotes";

    let ALL_QUOTES = []; // store full list once

    const categorySelect = document.getElementById("categorySelect");
    const countInput = document.getElementById("countInput");
    const generateBtn = document.getElementById("generateBtn");
    const downloadPdfBtn = document.getElementById("downloadPdfBtn");
    const quotesGrid = document.getElementById("quotesGrid");
    const categoryTitle = document.getElementById("categoryTitle");
    const loader = document.getElementById("loader");
    const dailyQuoteBanner = document.getElementById("dailyQuoteBanner");

    const showLoader = () => loader.classList.remove("hidden");
    const hideLoader = () => loader.classList.add("hidden");

    /* Fetch all quotes once */
    async function loadAllQuotes() {
      const res = await fetch(API_URL);
      ALL_QUOTES = await res.json();
    }

    /* Load categories */
    async function loadCategories() {
      const categories = [...new Set(ALL_QUOTES.map(q => q.category))];
      categorySelect.innerHTML = `<option value="all">Show All Categories</option>`;
      categories.forEach(cat => {
        const opt = document.createElement("option");
        opt.value = cat;
        opt.textContent = cat;
        categorySelect.appendChild(opt);
      });
    }

    /* Daily Quote - random every 20 seconds */
    function loadDailyQuote() {
      dailyQuoteBanner.classList.add("fade-out");

      const q = ALL_QUOTES[Math.floor(Math.random() * ALL_QUOTES.length)];

      setTimeout(() => {
        dailyQuoteBanner.innerHTML = `
          <span class="daily-label">Daily Quote</span>
          <p class="daily-text">"${q.quote}"</p>
          <p class="daily-author">— ${q.author}</p>
        `;
        dailyQuoteBanner.classList.remove("fade-out");
      }, 800);
    }

    /* Random selection from list */
    function pickRandomQuotes(list, count) {
      const copy = [...list];
      const selected = [];

      for (let i = 0; i < count && copy.length > 0; i++) {
        const idx = Math.floor(Math.random() * copy.length);
        selected.push(copy[idx]);
        copy.splice(idx, 1);
      }
      return selected;
    }

    /* Generate quotes */
    async function generateQuotes() {
      showLoader();
      quotesGrid.innerHTML = "";
      
      // Allow loader to render before heavy work
    await new Promise(resolve => setTimeout(resolve, 150));

      const category = categorySelect.value;
      const limit = parseInt(countInput.value) || 10;

      let filtered = ALL_QUOTES;
      if (category !== "all") {
        filtered = ALL_QUOTES.filter(q => q.category === category);
      }

      const selected = pickRandomQuotes(filtered, limit);

      categoryTitle.innerHTML = `Inspirational Quotes`;

      selected.forEach(q => {
        const card = document.createElement("article");
        card.className = "quote-card";

        const textEl = document.createElement("div");
        textEl.className = "quote-text";
        textEl.textContent = q.quote;

        const metaEl = document.createElement("div");
        metaEl.className = "quote-meta";

        const authorEl = document.createElement("span");
        authorEl.className = "quote-author";
        authorEl.textContent = q.author;

        const copyBtn = document.createElement("button");
        copyBtn.className = "copy-btn";
        copyBtn.textContent = "Copy";
        copyBtn.onclick = () => {
          navigator.clipboard.writeText(`"${q.quote}" — ${q.author}`);
          copyBtn.textContent = "Copied!";
          setTimeout(() => copyBtn.textContent = "Copy", 1200);
        };

        metaEl.appendChild(authorEl);
        metaEl.appendChild(copyBtn);

        card.appendChild(textEl);
        card.appendChild(metaEl);

        quotesGrid.appendChild(card);
      });

      hideLoader();
    }

    /* PDF Download */
    async function downloadQuotesPdf() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "pt", format: "a4" });

  // Centered heading
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Inspirational Quotes", doc.internal.pageSize.getWidth() / 2, 50, { align: "center" });

  // Table headers
  doc.setFontSize(13);
  doc.text("Quotes", 40, 90);
  doc.text("Authors", 350, 90);

  doc.setLineWidth(1);
  doc.line(40, 95, 550, 95);

  const cards = Array.from(document.querySelectorAll(".quote-card"));

  let y = 120;
  const lineHeight = 14;

  doc.setFont("Helvetica", "normal");
  doc.setFontSize(11);

  cards.forEach(card => {
    const quote = card.querySelector(".quote-text").innerText;
    const author = card.querySelector(".quote-author").innerText;

    const quoteLines = doc.splitTextToSize(quote, 280);

    // Page break
    if (y + quoteLines.length * lineHeight > doc.internal.pageSize.getHeight() - 60) {
      doc.addPage();

      // Reprint table headers on new page
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(13);
      doc.text("Quotes", 40, 50);
      doc.text("Authors", 350, 50);
      doc.line(40, 55, 550, 55);

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(11);

      y = 80;
    }

    doc.text(quoteLines, 40, y);
    doc.text(author, 350, y);

    y += quoteLines.length * lineHeight + 20;
  });

  // Footer text from site footer
  const footerText = document.getElementById("siteFooter").innerText;

  doc.setFont("Helvetica", "italic");
  doc.setFontSize(10);
  doc.text(
    footerText,
    doc.internal.pageSize.getWidth() / 2,
    doc.internal.pageSize.getHeight() - 30,
    { align: "center" }
  );

  doc.save("Inspirational_Quotes.pdf");
}

    /* Event Listeners */
    generateBtn.onclick = generateQuotes;
    downloadPdfBtn.onclick = downloadQuotesPdf;
    categorySelect.onchange = () => {
        categoryTitle.innerHTML = "Inspirational Quotes";
        generateQuotes();
    };


    /* INIT */
    (async () => {
      await loadAllQuotes();
      await loadCategories();

      categoryTitle.innerHTML = "Inspirational Quotes";

      loadDailyQuote();
      setInterval(loadDailyQuote, 20000);

      generateQuotes(); // EXACTLY 10 quotes on startup
    })();

    // Wait for the DOM to fully load before running the code to set year in the footer
document.addEventListener("DOMContentLoaded", () => {
  const yearElement = document.getElementById("copyright-year");
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
});