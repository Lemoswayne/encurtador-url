const API_BASE_URL = "http://localhost:3000";

// DOM Elements
const form = document.getElementById("shorten-form");
const urlInput = document.getElementById("url-input");
const submitBtn = document.getElementById("submit-btn");
const errorMessage = document.getElementById("error-message");
const resultContainer = document.getElementById("result-container");
const shortUrlLink = document.getElementById("short-url");
const copyBtn = document.getElementById("copy-btn");
const copyFeedback = document.getElementById("copy-feedback");
const historyContainer = document.getElementById("history-container");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history");

// Load history on page load
document.addEventListener("DOMContentLoaded", loadHistory);

// Form submission
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const url = urlInput.value.trim();

  if (!isValidUrl(url)) {
    showError("Por favor, insira uma URL válida");
    return;
  }

  hideError();
  setLoading(true);

  try {
    const response = await fetch(`${API_BASE_URL}/api/shorten`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ orinalUrl: url }),
    });

    if (!response.ok) {
      throw new Error("Erro ao encurtar URL");
    }

    const data = await response.json();
    const shortUrl = `${API_BASE_URL}/${data.shortUrl}`;

    showResult(shortUrl);
    saveToHistory(url, shortUrl);
    urlInput.value = "";
  } catch (error) {
    showError(
      "Erro ao conectar com o servidor. Verifique se o backend está rodando.",
    );
    console.error(error);
  } finally {
    setLoading(false);
  }
});

// Copy button
copyBtn.addEventListener("click", async () => {
  const shortUrl = shortUrlLink.textContent;

  try {
    await navigator.clipboard.writeText(shortUrl);
    copyBtn.classList.add("copied");
    copyFeedback.textContent = "URL copiada!";
    copyFeedback.classList.add("show");

    setTimeout(() => {
      copyBtn.classList.remove("copied");
      copyFeedback.classList.remove("show");
    }, 2000);
  } catch (error) {
    showError("Erro ao copiar URL");
  }
});

// Clear history
clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem("urlHistory");
  historyContainer.classList.add("hidden");
  historyList.innerHTML = "";
});

// Helper functions
function isValidUrl(string) {
  try {
    const url = new URL(string);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (_) {
    return false;
  }
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.add("show");
}

function hideError() {
  errorMessage.classList.remove("show");
}

function setLoading(loading) {
  if (loading) {
    submitBtn.classList.add("loading");
    submitBtn.disabled = true;
  } else {
    submitBtn.classList.remove("loading");
    submitBtn.disabled = false;
  }
}

function showResult(shortUrl) {
  shortUrlLink.textContent = shortUrl;
  shortUrlLink.href = shortUrl;
  resultContainer.classList.remove("hidden");
}

function saveToHistory(originalUrl, shortUrl) {
  const history = getHistory();

  // Add new entry at the beginning
  history.unshift({
    original: originalUrl,
    short: shortUrl,
    timestamp: Date.now(),
  });

  // Keep only last 10 entries
  if (history.length > 10) {
    history.pop();
  }

  localStorage.setItem("urlHistory", JSON.stringify(history));
  loadHistory();
}

function getHistory() {
  const stored = localStorage.getItem("urlHistory");
  return stored ? JSON.parse(stored) : [];
}

function loadHistory() {
  const history = getHistory();

  if (history.length === 0) {
    historyContainer.classList.add("hidden");
    return;
  }

  historyContainer.classList.remove("hidden");
  historyList.innerHTML = "";

  history.forEach((item) => {
    const li = document.createElement("li");
    li.className = "history-item";
    li.innerHTML = `
      <span class="history-original" title="${item.original}">${item.original}</span>
      <a href="${item.short}" target="_blank" class="history-short">${item.short}</a>
    `;
    historyList.appendChild(li);
  });
}
