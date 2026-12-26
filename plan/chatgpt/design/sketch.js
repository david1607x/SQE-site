// Design samples only. No reads or writes to the student's saved lesson data.
(() => {
  const byId = id => document.getElementById(id);
  function add(parent, tag, text, className = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    parent.append(node);
    return node;
  }
  const view = document.querySelector(".study").dataset.view;
  if (view === "practice") {
    const questions = CARDS["flk2-bills-and-vat"].cards.filter(c => c.options);
    const choices = byId("choices"), reason = byId("reason");
    const attempts = new Map();
    function ask(index) {
      const q = questions[index];
      byId("number").textContent = "Lesson 5   /   Question " + (index + 1) + " of " + questions.length;
      byId("stem").textContent = q.front;
      choices.replaceChildren();
      reason.replaceChildren();
      reason.hidden = true;
      q.options.forEach(([label, feedback], i) => {
        const button = add(choices, "button", "");
        add(button, "b", "ABCDE"[i]);
        add(button, "span", label);
        button.onclick = () => {
          if (!attempts.has(index)) attempts.set(index, i === q.a);
          for (const el of choices.children) el.disabled = true;
          button.className = "wrong";
          choices.children[q.a].className = "right";
          reason.hidden = false;
          add(reason, "b", (i === q.a ? "Correct. " : "Not quite. ") + "The answer is " + "ABCDE"[q.a] + ".");
          if (i !== q.a) add(reason, "p", "ABCDE"[i] + ". " + feedback);
          add(reason, "p", "ABCDE"[q.a] + ". " + q.options[q.a][1]);
          const more = index + 1 < questions.length;
          if (!more) add(reason, "p", "First attempts right in this sample: " + [...attempts.values()].filter(Boolean).length + " of " + attempts.size + ".");
          add(reason, "button", more ? "Next question" : "Practise again", "btn").onclick = () => {
            ask(more ? index + 1 : 0);
            byId("stem").tabIndex = -1;
            byId("stem").focus();
          };
          reason.focus();
        };
      });
    }
    ask(0);
  }
  if (view === "progress") {
    for (const [topic, history] of [["Bills and VAT","1101101101"],["Money going out","1011111111"],["The ledger","0111"],["Interest",""]]) {
      const block = add(byId("topics"), "article", "");
      const row = add(block, "div", "", "case");
      add(row, "h2", topic);
      const right = history.split("1").length - 1;
      add(row, "b", history ? right + " of " + history.length + " right" : "No attempts yet");
      const dots = add(block, "div", "", "dots");
      for (const c of history.padEnd(10, " ")) {
        const mark = add(dots,"span", c === "1" ? "✓" : c === "0" ? "×" : "", c === "1" ? "hit" : c === "0" ? "miss" : "");
        mark.setAttribute("aria-hidden","true");
      }
      if (history.length < 10) add(block, "p", history ? "A few answers so far. Too early to judge a pattern." : "Results appear after your first question.", "small");
    }
  }
  if (view === "notes") {
    const notes = [
      ["5 · Bills and VAT", "Taking something off the bill", "If the fee drops by £100, check the VAT too. Here the total drops by £120."],
      ["3 · Money going out", "Checking the bill", "A draft sitting on the desk is different from costs already given to the client in writing."],
      ["9 · Checks and records", "Outstanding cheques", "Did the bank record the cheque yet? Keep the statement intact and show the adjustment separately."]
    ];
    function render() {
      const entries = byId("entries");
      entries.replaceChildren();
      for (const [lesson, place, text] of notes) {
        if (![lesson,place,text].join(" ").toLowerCase().includes(byId("find").value.trim().toLowerCase())) continue;
        const item = add(entries, "article", "", "entry");
        add(item, "b", lesson);
        if (place) add(item,"p",place,"small");
        add(item, "p", text);
        const details = add(item, "details", "");
        add(details, "summary", "Preview as a flashcard");
        add(details, "p", place || lesson, "small");
        add(details, "p", text);
      }
      if (!entries.children.length) add(entries,"p","No matching notes.");
    }
    byId("find").oninput = render;
    byId("write").onsubmit = e => {
      e.preventDefault();
      const input = byId("body");
      if (!input.value.trim()) return;
      notes.unshift([byId("topic").value,"",input.value.trim()]);
      input.value = byId("find").value = "";
      byId("message").textContent = "Note added to this sample.";
      byId("manual").hidden = true;
      render();
    };
    byId("copy").onclick = async () => {
      const text = notes.map(note => note.filter(Boolean).join("\n")).join("\n\n");
      try {
        await navigator.clipboard.writeText(text);
        byId("message").textContent = "All notes copied.";
      } catch {
        const manual = byId("manual");
        manual.hidden = false;
        manual.value = text;
        manual.select();
        byId("message").textContent = "Select and copy the notes below.";
      }
    };
    render();
  }
})();
