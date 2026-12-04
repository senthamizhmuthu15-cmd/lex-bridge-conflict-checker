# Lex Bridge Conflict Checker

# Project: LexForge – AI Legal Compliance Checker

Build a simple, functional and professional web application called **LexForge – AI Legal Compliance Checker**.

## Objective
Create a web application that helps businesses compare legal requirements between two countries and identify possible regulatory conflicts using uploaded legal PDF documents.

**IMPORTANT:** First build a working MVP within 4 hours. Focus on core functionality instead of implementing every advanced feature.

## 1. Core Features (Must Work)

### A. Dashboard
Create a dashboard displaying:
- Total documents uploaded
- Total regulations analyzed
- Potential conflicts detected
- Unverified legal claims
- Recent analysis history

### B. Document Upload
- Allow users to upload PDF legal documents.
- Support two documents for comparison.
- Display uploaded document names.
- Extract text from uploaded PDFs.
- Show an error message if the PDF contains no readable text.

### C. Country Selection
- Provide two dropdown menus to select countries.
- Allow users to enter a product description.
- Add a button called "Analyze Compliance".

### D. AI Legal Analysis
- Analyze the text extracted from both uploaded documents.
- Identify important legal requirements.
- Compare requirements from both countries.
- Identify possible conflicts.
- Display results in simple language.

### E. Conflict Detection
Display a comparison table with these columns:

| Country A Requirement | Country B Requirement | Conflict Status |
|---|---|---|
| Extracted clause | Extracted clause | Potential Conflict / No Conflict / Unverified |

Only use information from uploaded documents. Never invent legal clauses or citations.

### F. Solution Suggestions
Provide practical compliance-engineering suggestions, such as:
- Data encryption
- Regional data storage
- Access control
- Separate data processing systems

Clearly label suggestions as AI-generated recommendations requiring legal review.

## 2. User Interface

Create a modern LegalTech dashboard with:

- Professional blue, white and dark navy theme.
- Sidebar navigation.
- Dashboard overview.
- Document upload section.
- Compliance analysis page.
- Conflict comparison table.
- Results section.
- Responsive design.

## 3. Technology

Use:
- Frontend: React + Tailwind CSS
- Backend: Supabase or a simple backend if required.
- PDF processing: PDF.js or a suitable PDF extraction library.
- AI: LLM API through a secure backend function.
- Database: Supabase (optional for the initial MVP).

Do not expose API keys in frontend code.

## 4. Important Safety Rules

- Use uploaded PDF documents as the only legal evidence source.
- Never generate fake legal citations.
- Show exact quotations and page numbers only when available.
- Mark unsupported claims as "Unverified".
- Clearly distinguish potential conflicts from confirmed conflicts.
- Never suggest removing mandatory statutory rights.
- Include this disclaimer:

"LexForge provides compliance-engineering drafts and does not constitute formal legal advice."

## 5. Development Priority

Build the application in this order:

**Phase 1 – Working Prototype**
1. Create the dashboard.
2. Create the two-country selection form.
3. Implement PDF upload.
4. Extract PDF text.
5. Implement basic AI comparison.
6. Display conflicts in a table.
7. Display suggested solutions.

**Phase 2 – If Time Permits**
1. Downloadable PDF compliance report.
2. Recent analysis history.
3. Amendment simulation.
4. Citation verification improvements.
5. Advanced charts and analytics.

## 6. Expected Result

Deliver a working MVP where a user can:

1. Open the LexForge dashboard.
2. Select two countries.
3. Enter a product description.
4. Upload two legal PDF documents.
5. Click "Analyze Compliance".
6. View extracted legal requirements.
7. Identify potential conflicts.
8. View suggested technical solutions.

Make sure the complete basic workflow works before adding advanced features.

**Final instruction:** Prioritize functionality over appearance. Avoid unnecessary animations and complicated features. Build a clean, easy-to-use application that can be demonstrated successfully in a 4-hour hackathon.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://lex-bridge-conflict-checker.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/04f94308-b068-4f1d-84fb-5fdc241bf79a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
