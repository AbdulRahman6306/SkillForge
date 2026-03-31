import urllib.request
import re
from typing import Dict, List, Any, Optional

url = "https://docs.google.com/document/d/1vyCX3rU9rJBqHcH9_Uq6GCE3UXnbgxW4vzByMC7FWko/export?format=txt"

req = urllib.request.Request(url)
with urllib.request.urlopen(req) as response:
    text = str(response.read().decode('utf-8'))

lines: List[str] = text.split('\n')

categories: Dict[str, List[Dict[str, Any]]] = {
    "Arrays & Strings": [],
    "Linked Lists": [],
    "Trees & Graphs": [],
    "Dynamic Programming": [],
    "Hashing": []
}

current_cat: Optional[str] = None

for line in lines:
    line = line.strip()
    if not line:
        continue
    
    # Check for category headers
    if "Array and 2D Array" in line or "Strings -" in line:
        current_cat = "Arrays & Strings"
        continue
    elif "Linked List -" in line:
        current_cat = "Linked Lists"
        continue
    elif "Trees (Binary + BST)" in line or "Graphs -" in line:
        current_cat = "Trees & Graphs"
        continue
    elif "DP -" in line:
        current_cat = "Dynamic Programming"
        continue
    elif "HashMap" in line:
        current_cat = "Hashing"
        continue
    elif re.match(r'^[A-Za-z]+ \+ [A-Za-z]+ -', line) or re.match(r'^[A-Za-z]+ -', line) or line in ["Binary Search -", "Maths/ Number theory -", "BIT Manipulation -", "Greedy -", "Heaps -", "Trie -", "DSU -"]:  # type: ignore
        # some other category we aren't tracking
        if "Strings -" not in line and "Linked List -" not in line and "Trees " not in line and "Graphs -" not in line and "DP -" not in line and "HashMap" not in line and "Array" not in line:
            current_cat = None
            continue
    
    if current_cat:
        # Match "1. https://..."
        # or "2. Problem name - GeeksforGeeks"
        # Since titles might be missing, we can extract URL and use the last part of URL as title if needed
        
        match = re.match(r'^(\d+)\.\s+(.*)', line)
        if match:
            content = str(match.group(2)).strip()
            url_match = re.search(r'(https?://[^\s]+)', content)
            if url_match:
                url = str(url_match.group(1)).rstrip('/')
                
                # generate title from URL
                parts = url.split('/')
                title = ""
                for p in reversed(parts):
                    if p and p not in ["description", "1", "problems", "practice", "task", "problemset"]:
                        title = p.replace('-', ' ').title()
                        break
                
                if not title:
                    title = "Problem " + match.group(1)
                
                diff = "Medium"
                content_lower = str(content).lower()
                if "easy" in content_lower:
                    diff = "Easy"
                elif "hard" in content_lower:
                    diff = "Hard"
                elif "new" in content_lower:
                    diff = "Medium"
                
                if current_cat is not None and current_cat in categories:
                    categories[current_cat].append({  # type: ignore
                        "title": title,
                        "url": url,
                        "done": False,
                        "diff": diff
                    })


print("import { Layers, List, Network, Box, Hash } from 'lucide-react';")
print("export const categories = [")

colors = {
    "Arrays & Strings": {"id": "arrays", "Icon": "Layers", "accent": "#60a5fa", "bg": "rgba(96,165,250,0.08)", "border": "rgba(96,165,250,0.18)", "desc": "Core memory & pointer techniques"},
    "Linked Lists": {"id": "linked-lists", "Icon": "List", "accent": "#34d399", "bg": "rgba(52,211,153,0.08)", "border": "rgba(52,211,153,0.18)", "desc": "Pointer manipulation & reversal"},
    "Trees & Graphs": {"id": "trees", "Icon": "Network", "accent": "#c084fc", "bg": "rgba(192,132,252,0.08)", "border": "rgba(192,132,252,0.18)", "desc": "Traversal, BFS/DFS & pathfinding"},
    "Dynamic Programming": {"id": "dp", "Icon": "Box", "accent": "#fb923c", "bg": "rgba(251,146,60,0.08)", "border": "rgba(251,146,60,0.18)", "desc": "Optimal substructure & memoisation"},
    "Hashing": {"id": "hashing", "Icon": "Hash", "accent": "#facc15", "bg": "rgba(250,204,21,0.08)", "border": "rgba(250,204,21,0.18)", "desc": "O(1) lookups & frequency maps"}
}

import json

for cat, probs in categories.items():
    c = colors[cat]
    print("  {")
    print(f'    id: "{c["id"]}", title: "{cat}", Icon: {c["Icon"]},')
    print(f'    accent: "{c["accent"]}", accentBg: "{c["bg"]}", accentBorder: "{c["border"]}",')
    print(f'    solved: 0, total: {len(probs)}, desc: "{c["desc"]}",')
    print('    problems: [')
    for p in probs:
        print(f'      {{ title: "{p["title"]}", url: "{p["url"]}", done: false, diff: "{p["diff"]}" }},')
    print('    ],')
    print("  },")
print("];")
