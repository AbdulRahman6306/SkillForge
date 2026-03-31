const fs = require('fs');

async function run() {
    const res = await fetch("https://docs.google.com/document/d/1vyCX3rU9rJBqHcH9_Uq6GCE3UXnbgxW4vzByMC7FWko/export?format=txt");
    const text = await res.text();
    const lines = text.split('\n');

    const categories = {
        "Arrays & Strings": [],
        "Linked Lists": [],
        "Trees & Graphs": [],
        "Dynamic Programming": [],
        "Hashing": []
    };

    let current_cat = null;

    for (let line of lines) {
        line = line.trim();
        if (!line) continue;
        
        if (line.includes("Array and 2D Array") || line.includes("Strings -")) {
            current_cat = "Arrays & Strings"; continue;
        } else if (line.includes("Linked List -")) {
            current_cat = "Linked Lists"; continue;
        } else if (line.includes("Trees (Binary + BST)") || line.includes("Graphs -")) {
            current_cat = "Trees & Graphs"; continue;
        } else if (line.includes("DP -")) {
            current_cat = "Dynamic Programming"; continue;
        } else if (line.includes("HashMap")) {
            current_cat = "Hashing"; continue;
        } else if (line.match(/^[A-Za-z]+ \+ [A-Za-z]+ -/) || line.match(/^[A-Za-z]+ -/) || ["Binary Search -", "Maths/ Number theory -", "BIT Manipulation -", "Greedy -", "Heaps -", "Trie -", "DSU -"].includes(line)) {
            if (!line.includes("Strings -") && !line.includes("Linked List -") && !line.includes("Trees ") && !line.includes("Graphs -") && !line.includes("DP -") && !line.includes("HashMap") && !line.includes("Array")) {
                current_cat = null; continue;
            }
        }
        
        if (current_cat) {
            const match = line.match(/^(\d+)\.\s+(.*)/);
            if (match) {
                const content = match[2].trim();
                const urlMatch = content.match(/(https?:\/\/[^\s]+)/);
                if (urlMatch) {
                    let url = urlMatch[1].replace(/\/$/, '');
                    
                    let parts = url.split('/');
                    let title = "";
                    for (let i = parts.length - 1; i >= 0; i--) {
                        let p = parts[i];
                        if (p && !["description", "1", "problems", "practice", "task", "problemset"].includes(p)) {
                            title = p.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
                            break;
                        }
                    }
                    if (!title) title = "Problem " + match[1];
                    
                    let diff = "Medium";
                    if (content.toLowerCase().includes("easy")) diff = "Easy";
                    else if (content.toLowerCase().includes("hard")) diff = "Hard";
                    else if (content.toLowerCase().includes("new")) diff = "Medium";
                    
                    categories[current_cat].push({ title, url, done: false, diff });
                }
            }
        }
    }

    const colors = {
        "Arrays & Strings": { id: "arrays", Icon: "Layers", accent: "#60a5fa", bg: "rgba(96,165,250,0.08)", border: "rgba(96,165,250,0.18)", desc: "Core memory & pointer techniques" },
        "Linked Lists": { id: "linked-lists", Icon: "List", accent: "#34d399", bg: "rgba(52,211,153,0.08)", border: "rgba(52,211,153,0.18)", desc: "Pointer manipulation & reversal" },
        "Trees & Graphs": { id: "trees", Icon: "Network", accent: "#c084fc", bg: "rgba(192,132,252,0.08)", border: "rgba(192,132,252,0.18)", desc: "Traversal, BFS/DFS & pathfinding" },
        "Dynamic Programming": { id: "dp", Icon: "Box", accent: "#fb923c", bg: "rgba(251,146,60,0.08)", border: "rgba(251,146,60,0.18)", desc: "Optimal substructure & memoisation" },
        "Hashing": { id: "hashing", Icon: "Hash", accent: "#facc15", bg: "rgba(250,204,21,0.08)", border: "rgba(250,204,21,0.18)", desc: "O(1) lookups & frequency maps" }
    };

    let result = "import { Layers, List, Network, Box, Hash } from 'lucide-react';\n\nexport const categories = [\n";
    
    for (const [cat, probs] of Object.entries(categories)) {
        const c = colors[cat];
        result += "  {\n";
        result += `    id: "${c.id}", title: "${cat}", Icon: ${c.Icon},\n`;
        result += `    accent: "${c.accent}", accentBg: "${c.bg}", accentBorder: "${c.border}",\n`;
        result += `    solved: 0, total: ${probs.length}, desc: "${c.desc}",\n`;
        result += "    problems: [\n";
        for (const p of probs) {
            result += `      { title: "${p.title}", url: "${p.url}", done: false, diff: "${p.diff}" },\n`;
        }
        result += "    ],\n  },\n";
    }
    result += "];\n";

    fs.writeFileSync('src/lib/problems.ts', result, 'utf8');
}

run();
