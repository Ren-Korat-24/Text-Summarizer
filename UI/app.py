from pathlib import Path

from fastapi import FastAPI, Request
import torch
import re
from pydantic import BaseModel
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR.parent / "saved_summary_model"

# initialize our fastapi app
app = FastAPI(
    title="Text Summarization API",
    description="Text Summarization using T5",
    version="1.0",
)

# model & Tokenizer
model = AutoModelForSeq2SeqLM.from_pretrained(str(MODEL_DIR))
tokenizer = AutoTokenizer.from_pretrained(str(MODEL_DIR))

# device
if torch.backends.mps.is_available():
    device = torch.device("mps")
elif torch.cuda.is_available():
    device = torch.device("cuda")
else:
    device = torch.device("cpu")

model.to(device)
model.eval()

# templating
template = Jinja2Templates(directory=str(BASE_DIR))
app.mount("/static", StaticFiles(directory=str(BASE_DIR)), name="static")


# Inout schema for dialogue => string
class DialogueInput(BaseModel):
    dialogue: str
    length: str = "medium"


def clean_data(text):
    text = re.sub(r"\r\n", " ", text)  # lines
    text = re.sub(r"\s+", " ", text)  # spaces
    text = re.sub(r"<.*?>", " ", text)  # html tags <p> <h1>
    text = text.strip().lower()
    return text


def get_generation_settings(length: str) -> dict:
    if length == "short":
        return {
            "min_length": 5,
            "max_length": 25,
            "length_penalty": 0.8,
        }

    if length == "detailed":
        return {
            "min_length": 80,
            "max_length": 180,
            "length_penalty": 1.8,
        }

    return {
        "min_length": 35,
        "max_length": 100,
        "length_penalty": 1.2,
    }


def generate_summary(dialogue: str, length: str) -> str:
    dialogue = clean_data(dialogue)  # clean
    generation_settings = get_generation_settings(length)

    # tokenize
    inputs = tokenizer(
        "summarize: " + dialogue,
        padding="max_length",
        max_length=512,
        truncation=True,
        return_tensors="pt",
    ).to(device)

    # generate the summary => token ids
    with torch.no_grad():
        targets = model.generate(
            input_ids=inputs["input_ids"],
            attention_mask=inputs["attention_mask"],
            min_length=generation_settings["min_length"],
            max_length=generation_settings["max_length"],
            num_beams=4,
            length_penalty=generation_settings["length_penalty"],
            no_repeat_ngram_size=3,
            early_stopping=True,
        )

    # decoded our output
    summary = tokenizer.decode(targets[0], skip_special_tokens=True)  # EOS, SEP
    return summary

#API Endpoints
@app.post("/summarize/")
async def summarize(dialogue_input: DialogueInput):
    return {"summary": generate_summary(dialogue_input.dialogue, dialogue_input.length)}

@app.get("/", response_class=HTMLResponse)
async def create_item(request: Request):
    return template.TemplateResponse(request, "index.html")
