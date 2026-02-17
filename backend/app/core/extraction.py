import pdfplumber
import pytesseract
from PIL import Image
import docx
import io
import os
from typing import Optional, Dict, List
import spacy
from spacy.matcher import Matcher

# Load spaCy model (ensure it's installed in the environment)
try:
    nlp = spacy.load("en_core_web_sm")
except:
    # Fallback if model not found
    nlp = None

class JDExtractor:
    def __init__(self):
        self.matcher = Matcher(nlp.vocab) if nlp else None
        if self.matcher:
            # Basic patterns for extraction
            self.matcher.add("ROLE", [[{"LOWER": "role"}, {"IS_PUNCT": True, "OP": "?"}, {"POS": "NOUN", "OP": "+"}]])
            self.matcher.add("CTC", [[{"LOWER": "ctc"}, {"IS_PUNCT": True, "OP": "?"}, {"POS": "NOUN", "OP": "+"}]])

    def extract_text_from_pdf(self, file_content: bytes) -> str:
        text = ""
        with pdfplumber.open(io.BytesIO(file_content)) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        
        # Fallback to OCR if text is empty (scanned PDF)
        if not text.strip():
            # In a real environment, we'd convert PDF pages to images for OCR
            # For simplicity, we'll mark it as needing OCR
            pass
        return text

    def extract_text_from_image(self, file_content: bytes) -> str:
        image = Image.open(io.BytesIO(file_content))
        text = pytesseract.image_to_string(image)
        return text

    def extract_text_from_docx(self, file_content: bytes) -> str:
        doc = docx.Document(io.BytesIO(file_content))
        text = "\n".join([para.text for para in doc.paragraphs])
        return text

    def extract_roll_numbers(self, text: str) -> List[str]:
        # Simple regex for roll numbers (can be customized based on college format)
        # Assuming format like 20CS001 or similar, or just digits
        import re
        # This regex looks for common alphanumeric student roll number patterns
        pattern = r'\b[0-9]{2}[A-Z]{2,3}[0-9]{3}\b|\b[0-9]{10}\b' 
        matches = re.findall(pattern, text)
        return list(set(matches))

    def parse_jd_metadata(self, text: str) -> Dict:
        if not nlp:
            return {"raw_text": text}
        
        doc = nlp(text)
        metadata = {
            "role": None,
            "company": None,
            "ctc": None,
            "eligibility": None,
            "skills": []
        }
        
        # Very basic extraction logic - can be improved with complex regex/NLP
        lines = text.split('\n')
        for line in lines:
            lower_line = line.lower()
            if "role" in lower_line:
                metadata["role"] = line.split(":")[-1].strip() if ":" in line else line
            if "ctc" in lower_line or "package" in lower_line:
                metadata["ctc"] = line.split(":")[-1].strip() if ":" in line else line
            if "eligibility" in lower_line or "criteria" in lower_line:
                metadata["eligibility"] = line.split(":")[-1].strip() if ":" in line else line
                
        return metadata

jd_extractor = JDExtractor()
