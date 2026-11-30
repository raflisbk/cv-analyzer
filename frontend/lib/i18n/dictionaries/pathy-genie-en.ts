const pathyGenieEn = {
  button: "Open Pathy's help",
  panel: "Pathy's help wizard",
  close: "Close Pathy's help",
  figure: "Close Pathy",
  greeting: "Hi, I'm Pathy!",
  greetingNamed: "Hi {name}, I'm Pathy!",
  ask: "What can I help with?",
  back: "Back to choices",
  go: "Take me there",
  stepOf: "Step {index} of {total}",
  next: "Next step",
  topics: {
    upload: {
      label: "Upload my CV and read the score",
      step1:
        "Open the Chat tab and attach your CV (PDF, DOCX or an image) with the Upload CV button.",
      step2: "Press Analyze and wait while I read it, score it and check it.",
      step3:
        "A score card shows up in the chat. Open Full report for every dimension.",
      step4: "Press Continue in chat to ask me anything about the result.",
    },
    chat: {
      label: "Ask the chat about my CV",
      step1: "Go to the Chat tab and attach a CV, then press Analyze.",
      step2:
        "Type your question in the box, like 'Is my summary strong enough?'.",
      step3:
        "I answer with your own numbers, and you can keep going in the same conversation.",
    },
    match: {
      label: "Match my CV to a job",
      step1: "Open My CVs and pick the CV you want to use.",
      step2: "Open its workspace and find the job match panel.",
      step3: "Paste the job description and press Match with my CV.",
    },
    lowScore: {
      label: "Why is my score low?",
      step1:
        "Open your Full report. Each dimension shows its own score and evidence.",
      step2: "Check the Top fixes list, because that is where the points are.",
      step3:
        "Open the workspace, apply the fixes you like and compare the new score in Reports.",
    },
    history: {
      label: "Where is my history, My CVs and Reports?",
      step1:
        "Past chats live in the history drawer, opened from the menu button at the top left.",
      step2: "My CVs lists every file you uploaded, with Report and Edit.",
      step3: "Reports keeps one report per CV version so you can compare.",
    },
  },
} as const;
export default pathyGenieEn;
