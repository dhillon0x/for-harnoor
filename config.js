/**
 * =========================================================================
 *  PERSONALIZATION CONFIG — Edit everything here in one place!
 *  Tip: Open the site with `?customize=1` in the URL to edit live and
 *       download a ready-to-paste `config.js`.
 * =========================================================================
 */
window.SITE_CONFIG = {
  recipientName: "Harnoor Kaur",
  senderName: "", // Optional sign-off (e.g. "— Always yours" or your name)
  dateLabel: "A quiet day, just for you",

  // Landing screen
  intro: {
    eyebrow: "Open this when you have 5 quiet minutes",
    subtitle:
      "I couldn't video call you or hand you something today — so I made a quiet little corner of the internet just for you.",
    buttonText: "Tap to begin",
  },

  // Screen 1 — A Little Note (customizable)
  noteOne: {
    eyebrow: "01 · A Little Note",
    title: "Before anything else",
    body: [
      "Distance has bad timing, and screens can feel a little too small for what I actually want to say.",
      "So instead of rushing it into a single message, I slowed it down into something you can open whenever you want and tap through at your own pace.",
    ],
    footer: "You deserve something that feels unhurried.",
    noteTag: "Edit this note anytime in config.js",
  },

  // Screen 2 — A Moment I Like (customizable)
  noteTwo: {
    eyebrow: "02 · A Moment I Like",
    title: "The quiet parts stay with me",
    body: [
      "It's never just the big moments. It's the late-night calls that somehow go on way past when we meant to sleep, the small jokes that only make sense to us, and how a normal day feels lighter after talking to you.",
    ],
    whisperLabel: "One more thing",
    whisperText:
      "Put your favorite memory or inside joke here — the one thing that always makes her smile when you bring it up.",
  },

  // Screen 3 — The Void Scene (User's movie-style concept)
  // Drop real photos into `photos/memory1.jpg` ... `photos/memory6.jpg`
  // or leave missing — artistic placeholder frames display automatically.
  voidScene: {
    eyebrow: "03 · Somewhere In The Quiet",
    title: "Every frame, still here",
    hint: "Drag slowly to look around · tap any floating frame",
    tapBackLabel: "Back to the void",
    memories: [
      {
        id: 1,
        label: "FRAME 01",
        title: "First Light",
        date: "Memory 01",
        image: "photos/memory1.jpg",
        moodColor: "#f2a6b8",
        accentColor: "#ffd9e2",
        artPreset: "moon",
        caption: "The kind of moment that stays quiet in your head.",
        message:
          "Customize this message for your first photo — what you noticed about her, or the exact feeling you had that day.",
      },
      {
        id: 2,
        label: "FRAME 02",
        title: "Late Hours",
        date: "Memory 02",
        image: "photos/memory2.jpg",
        moodColor: "#9fd4f5",
        accentColor: "#d9f0ff",
        artPreset: "waves",
        caption: "Somewhere past midnight, still not wanting to hang up.",
        message:
          "Swap in a late-night call memory here — a laugh you still replay, or a line she said that you never forgot.",
      },
      {
        id: 3,
        label: "FRAME 03",
        title: "That Smile",
        date: "Memory 03",
        image: "photos/memory3.jpg",
        moodColor: "#f7c79c",
        accentColor: "#ffe9d2",
        artPreset: "aurora",
        caption: "Not a posed frame. Just you being effortlessly you.",
        message:
          "Write what makes this picture your favorite — the small detail most people might scroll past, but you didn't.",
      },
      {
        id: 4,
        label: "FRAME 04",
        title: "Soft Rain",
        date: "Memory 04",
        image: "photos/memory4.jpg",
        moodColor: "#b8a6f2",
        accentColor: "#e6deff",
        artPreset: "rain",
        caption: "If I could pause one ordinary afternoon, it'd be this.",
        message:
          "Even when we're not in the same place, looking at these moments feels like stepping into a room where time slows down.",
      },
      {
        id: 5,
        label: "FRAME 05",
        title: "Still Orbiting",
        date: "Memory 05",
        image: "photos/memory5.jpg",
        moodColor: "#9ee5d8",
        accentColor: "#dcfff8",
        artPreset: "constellation",
        caption: "No noise around. Just the things worth keeping close.",
        message:
          "Add a quiet promise or something you're looking forward to doing together when you finally get to see her.",
      },
      {
        id: 6,
        label: "FRAME 06",
        title: "Always",
        date: "Memory 06",
        image: "photos/memory6.jpg",
        moodColor: "#f29fb0",
        accentColor: "#ffe1e8",
        artPreset: "rose",
        caption: "Floating right here whenever I miss you.",
        message:
          "Every picture here is just proof of how easily you turn normal days into something I actually want to remember.",
      },
    ],
  },

  // Screen 4 — Hand-Heart + 3D ASCII Bouquet & Morpho Butterfly
  bloomScene: {
    eyebrow: "04 · Since I Couldn't Hand You Flowers",
    prompt: "Tap the heart to let it bloom",
    headline: "FOR YOU, HARNOOR",
    message:
      "I couldn't bring you a real bouquet today — so I folded every petal, every ribbon, and a quiet butterfly out of light and code for you.",
    subMessage: "Always hoping your day feels softer than yesterday.",
  },

  // Screen 5 — Custom Word-ASCII Portrait & Sketch Reveal
  // Drop `photos/portrait.jpg` into the repo to auto-render her portrait!
  // Otherwise a delicate glowing rose & crescent silhouette renders automatically.
  asciiScene: {
    eyebrow: "05 · Written In Your Name",
    title: "Built from words that mean something",
    subtitle:
      "Rendered out of custom words — tap below to try any photo privately right on your phone.",
    image: "photos/portrait.jpg",
    words: "HARNOOR KAUR  ALWAYS  LIGHT  ",
    quoteLine1: "Out of all the noise in the world,",
    quoteLine2: "you're the quiet I keep coming back to.",
  },

  // Screen 6 — Day-Pacing Notes, Voice Note, Song & Closing
  closingScene: {
    eyebrow: "06 · For The Rest Of Today",
    title: "Take today gently",
    moments: [
      {
        id: "morning",
        label: "Morning",
        time: "When you wake up",
        text: "Good morning, Harnoor. No rush, no pressure today — just hoping the day starts kind to you.",
      },
      {
        id: "midday",
        label: "Mid-day",
        time: "Halfway through",
        text: "Put on a song that feels like home for three minutes. You're doing better than you think.",
      },
      {
        id: "evening",
        label: "Evening",
        time: "When it gets quiet",
        text: "Come back to the floating frames or hit replay whenever you want a reminder that someone's cheering for you from afar.",
      },
    ],
    song: {
      enabled: true,
      title: "A song that reminded me of you",
      artist: "",
      url: "", // Paste Spotify / YouTube link here
    },
    voiceNote: {
      url: "audio/voice-note.mp3", // Drop your 2-3 min voice note at audio/voice-note.mp3
      title: "A quick voice note",
      durationHint: "2–3 min · recorded when it was quiet",
      placeholderText:
        "A quiet voice note lives right here when it's ready to listen.",
    },
    closingMessage:
      "Happy special day, Harnoor Kaur. Even when I can't be there in person or on a video call, I wanted you to have something real that stayed with you after you closed your phone.",
    closingWhisper: "Replay it anytime you want.",
  },
};
