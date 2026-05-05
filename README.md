# One Text Summarizer

A simple and clean text summarization project built with a trained Transformer model, FastAPI, and a responsive HTML/CSS/JavaScript interface.

The app lets users paste text or upload a `.txt` file, choose a summary length, and generate a concise summary through a FastAPI backend.

## Features

- Paste long text directly into the input box
- Upload `.txt` files and show the selected file name
- Choose summary length: Short, Medium, or Detailed
- Generate summaries using a saved Transformer model
- Copy generated summary with one click
- Clean responsive UI
- FastAPI backend with `/summarize/` API endpoint

## Tech Stack

- Python
- FastAPI
- PyTorch
- Hugging Face Transformers
- HTML
- CSS
- JavaScript
- Jupyter Notebook

## Project Structure

```txt
Text_Summarizer/
├── UI/
│   ├── app.py
│   ├── index.html
│   ├── script.js
│   └── styles.css
├── saved_summary_model/
│   ├── config.json
│   ├── generation_config.json
│   ├── model.safetensors
│   ├── tokenizer.json
│   └── tokenizer_config.json
├── results/
├── text-summarizer.ipynb
├── samsum-train.csv
├── samsum-test.csv
├── samsum-validation.csv
└── README.md
```

## How It Works

1. The model is trained or prepared inside `text-summarizer.ipynb`.
2. The trained model is saved inside `saved_summary_model/`.
3. `app.py` loads the saved model and starts a FastAPI server.
4. The UI sends text to the backend using JavaScript `fetch()`.
5. FastAPI returns the generated summary and displays it on the page.

## Installation

Clone the repository:

```bash
git clone https://github.com/your-username/text-summarizer.git
cd text-summarizer
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

For Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install fastapi uvicorn torch transformers sentencepiece jinja2 python-multipart
```

## Run The Project

Go to the `UI` folder:

```bash
cd UI
```

Start FastAPI:

```bash


uvicorn app:app --reload
```

Open this URL in your browser:

```txt
http://127.0.0.1:8000/
```

## API Endpoint

### Summarize Text

```http
POST /summarize/
```

Request body:

```json
{
  "dialogue": "Your long text here...",
  "length": "medium"
}
```

Allowed `length` values:

```txt
short
medium
detailed
```

Response:

```json
{
  "summary": "Generated summary text..."
}
```

## UI Preview

The interface includes:

- Text input area
- `.txt` upload button
- Word and character counter
- Summary length dropdown
- Summary output panel
- Copy button

## Important GitHub Note

The `saved_summary_model/model.safetensors` file can be large. If GitHub rejects the upload because of file size, use Git LFS:


Also avoid pushing your virtual environment:

```txt
venv/
__pycache__/
.ipynb_checkpoints/
```

## Future Improvements

- Add loading animation while summary is generating
- Add PDF or DOCX upload support
- Add user authentication
- Deploy backend on Render or Railway
- Deploy frontend on Vercel or Netlify
- Add model evaluation metrics to the UI
