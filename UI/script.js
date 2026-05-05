const textInput = document.querySelector("#textInput");
const fileInput = document.querySelector("#fileInput");
const wordCount = document.querySelector("#wordCount");
const charCount = document.querySelector("#charCount");
const summaryLength = document.querySelector("#summaryLength");
const summarizeBtn = document.querySelector("#summarizeBtn");
const summaryOutput = document.querySelector("#summaryOutput");
const copyBtn = document.querySelector("#copyBtn");
const uploadButton = document.querySelector(".upload-button");
const defaultOutputText = "Your summarized text will appear here.";

function updateStats() {
  const text = textInput.value.trim();
  const words = text ? text.split(/\s+/).length : 0;

  wordCount.textContent = `${words} ${words === 1 ? "word" : "words"}`;
  charCount.textContent = `${textInput.value.length} characters`;
}

function showMessage(message, className = "") {
  summaryOutput.replaceChildren();

  const paragraph = document.createElement("p");
  paragraph.textContent = message;

  if (className) {
    paragraph.className = className;
  }

  summaryOutput.appendChild(paragraph);
}

async function renderSummary() {
  const text = textInput.value.trim();

  if (!text) {
    showMessage("Please paste or upload text before summarizing.", "error");
    return;
  }

  if (!summaryLength.value) {
    showMessage("Please choose Short, Medium, or Detailed before summarizing.", "error");
    return;
  }

  summarizeBtn.disabled = true;
  summarizeBtn.textContent = "Summarizing...";
  showMessage("Generating summary, please wait...");

  try {
    const response = await fetch("/summarize/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        dialogue: text,
        length: summaryLength.value
      })
    });

    if (!response.ok) {
      throw new Error("API request failed.");
    }

    const data = await response.json();
    showMessage(data.summary || "No summary returned.");
  } catch (error) {
    showMessage("Unable to summarize. Make sure FastAPI is running at http://127.0.0.1:8000.", "error");
  } finally {
    summarizeBtn.disabled = false;
    summarizeBtn.textContent = "Summarize Text";
  }
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];

  if (!file) {
    uploadButton.textContent = "Upload .txt";
    return;
  }

  uploadButton.textContent = file.name;

  const reader = new FileReader();

  reader.onload = () => {
    textInput.value = typeof reader.result === "string" ? reader.result : "";
    updateStats();
    showMessage(defaultOutputText);
  };

  reader.onerror = () => {
    textInput.value = "";
    uploadButton.textContent = "Upload .txt";
    updateStats();
    showMessage("Unable to read this file. Please choose a valid .txt file.", "error");
  };

  reader.readAsText(file);
});

textInput.addEventListener("input", updateStats);

textInput.addEventListener("paste", (event) => {
  event.preventDefault();

  const pastedText = event.clipboardData.getData("text/plain");
  const start = textInput.selectionStart;
  const end = textInput.selectionEnd;

  textInput.setRangeText(pastedText, start, end, "end");
  updateStats();
});

summarizeBtn.addEventListener("click", renderSummary);

copyBtn.addEventListener("click", async () => {
  const text = summaryOutput.innerText.trim();

  if (!text || text === defaultOutputText) {
    return;
  }

  await navigator.clipboard.writeText(text);

  copyBtn.textContent = "Copied";

  setTimeout(() => {
    copyBtn.textContent = "Copy";
  }, 1200);
});

summaryLength.selectedIndex = 0;
showMessage(defaultOutputText);
updateStats();
