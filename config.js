/**
 * =========================================================================
 *  PERSONALIZATION CONFIG — Edit every line & image here in one file.
 *  Open with `?customize=1` to edit live in browser & download config.js.
 *
 *  To swap in your own photos, put them inside `photos/` and change the
 *  `image` paths below (e.g. "photos/memory1.jpg", "photos/portrait.jpg").
 *  To enable your voice note, drop it at `audio/voice-note.mp3` and set
 *  `closingScene.voiceNote.url = "audio/voice-note.mp3"`.
 * =========================================================================
 */
window.SITE_CONFIG = {
  recipientName: "Harnoor Kaur",
  senderName: "", // optional sign-off, e.g. "— harpinder"
  dateLabel: "23 · 12 · 2026",

  intro: {
    slate: "REEL 01 — FOR HARNOOR",
    subtitle: "couldn't call or give you anything in person today. so i built this instead.",
    buttonText: "Enter",
  },

  notes: [
    {
      index: "01",
      label: "note one",
      text: "no video call today, nothing i could hand you across a table. take five quiet minutes with this — there's nothing you have to reply to.",
    },
    {
      index: "02",
      label: "note two",
      text: "it's honestly always the ordinary parts that stay with me. the calls that run past when we meant to sleep, the jokes nobody else gets, how a heavy day feels lighter five minutes into talking to you.",
      whisperLabel: "one more line",
      whisperText: "i just hope today feels calm and good to you.",
    },
  ],

  voidScene: {
    label: "THE ARCHIVE",
    hint: "drag to look around · tap a print",
    memories: [
      {
        id: 1,
        frame: "11A",
        title: "First Light",
        date: "roll 01",
        image: "assets/memory-01-moon.jpg",
        caption: "quiet skies",
        message: "the kind of night where everything slows down for a second.",
      },
      {
        id: 2,
        frame: "14A",
        title: "2 AM",
        date: "roll 01",
        image: "assets/memory-02-window.jpg",
        caption: "late calls",
        message: "still remember talking past midnight while the street went completely empty.",
      },
      {
        id: 3,
        frame: "17A",
        title: "Still",
        date: "roll 01",
        image: "assets/memory-03-rose.jpg",
        caption: "kept close",
        message: "not a posed frame — just a quiet one i wanted to keep.",
      },
      {
        id: 4,
        frame: "21A",
        title: "Dusk",
        date: "roll 02",
        image: "assets/memory-04-street.jpg",
        caption: "between days",
        message: "even from far away, some moments just stay put in the back of my head.",
      },
      {
        id: 5,
        frame: "24A",
        title: "Afternoon",
        date: "roll 02",
        image: "assets/memory-05-light.jpg",
        caption: "warm light",
        message: "if i could pause one completely normal hour and sit in it, it would look like this.",
      },
      {
        id: 6,
        frame: "28A",
        title: "Always",
        date: "roll 02",
        image: "assets/memory-06-stars.jpg",
        caption: "looking up",
        message: "every frame here is just a small reminder of how glad i am to know you.",
      },
    ],
  },

  bloomScene: {
    label: "FLOWERS",
    prompt: "tap to open",
    headline: "for you, harnoor",
    message: "since i couldn't hand you real flowers today, i kept the ones i made in code — with the butterfly still orbiting.",
  },

  asciiScene: {
    label: "TYPE STUDY",
    subtitle: "drawn out of your name. you can also drop any photo below — it stays only on your phone.",
    image: "assets/memory-03-rose.jpg", // Replace with "photos/portrait.jpg"
    words: "HARNOOR KAUR  ",
    quoteLine1: "out of all the noise,",
    quoteLine2: "some people just feel quiet.",
  },

  closingScene: {
    label: "FOR TODAY",
    title: "take today easy",
    moments: [
      {
        label: "morning",
        time: "08:00",
        text: "hope your day starts slow and gentle. no rush to be anywhere else right now.",
      },
      {
        label: "midday",
        time: "14:00",
        text: "put on one song you really like and breathe for three minutes.",
      },
      {
        label: "evening",
        time: "22:00",
        text: "come back to the archive anytime. it'll stay right here.",
      },
    ],
    song: {
      title: "listen to the song i picked",
      artist: "",
      url: "", // Paste Spotify / YouTube link here
    },
    voiceNote: {
      title: "voice note",
      url: "", // Drop audio/voice-note.mp3 and set "audio/voice-note.mp3" here
      durationHint: "recorded when it was quiet",
      emptyText: "not recorded yet",
    },
    closingMessage: "happy special day, harnoor. really glad you're in my life.",
  },
};
