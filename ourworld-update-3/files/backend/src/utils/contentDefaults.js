// What the site shows until you save your own version in Admin → Edit site.
// These are the texts that used to be written directly into the page files.
export const DEFAULTS = {
  siteConfig: {
    herName: "Mina",
    hisName: "Ankit",
    logoText: "OURCHITCHAT",
    birthday: "01-30",
    loginTitle: "Hey, you.",
    loginSubtitle: "Answer these, and the door opens.",
    buttonText: "Come in",
    wallpaperMode: "random",
    overlay: 0.35,
    greetingMorning: "Good morning ☀️",
    greetingAfternoon: "Good afternoon 🌸",
    greetingEvening: "Good evening 🌙",
    moodTitle: "How are you feeling?",
    showMood: "yes",
    openWhenTitle: "Open when… 💌",
    showOpenWhen: "yes",
    spinTitle: "Spin for our next plan 🎡",
    showSpin: "yes",
    scratchTitle: "Scratch your love coupon 🎟️",
    scratchNote: "Screenshot your prize and send it to me 💕",
    showScratch: "yes",
    streakRule: "either",
    showDailyTasks: "yes",
  },

  navLinks: [
    { label: "Home", to: "/", icon: "Heart", area: "main", show: "yes" },
    { label: "Chat", to: "/chat", icon: "MessageCircle", area: "main", show: "yes" },
    { label: "Diary", to: "/diary", icon: "NotebookPen", area: "main", show: "yes" },
    { label: "Music", to: "/music", icon: "Music2", area: "main", show: "yes" },
    { label: "Daily", to: "/daily", icon: "Flame", area: "main", show: "yes" },
    { label: "Memories", to: "/memories", icon: "Camera", area: "more", show: "yes" },
    { label: "Capsules", to: "/capsules", icon: "Gift", area: "more", show: "yes" },
    { label: "Cycle", to: "/period", icon: "Activity", area: "more", show: "yes" },
    { label: "Books", to: "/books", icon: "Book", area: "more", show: "yes" },
  ],

  heroLines: [
    { text: "Ab hoga comeback. 🔥" },
    { text: "Shubh uthengeee, saath mein. ☀️" },
    { text: "Ab tyariii ho gayi hai. 💪" },
    { text: "Mina, tu hai toh sab set hai. ❤️" },
    { text: "Thoda ladenge, phir bhi saath rahenge. 🫶" },
    { text: "Har din tera, har comeback hamara. ✨" },
  ],

  moodMessages: [
    { mood: "😊 Happy", text: "Stay like this, Mina. Your smile is my favourite thing." },
    { mood: "😢 Sad", text: "Come here. You don't have to be strong with me." },
    { mood: "😣 Stressed", text: "Breathe. One thing at a time. Ab hoga comeback." },
    { mood: "🥺 Missing you", text: "I'm missing you too. Send me a message right now." },
  ],

  openWhen: [
    { title: "Open when you can't sleep", text: "Close your eyes. Just imagine me sleeping with u, my one leg is on you 🤭 Gud nightyy babu 😜" },
    { title: "Open when you're angry at me", text: "Be angry, but just imagine my tommy onces 🥺" },
    { title: "Open when you doubt yourself", text: "I'm with u always, u know it right. Just call me, let's disskiss." },
  ],

  spinPlans: [
    { text: "Snap call 📸" },
    { text: "Uno game 🃏" },
    { text: "Online chess ♟️" },
    { text: "Watch a movie together on call 🎬" },
    { text: "Same food, video dinner 🍜" },
    { text: "Sleep call 🌙" },
    { text: "Ludo match 🎲" },
    { text: "Show me your day in 5 photos 📷" },
  ],

  scratchPrizes: [
    { text: "You won one long sleep call 🌙" },
    { text: "You won an argument, no fighting back from me 🏆" },
    { text: "You won a surprise snap from me 📸" },
    { text: "You won a voice note whenever you ask 🎙️" },
    { text: "You won one full evening, only for you 💕" },
    { text: "You won a song from me on call 🎶" },
    { text: "You won a special chess game with Shrii Adi 😁" },
    { text: "You won 3 tasks! Tell me and I'll do them without arguing 👑" },
    { text: "You won a 1 hour video date 💻" },
    { text: "You won a handwritten letter, sent as a photo 💌" },
    { text: "You won an Uno rematch, and I'll let you win 🃏" },
  ],

  dailyTasks: [
    { id: "breakfast", title: "Breakfast 🍳", time: "Morning", note: "" },
    { id: "lunch", title: "Lunch 🍱", time: "Afternoon", note: "" },
    { id: "dinner", title: "Dinner 🍽️", time: "Evening", note: "" },
  ],

  wallpapers: [],
  customPages: [],
};
