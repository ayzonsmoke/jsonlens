<div align="center">

<a href="https://ayzonsmoke.github.io/jsonlens/"><img src="./logo.svg" width="60" alt="JSONLens"></a>

# JSONLens

Search nested JSON, copy a path and format data without rounding long IDs.

**[Open JSONLens ↗](https://ayzonsmoke.github.io/jsonlens/)**　 • 　[Download ZIP](https://github.com/ayzonsmoke/jsonlens/archive/refs/heads/main.zip)　 • 　[Report an issue](https://github.com/ayzonsmoke/jsonlens/issues/new)

[![Open the live JSONLens editor](./preview.png)](https://ayzonsmoke.github.io/jsonlens/)

<a href="https://ayzonsmoke.github.io/jsonlens/#search"><img src="./search.svg" width="32%" alt="Find a nested key"></a>
<a href="https://ayzonsmoke.github.io/jsonlens/#large-ids"><img src="./large-ids.svg" width="32%" alt="Test long IDs"></a>
<a href="https://ayzonsmoke.github.io/jsonlens/#blank"><img src="./blank.svg" width="32%" alt="Start empty"></a>

</div>

## How to use it

1. Paste data into **Source** or drop a JSON file. Validation runs as you edit.
2. Expand the tree or search for a key, value or array index. Select a result to inspect its path.
3. Copy the **Path** or **Value** for the selected node. Use **Format** or **Minify** to change whitespace, then copy or download the source.

**Working with long IDs?** Formatting uses the original tokens. Exponents, duplicate keys, Unicode escapes and integers beyond JavaScript’s safe range retain their spelling. Duplicate keys share a path, so choose the specific row to copy its value.

Files up to 2 MB are supported. The viewer caps nesting at 128 levels and limits token count to about 150,000. Large trees display in batches of 400 rows. Search includes collapsed branches.

## Privacy and offline use

Your input stays in the tab. The app only saves your theme preference. There are no analytics scripts, remote fonts, accounts or API keys.

Download the ZIP, extract it and open **index.html** in a modern browser. No build step is required. Clipboard permissions vary by browser. If copying is blocked, use the download button or open the hosted version.

## More browser tools

[PasteFix](https://ayzonsmoke.github.io/pastefix/) · [SnapBeautify](https://ayzonsmoke.github.io/snapbeautify/)

Manrope and Lucide attribution is in [NOTICE.txt](./NOTICE.txt).
