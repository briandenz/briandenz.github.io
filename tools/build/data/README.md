# The text of tools.html

One JSON file per family group. Each file is an array of entries. `node build/data.mjs` checks them and writes `../data.json`.

    {
     "id": "jack-plane",                lower case, hyphens, English letters. Unique over all files.
     "name": "jack plane",              usual English name, lower case except proper nouns. Tools of another tradition use the common romanised name ("ryoba nokogiri").
     "native": {"text":"両刃鋸","lang":"ja","say":"ryōba nokogiri"},   only for tools of another language. `say` is the romanisation if the script is not Latin.
     "also": ["no. 5 plane"],           true synonyms, British or American names, other scripts. One per item, name only.
     "gloss": "first flattening plane", at most about 6 words, for the tree
     "group": "bench-planes",           a sub-family id from groups.json
     "use": "...",                      what it is for. 1 to 2 sentences.
     "parts": ["sole", "iron", ...],    main parts, short
     "how": "...",                      how it works and how a person uses it. 2 to 4 sentences.
     "variants": "...",                 optional. Variants that matter and how to choose between them.
     "size": "...",                     optional. Usual size, from a source. Millimetres first, then inches if useful.
     "safety": "...",                   machines and power tools only, required: main hazard and usual guard or safe practice, one sentence.
     "origin": "...",                   optional. Date or origin, only where a source gives one.
     "uncertain": "...",                optional. Why: sources disagree, or only one was found.
     "joint": "sliding dovetail",       optional. A joint the tool is known for making, only if a source says so. Plain English name.
     "sources": [{"title":"Handwork in Wood, William Noyes (1910)","url":"https://..."}]
    }
