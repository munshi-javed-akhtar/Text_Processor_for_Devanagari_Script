![alt text](<Screenshot from 2025-11-01 20-48-56.png>)

🕉️ Devanagari Text Processor (Vedic Doubling Rules)
📖 Overview

This project is a web-based Devanagari text processor designed to preserve the oral accuracy of Vedic chanting by applying linguistic rules described in ancient phonetic texts such as the Taittirīya Prātiśākhya and Vyāsa Śikṣā.

The tool processes Sanskrit text in Devanagari script, splits it into individual letters and sounds, and applies automated consonant doubling and insertion rules according to Vedic phonetic principles. It helps represent oral pronunciation patterns more accurately in written form.

⚙️ Features

Devanagari Unicode Support — Handles all Indic characters, vowels, matras, virama, anusvāra, visarga, and pitch markers (udātta, anudātta, svarita).

Letter-by-Letter Segmentation — Splits text into constituent vowels and consonants following Unicode logic.

Doubling Rules Engine — Implements core Vedic rules from:

Taittirīya Prātiśākhya (14.1–14.24)

Vyāsa Śikṣā (341–342)

Abhinidhāna (spirant-stop insertion)

Exceptions & Conditions — Handles all exceptions where doubling is prevented (e.g., र् followed by spirant + vowel).

Browser-Based Interface — No installation required. Works fully offline in any modern browser.

Explanatory Output — Displays split letters, processed (doubled) text, and human-readable explanations like:

“Doubling of स् as per T.P.14.1”
“Doubling prevented by T.P.14.16”

🧩 Technology Stack
Layer	Technology
Frontend	HTML5, CSS3, JavaScript (Vanilla)
Encoding	Unicode (UTF-8, Devanagari block U+0900–U+097F)
Optional Backend	Python (Flask/FastAPI) for large-scale batch processing
Version Control	Git + GitHub
🚀 How It Works

Input: Sanskrit text in Devanagari (e.g., सह शीषा पु षः)

Segmentation: Text is tokenized into individual vowels, consonants, and diacritics.

Rule Evaluation: Each letter’s predecessor and successor are analyzed according to the doubling rules.

Transformation: The program inserts doubled or substituted consonants when conditions are met.

Output: Displays both split and transformed lines with commentary.

🧠 Core Linguistic Rules Implemented

TP 14.1: If a consonant is preceded by a vowel and followed by a consonant → double it.

TP 14.2–3: If the first of two consonants is ल् or व् → double the following stop instead.

TP 14.4: If a consonant follows र् (and र् follows a vowel) → double the following consonant.

Vyāsa Śikṣā 341–342: If anusvāra follows a short vowel before a cluster → replace with ग् and double the next consonant.

Special Substitutions: 2nd/4th varga consonants double as 1st/3rd equivalents (e.g., ख् → क्ख्).

Abhinidhāna Rule: Insert first stop of the varga between a spirant and following stop.

Exceptions (TP 14.16, 14.22, 14.24): Suppress doubling in specified phonetic environments.

🧪 Example

Input:

सह शीषा पु षः


Output:

स ्अ  अ स ्स ्र ्अ श ्ई र ्ष ्आ प ्उ र ्उ ष ्अः  
→ Doubling of स् as per T.P.14.1  
→ Doubling of ष् prevented by T.P.14.16

📁 Project Structure
📦 devanagari-text-processor
 ┣ 📜 index.html         → UI for input/output
 ┣ 📜 main.js            → Tokenizer + rule engine
 ┣ 📜 styles.css         → Minimal responsive design
 ┣ 📜 tests.md           → Sample input/output test cases
 ┗ 📜 README.md          → Project overview & documentation

🧰 Development Steps

Step 1: Implement tokenizer (tokenizeToAksharas)

Step 2: Classify letters (vowels, consonants, matras, etc.)

Step 3: Define linguistic sets (stops, varga groups, spirants, semivowels)

Step 4: Implement doubling rules sequentially

Step 5: Render UI results and explanations