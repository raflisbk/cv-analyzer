import pathyGenieEn from "./pathy-genie-en";

const pathyEn = {
  help: {
    home: {
      title: "Ask anything",
      text: "Ask about your CV or your career. Upload a CV and my answers use your own numbers.",
    },
    cvs: {
      title: "My CVs",
      text: "Every file you uploaded. Report opens the scores, Edit opens the editor.",
    },
    reports: {
      title: "Reports",
      text: "One report per CV version. Compare scores and see what changed.",
    },
    views: {
      title: "Three views",
      text: "Editor changes the text, PDF shows the original, Full report shows every score.",
    },
    editor: {
      title: "Edit inline",
      text: "Select text and ask AI to rewrite it. Yellow lines are suggestions you can accept.",
    },
    paneReport: {
      title: "Report tab",
      text: "The short version of your scores. Open Full report for charts and evidence.",
    },
    paneFixes: {
      title: "Suggested fixes",
      text: "Each fix shows where it applies. Apply writes it into your CV.",
    },
    ats: {
      title: "ATS check",
      text: "See what automated screening software can and cannot read.",
    },
    match: {
      title: "Job match",
      text: "Paste a job post to compare skills, experience, and keywords with your CV.",
    },
    chat: {
      title: "CV chat",
      text: "Ask about this CV. Answers can point you to the document.",
    },
    grammarTab: {
      title: "Grammar tab",
      text: "Accept or ignore each note. Accepting writes the fix into your CV.",
    },
    historyTab: {
      title: "Version history",
      text: "Compare changes or restore an older version.",
    },
    verdict: {
      title: "The verdict",
      text: "A plain-language summary and your best next steps.",
    },
    overall: {
      title: "Overall score",
      text: "Impact 35%, Clarity 30%, Relevance 20%, Completeness 15%.",
    },
    radar: {
      title: "Shape of your CV",
      text: "Compare your four scores with earlier versions or a role average.",
    },
    fixesCard: {
      title: "If you apply the fixes",
      text: "See today's score and the possible improvement from open fixes.",
    },
    dims: {
      title: "The four scores",
      text: "Open Evidence to see the lines behind each score.",
    },
    sections: {
      title: "Section by section",
      text: "Click a row to jump to that section in the editor.",
    },
    bullets: {
      title: "All bullets",
      text: "Strong bullets have a verb, a number, and a result.",
    },
    grammar: {
      title: "Grammar and style",
      text: "Spelling and grammar are worth fixing. Style notes are optional.",
    },
    keywords: {
      title: "Keywords",
      text: "Words real job posts ask for. Add only skills you actually have.",
    },
    atsCard: {
      title: "ATS readiness",
      text: "See how well automated systems can read your file.",
    },
    history: {
      title: "Score history",
      text: "Each analysis adds a point. The dotted line shows what open fixes might add.",
    },
    exportHelp: {
      title: "Export",
      text: "Keep the original layout or pick an ATS template.",
    },
    exAts: {
      title: "ATS score of a template",
      text: "Warnings explain what can go wrong when automated systems read this layout.",
    },
  },
  tour: {
    full: {
      s0: {
        title: "Hi, I'm Pathy",
        text: "Ask about your CV or career here. Upload a CV for personal answers.",
      },
      s1: {
        title: "Three places to go",
        text: "Chat is for questions. My CVs lists your files. Reports shows every score.",
      },
      s2: {
        title: "Your account",
        text: "Open it for My CVs, Settings and Log out.",
      },
      s3: {
        title: "Every CV lives here",
        text: "Report opens the scores. Edit opens the editor.",
      },
      s4: {
        title: "One report per version",
        text: "Four scores, the top fix, and how you changed.",
      },
      s5: {
        title: "The full report",
        text: "Jump between sections and open evidence on any score.",
      },
      s6: {
        title: "Edit right in the text",
        text: "Select text and ask AI. Yellow highlights are suggestions.",
      },
      s7: {
        title: "Export with an ATS template",
        text: "Pick a template and preview before export.",
      },
    },
    export: {
      s0: {
        title: "Export is here",
        text: "Pick an ATS template and check the preview.",
      },
    },
    score: {
      s0: {
        title: "What the score means",
        text: "Impact 35%, Clarity 30%, Relevance 20%, Completeness 15%.",
      },
    },
  },
  ui: {
    helpLabel: "Help: {title}",
    gotIt: "Got it",
    showTour: "Show me the tour",
    helperLabel: "Pathy help",
    greeting: "Hi, I'm Pathy",
    tourFull: "Take the 60-second tour",
    tourExport: "How do I export?",
    tourScore: "What does my score mean?",
    askQuestion: "Ask me a question",
    tourLabel: "Pathy tour",
    step: "Step {index} of {total}",
    missing: "This part is not ready yet. Continue to the next step.",
    back: "Back",
    next: "Next",
    done: "Done",
    skip: "Skip",
    progress: "Tour progress",
    intro: "Need a hand?",
    quipIdea: "Try Match it to a job.",
    quipProud: "I read CVs for breakfast.",
    quipDetective: "I spot weak verbs from a mile.",
    scoreBubble: "Your CV scored {score} out of 100.",
    pointsBubble: "+{points} points!",
    readingBubble: "Reading your CV now.",
    scoreReadyBubble: "Your score is ready!",
  },
  genie: pathyGenieEn,
};
export default pathyEn;
