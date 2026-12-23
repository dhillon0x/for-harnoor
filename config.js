/**
 * =========================================================================
 *  PERSONALIZATION CONFIG — Edit every photo, video, caption & line here.
 *  Open with `?customize=1` to edit text live and download config.js.
 *
 *  Tip: Set `featured: true` on any 6 items in `voidScene.memories` to pick
 *       which 6 float in the main Void scene. All 16 photos & 3 clips appear
 *       in "full roll".
 * =========================================================================
 */
window.SITE_CONFIG = {
  recipientName: "Harnoor Kaur",
  senderName: "", // optional sign-off
  dateLabel: "26 · 12 · 2026",

  intro: {
    slate: "REEL 01 — FOR HARNOOR",
    backdropImage: "photos/p14.jpg",
    subtitle: "couldn't give you anything in person today. so i built this instead.",
    buttonText: "Enter",
  },

  notes: [
    {
      index: "01",
      label: "note one",
      text: "nothing i could hand you across a table. take five quiet minutes with this — there's nothing you have to reply to.",
    },
    {
      index: "02",
      label: "note two",
      text: "it's honestly always the ordinary parts that stay with me. the calls that run past when we meant to sleep, the jokes nobody else gets, how a heavy day feels lighter just by hearing your voice or just by looking at you.",
      whisperLabel: "one more line",
      whisperText: "i just hope today feels calm and good to you.",
    },
  ],

  // Optional tiny "then" childhood pair shown under Note 02
  childhoodPair: [
    { src: "photos/p01.jpg", label: "then · 01" },
    { src: "photos/p02.jpg", label: "then · 02" },
  ],

  voidScene: {
    label: "THE ARCHIVE",
    hint: "drag to look around · tap a print",
    backgroundImage: "photos/p05.jpg",
    bottomQuote: "i didn't believe that i would be so attached to you that whenever i look into your eyes, i just see you standing next to me.",
    memories: [
      { id: 1,  frame: "01A", title: "Garden",    date: "roll 01", type: "image", src: "photos/p13.jpg", featured: true,  message: "" },
      { id: 2,  frame: "02A", title: "Blue",      date: "roll 01", type: "image", src: "photos/p12.jpg", featured: true,  message: "" },
      { id: 3,  frame: "03A", title: "Sunlight",  date: "roll 01", type: "image", src: "photos/p14.jpg", featured: true,  message: "" },
      { id: 4,  frame: "04A", title: "Close",     date: "roll 01", type: "image", src: "photos/p04.jpg", featured: true,  message: "" },
      { id: 5,  frame: "05A", title: "Smile",     date: "roll 01", type: "image", src: "photos/p10.jpg", featured: true,  message: "" },
      { id: 6,  frame: "06A", title: "Park",      date: "roll 01", type: "image", src: "photos/p08.jpg", featured: true,  message: "" },
      { id: 7,  frame: "07A", title: "Then · I",  date: "roll 00", type: "image", src: "photos/p01.jpg", featured: false, message: "" },
      { id: 8,  frame: "08A", title: "Then · II", date: "roll 00", type: "image", src: "photos/p02.jpg", featured: false, message: "" },
      { id: 9,  frame: "09A", title: "Yellow",    date: "roll 01", type: "image", src: "photos/p03.jpg", featured: false, message: "" },
      { id: 10, frame: "10A", title: "Eyes",      date: "roll 01", type: "image", src: "photos/p05.jpg", featured: false, message: "" },
      { id: 11, frame: "11A", title: "Kid",       date: "roll 00", type: "image", src: "photos/p06.jpg", featured: false, message: "" },
      { id: 12, frame: "12A", title: "Ivy",       date: "roll 02", type: "image", src: "photos/p07.jpg", featured: false, message: "" },
      { id: 13, frame: "13A", title: "Profile",   date: "roll 02", type: "image", src: "photos/p09.jpg", featured: false, message: "" },
      { id: 14, frame: "14A", title: "Home",      date: "roll 02", type: "image", src: "photos/p11.jpg", featured: false, message: "" },
      { id: 15, frame: "15A", title: "Mirror",    date: "roll 02", type: "image", src: "photos/p15.jpg", featured: false, message: "" },
      { id: 16, frame: "16A", title: "Trees",     date: "roll 02", type: "image", src: "photos/p16.jpg", featured: false, message: "" },
      // 3 moving clips (set `rotate: -90 | 0 | 90` if orientation differs on your device)
      { id: 17, frame: "MOV 01", title: "Clip 01", date: "reel", type: "video", src: "videos/v01.mp4", rotate: 0, featured: false, message: "" },
      { id: 18, frame: "MOV 02", title: "Clip 02", date: "reel", type: "video", src: "videos/v02.mp4", rotate: 0, featured: false, message: "" },
      { id: 19, frame: "MOV 03", title: "Clip 03", date: "reel", type: "video", src: "videos/v03.mp4", rotate: 0, featured: false, message: "" },
    ],
  },

  bloomScene: {
    label: "FLOWERS",
    prompt: "tap to open",
    headline: "for you, harnoor",
    message: "since i couldn't hand you real flowers today, i kept the ones i made in code — with the butterfly still orbiting.",
  },

  closingScene: {
    label: "FOR TODAY",
    title: "take today easy",
    moments: [
      { label: "morning", time: "08:00", text: "hope your day starts slow and gentle. no rush to be anywhere else right now." },
      { label: "midday",  time: "14:00", text: "put on one song you really like and breathe for three minutes." },
      { label: "evening", time: "22:00", text: "come back to the archive anytime. it'll stay right here." },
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
    closingMessage: "happy birthday, harnoor kaur. this is the best year for me that i met you.",
  },
};
