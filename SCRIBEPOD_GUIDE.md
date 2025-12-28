# 🎙️ Scribepod - Paper & Website to Podcast Generator

> Transform academic papers and websites into engaging podcast-style dialogues using AI

## What is Scribepod?

Scribepod is a **focused, simple tool** that does ONE thing really well:

**Papers/Websites → Facts → Engaging Dialogue → Podcast Scripts**

Unlike other overly-complex systems, Scribepod keeps it simple:
- ✅ No database required
- ✅ No multiple servers
- ✅ Just point it at papers/websites and get podcasts
- ✅ Progressive saving (won't lose work if it crashes)
- ✅ Skips already-processed content

---

## Quick Start

### 1. Setup

```bash
# Install dependencies
npm install

# Set up your OpenAI API key
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
```

### 2. Add Content

```bash
# Add PDFs or LaTeX papers to the papers folder
./papers/
  └── attention-is-all-you-need/
      └── paper.tex

# Add HTML files to the websites folder
./websites/
  └── introduction-to-transformers.html
```

### 3. Generate Podcasts

```bash
# Process everything with defaults
npm run generate

# Or customize the generation
npm run generate -- --style interview --speakers "Dr. Smith,Jane"
```

### 4. Get Your Output

```bash
./scribepod/output/
  ├── summaries.json    # Extracted facts from papers/websites
  └── discussions.json  # Generated podcast dialogues
```

---

## Usage Examples

### Basic Usage

```bash
# Generate podcasts from all papers and websites
npm run generate
```

### Custom Speakers

```bash
# Use different persona names
npm run generate -- --speakers "Professor Martinez,Sam Chen"
```

### Different Dialogue Styles

```bash
# Conversational style (default - friendly discussion)
npm run generate -- --style conversational

# Interview style (Q&A format)
npm run generate -- --style interview

# Debate style (contrasting viewpoints)
npm run generate -- --style debate
```

### Process Only Papers or Websites

```bash
# Skip websites, only process papers
npm run generate -- --skip-websites

# Skip papers, only process websites
npm run generate -- --skip-papers
```

### Custom Output Location

```bash
# Save to a different directory
npm run generate -- --output ./my-podcasts
```

### Advanced Tuning

```bash
# Adjust chunking and segmentation
npm run generate -- \
  --words-per-chunk 3000 \
  --facts-per-segment 10 \
  --style interview \
  --speakers "Dr. Lee,Alex"
```

---

## CLI Options Reference

| Option | Description | Default |
|--------|-------------|---------|
| `-i, --input <path>` | Process specific paper/website | All content |
| `-o, --output <path>` | Output directory | `./scribepod/output` |
| `-s, --style <style>` | `conversational`, `interview`, or `debate` | `conversational` |
| `--speakers <name1,name2>` | Custom speaker names (comma-separated) | `Dr. Sarah Chen,Alex Rivera` |
| `--words-per-chunk <n>` | Words per processing chunk | `2000` |
| `--facts-per-segment <n>` | Facts per dialogue segment | `7` |
| `--skip-papers` | Skip processing papers | `false` |
| `--skip-websites` | Skip processing websites | `false` |
| `-q, --quiet` | Less verbose output | `false` |
| `-h, --help` | Show help message | - |

---

## How It Works

### The Pipeline

```
┌─────────────────┐
│ Papers/Websites │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Parse Content  │ ← Extract text from LaTeX/HTML
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Chunk Text     │ ← Split into ~2000 word chunks
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Extract Facts  │ ← GPT-4 identifies key facts
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Generate        │ ← GPT-4 creates dialogue
│ Dialogue        │   between two speakers
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Save to JSON    │ ← Progressive saving
└─────────────────┘
```

### What Gets Generated

**summaries.json** - Extracted facts:
```json
{
  "Attention Is All You Need": [
    "The Transformer model relies entirely on self-attention mechanisms",
    "It eliminates recurrent and convolutional layers completely",
    "Achieves state-of-the-art results on machine translation tasks",
    ...
  ]
}
```

**discussions.json** - Podcast dialogue:
```json
{
  "Attention Is All You Need": [
    "Dr. Sarah Chen: Welcome to today's discussion on the groundbreaking Transformer architecture!",
    "Alex Rivera: Thanks for having me! I'm really excited to dive into this paper.",
    "Dr. Sarah Chen: So let's start with the big idea - what makes Transformers different?",
    "Alex Rivera: Well, the key innovation is that it relies entirely on self-attention...",
    ...
  ]
}
```

---

## Dialogue Styles Explained

### Conversational (Default)
- **Best for:** General audience, accessible content
- **Tone:** Friendly, balanced discussion
- **Format:** Both speakers contribute equally
- **Example:**
  ```
  Dr. Chen: That's a fascinating point about attention mechanisms.
  Alex: Absolutely! And what really surprised me was...
  ```

### Interview
- **Best for:** Educational content, deep dives
- **Tone:** Q&A format, expert explaining to curious listener
- **Format:** One speaker asks, other answers in detail
- **Example:**
  ```
  Alex: So how does self-attention actually work?
  Dr. Chen: Great question! The mechanism computes...
  ```

### Debate
- **Best for:** Controversial topics, multiple viewpoints
- **Tone:** Respectful disagreement, contrasting perspectives
- **Format:** Speakers may disagree and challenge each other
- **Example:**
  ```
  Dr. Chen: I think the transformer approach is revolutionary.
  Alex: I see your point, but I'm not sure it's always the best choice...
  ```

---

## Tips for Best Results

### 1. Paper Quality Matters
- ✅ Well-formatted LaTeX papers work best
- ✅ Papers with clear sections (Abstract, Methods, Results, etc.)
- ⚠️ Poorly formatted papers may produce incomplete facts

### 2. Website Content
- ✅ Clean, text-heavy articles work great
- ✅ Blog posts, documentation, Wikipedia articles
- ⚠️ JavaScript-heavy sites may not render well

### 3. Choose the Right Style
- **Academic papers** → `interview` or `conversational`
- **News articles** → `conversational` or `debate`
- **Technical docs** → `interview`
- **Opinion pieces** → `debate`

### 4. Customize Speakers for Topic
- **Science papers** → "Dr. Martinez,Sam" (expert + curious student)
- **Tech articles** → "Alice,Bob" (keep it simple)
- **History topics** → "Professor Wilson,Jamie" (academic + journalist)

### 5. Adjust Chunking for Length
- **Short articles (< 2000 words)** → `--words-per-chunk 1000`
- **Long papers (> 10000 words)** → `--words-per-chunk 3000`
- **More detailed dialogue** → `--facts-per-segment 5`
- **Faster overview** → `--facts-per-segment 10`

---

## Progressive Processing

Scribepod is designed to be **interruptible and resumable**:

### How It Works
1. After processing each paper/website, results are saved immediately
2. On restart, already-processed content is automatically skipped
3. You can stop (Ctrl+C) and resume anytime without losing work

### Example
```bash
# Start processing 10 papers
npm run generate

# After 3 papers complete, you Ctrl+C

# Later, run again - it will skip the 3 completed papers
npm run generate  # Resumes from paper #4
```

### Manual Control
If you want to **reprocess** a paper:
1. Delete its entry from `summaries.json` or `discussions.json`
2. Run `npm run generate` again

---

## Troubleshooting

### "OpenAI API key not configured"
```bash
# Make sure you've set OPENAI_API_KEY in .env
echo "OPENAI_API_KEY=sk-your-key-here" >> .env
```

### "Rate limit exceeded"
- Scribepod includes automatic delays (1s between requests)
- If you hit limits, wait a few minutes and restart
- Already-processed content will be skipped

### "No papers found"
```bash
# Check the papers folder structure
ls ./papers/

# Each paper should be in its own subfolder
./papers/
  ├── paper1/
  │   └── main.tex
  └── paper2/
      └── paper.tex
```

### "Empty or poor quality dialogue"
- Check that the source content has actual text
- Try adjusting `--words-per-chunk` (lower = more context per chunk)
- Try different dialogue styles

### "Dialogue doesn't sound natural"
- Use `--style conversational` for more natural flow
- Try different speaker names (sometimes helps!)
- Check that facts in `summaries.json` are meaningful

---

## Output Format

### summaries.json Structure
```json
{
  "Paper Title or Website Name": [
    "Fact 1 extracted from the content",
    "Fact 2 extracted from the content",
    "Fact 3 extracted from the content"
  ]
}
```

### discussions.json Structure
```json
{
  "Paper Title or Website Name": [
    "Speaker 1: Opening statement or question",
    "Speaker 2: Response or counterpoint",
    "Speaker 1: Follow-up comment",
    "Speaker 2: Additional insight"
  ]
}
```

---

## What's Different from the "New System"?

If you've seen the complex API/database system in this repo, you might wonder:

**Why use this simple version?**

| Feature | Scribepod (This) | New System |
|---------|------------------|------------|
| **Setup** | `npm install` → Done | PostgreSQL + 3 servers |
| **Usage** | `npm run generate` | API calls + database queries |
| **Output** | JSON files | Database records |
| **Learning curve** | 5 minutes | 2 hours |
| **Does the core job** | ✅ Yes | ⚠️ Missing folder processing |
| **Complexity** | 42 lines | 8,670+ lines |

**The simple version (this one) is better for:**
- ✅ Batch processing many papers
- ✅ Quick experiments
- ✅ No infrastructure needed
- ✅ Reproducible outputs (JSON files)

**The complex system is better for:**
- Web UI for manual podcast creation
- Real-time chat conversations
- Multi-user scenarios
- If you already have PostgreSQL

---

## Extending Scribepod

### Add Custom Prompts for Paper Sections

Edit `services/openai.ts` to add specialized prompts for different paper sections (abstract, methods, results).

### Add Audio Generation

Integrate Play.HT or ElevenLabs to convert dialogue to MP3:
1. Your API keys are already in `.env`
2. Loop through `discussions.json`
3. Call TTS API for each dialogue line
4. Concatenate audio files

### Add More Dialogue Formats

Edit `scribepod-improved.ts` to add new styles like:
- `storytelling` - Narrative format
- `teaching` - Explicit educational focus
- `casual` - Very informal, buddy-buddy

### Process Different File Types

Add parsers in `scribepod/lib/`:
- `processPDF.ts` - Direct PDF processing
- `processMD.ts` - Markdown files
- `processDocx.ts` - Word documents

---

## FAQ

**Q: Can I use models other than GPT-4?**
A: Yes! Edit `services/openai.ts` and change `DEFAULT_MODEL` to `gpt-3.5-turbo` or others.

**Q: How much does this cost?**
A: Depends on content length. Rough estimate:
- Short paper (5k words): ~$0.10-0.20
- Long paper (15k words): ~$0.30-0.50
- GPT-3.5 is 10x cheaper but lower quality

**Q: Can I use this commercially?**
A: Check the license, but be aware of OpenAI's usage policies.

**Q: Can I process PDFs directly?**
A: Currently only LaTeX (.tex) and HTML. Add PDF support by integrating `pdf-parse` (already in dependencies!).

**Q: Can I export to other formats?**
A: Yes! The JSON output can be easily converted to:
- SRT subtitles
- Plain text transcripts
- Markdown documents
- CSV files

**Q: Does this work offline?**
A: No, it requires OpenAI API access. All processing happens via their API.

---

## License

See LICENSE file. **Use responsibly** - this tool makes API calls that cost money.

---

## Credits

Original concept: [yacineMTB](https://github.com/yacineMTB)

Built on:
- OpenAI GPT-4 for fact extraction and dialogue generation
- TypeScript + Node.js
- Simple, focused design philosophy

---

## Support

Found a bug? Have a suggestion?

- File an issue on GitHub
- Or fix it yourself and submit a PR!

Remember: **Keep it simple**. The power of Scribepod is in its simplicity.
