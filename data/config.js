/* Organizer settings: edit these values without changing the app logic. */
const MINI_GAME_URL = "https://replace-me.com";

const PARTICIPANTS = [
  "Ken",
  "Matthew",
  "Patrick",
  "Zoe",
  "Connie",
  "Kenny",
  "Shirley"
];

const PRIZES = [
  {
    name: "Grand Prize",
    image: "assets/prizes/grand-prize.png"
  }
];

// Expose one stable namespace for the app while keeping the requested constants easy to edit.
window.APP_CONFIG = { MINI_GAME_URL, PARTICIPANTS, PRIZES };
