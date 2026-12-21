// One shared player, so the song keeps playing while she moves between pages
const SONGS = ["lofi1", "lofi2", "lofi3", "lofi4", "song1", "song2"];
let audio;
let i = Math.floor(Math.random() * SONGS.length);

export function startMusic() {
  if (!audio) {
    audio = new Audio(`/songs/${SONGS[i]}.mp3`);
    audio.onended = () => {
      i = (i + 1) % SONGS.length;
      audio.src = `/songs/${SONGS[i]}.mp3`;
      audio.play().catch(() => {});
    };
  }
  return audio.paused ? audio.play() : Promise.resolve();
}

export function stopMusic() {
  if (audio) audio.pause();
}
