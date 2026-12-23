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
  dateLabel: "26 december 2026",

  intro: {
    slate: "a little birthday letter",
    backdropImage: "photos/p14.jpg",
    subtitle: "couldn't give you anything in person today. so i built this instead.",
    buttonText: "open this",
  },

  notes: [
    {
      index: "01",
      label: "first note",
      text: "nothing i could hand you across a table. take five quiet minutes with this — there's nothing you have to reply to.",
    },
    {
      index: "02",
      label: "second note",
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
    label: "memories",
    hint: "move slowly · tap any photo",
    backgroundImage: "photos/p05.jpg",
    bottomQuote: "i didn't believe that i would be so attached to you that whenever i look into your eyes, i just see you standing next to me.",
    memories: [
      { id: 1,  frame: "01", title: "Garden",    date: "", type: "image", src: "photos/p13.jpg", featured: true,  message: "" },
      { id: 2,  frame: "02", title: "Blue",      date: "", type: "image", src: "photos/p12.jpg", featured: true,  message: "" },
      { id: 3,  frame: "03", title: "Sunlight",  date: "", type: "image", src: "photos/p14.jpg", featured: true,  message: "" },
      { id: 4,  frame: "04", title: "Close",     date: "", type: "image", src: "photos/p04.jpg", featured: true,  message: "" },
      { id: 5,  frame: "05", title: "Smile",     date: "", type: "image", src: "photos/p10.jpg", featured: true,  message: "" },
      { id: 6,  frame: "06", title: "Park",      date: "", type: "image", src: "photos/p08.jpg", featured: true,  message: "" },
      { id: 7,  frame: "07", title: "Then · I",  date: "", type: "image", src: "photos/p01.jpg", featured: false, message: "" },
      { id: 8,  frame: "08", title: "Then · II", date: "", type: "image", src: "photos/p02.jpg", featured: false, message: "" },
      { id: 9,  frame: "09", title: "Yellow",    date: "", type: "image", src: "photos/p03.jpg", featured: false, message: "" },
      { id: 10, frame: "10", title: "Eyes",      date: "", type: "image", src: "photos/p05.jpg", featured: false, message: "" },
      { id: 11, frame: "11", title: "Little",    date: "", type: "image", src: "photos/p06.jpg", featured: false, message: "" },
      { id: 12, frame: "12", title: "Ivy",       date: "", type: "image", src: "photos/p07.jpg", featured: false, message: "" },
      { id: 13, frame: "13", title: "Profile",   date: "", type: "image", src: "photos/p09.jpg", featured: false, message: "" },
      { id: 14, frame: "14", title: "Home",      date: "", type: "image", src: "photos/p11.jpg", featured: false, message: "" },
      { id: 15, frame: "15", title: "Mirror",    date: "", type: "image", src: "photos/p15.jpg", featured: false, message: "" },
      { id: 16, frame: "16", title: "Trees",     date: "", type: "image", src: "photos/p16.jpg", featured: false, message: "" },
      { id: 17, frame: "clip 1", title: "Clip 01", date: "", type: "video", src: "videos/v01.mp4", rotate: 0, featured: false, message: "" },
      { id: 18, frame: "clip 2", title: "Clip 02", date: "", type: "video", src: "videos/v02.mp4", rotate: 0, featured: false, message: "" },
      { id: 19, frame: "clip 3", title: "Clip 03", date: "", type: "video", src: "videos/v03.mp4", rotate: 0, featured: false, message: "" },
    ],
  },

  bloomScene: {
    label: "flowers for you",
    prompt: "tap to open",
    headline: "for you, harnoor",
    message: "since i couldn't hand you real flowers today, i kept the ones i made in code — with the butterfly still orbiting.",
  },

  closingScene: {
    label: "for today",
    title: "take today easy",
    moments: [
      { label: "morning",   time: "when you wake up",  text: "hope your day starts slow and gentle. no rush to be anywhere else right now." },
      { label: "afternoon", time: "halfway through",   text: "put on one song you really like and breathe for three minutes." },
      { label: "tonight",   time: "when it's quiet",   text: "come back to the photos anytime. they'll stay right here." },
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
