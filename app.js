// ==========================================================================
// CONFIGURACIÓN DE CANCIONES Y LETRAS
// Aquí puedes agregar cuantas canciones y letras te dé la gana.
// Sigue la estructura del objeto de abajo.
// ==========================================================================
const songs = [
  {
    title: "Canción 1",
    artist: "Artista 1",
    cover: "img/1.png",
    audio: "",
    duration: 180,
    lyrics: [
      { time: 0, text: "Letra de Canción 1 - Línea 1" },
      { time: 5, text: "Letra de Canción 1 - Línea 2" },
      { time: 10, text: "Letra de Canción 1 - Línea 3" }
    ]
  },
  {
    title: "Canción 2",
    artist: "Artista 2",
    cover: "img/2.png",
    audio: "",
    duration: 180,
    lyrics: [
      { time: 0, text: "Letra de Canción 2 - Línea 1" },
      { time: 5, text: "Letra de Canción 2 - Línea 2" },
      { time: 10, text: "Letra de Canción 2 - Línea 3" }
    ]
  },
  {
    title: "Canción 3",
    artist: "Artista 3",
    cover: "img/3.png",
    audio: "",
    duration: 180,
    lyrics: [
      { time: 0, text: "Letra de Canción 3 - Línea 1" },
      { time: 5, text: "Letra de Canción 3 - Línea 2" },
      { time: 10, text: "Letra de Canción 3 - Línea 3" }
    ]
  }
];

// ==========================================================================
// ESTADO DE LA APLICACIÓN
// ==========================================================================
let currentSongIndex = 0;
let isPlaying = false;
let currentTime = 0;
let playbackInterval = null;
let isLiked = false;
let isShuffle = false;
let isRepeat = false;

// Elementos del DOM
const playerScreen = document.getElementById("playerScreen");
const lyricsScreen = document.getElementById("lyricsScreen");
const dynamicBg = document.getElementById("dynamicBg");

// Elementos de la pantalla del reproductor
const playerCover = document.getElementById("playerCover");
const playerTitle = document.getElementById("playerTitle");
const playerArtist = document.getElementById("playerArtist");
const playBtn = document.getElementById("playBtn");
const playIconPath = document.getElementById("playIconPath");
const progressBar = document.getElementById("progressBar");
const progressFill = document.getElementById("progressFill");
const timeDisplay = document.getElementById("currentTime");
const totalTimeDisplay = document.getElementById("totalTime");
const likeBtn = document.getElementById("likeBtn");
const heartIcon = likeBtn.querySelector(".heart-icon");
const shuffleBtn = document.getElementById("shuffleBtn");
const repeatBtn = document.getElementById("repeatBtn");

// Elementos de la pantalla de letras
const lyricsTitle = document.getElementById("lyricsTitle");
const lyricsArtist = document.getElementById("lyricsArtist");
const lyricsScrollArea = document.getElementById("lyricsScrollArea");
const lyricsPlayBtn = document.getElementById("lyricsPlayBtn");
const lyricsPlayIconPath = document.getElementById("lyricsPlayIconPath");
const lyricsProgressBar = document.getElementById("lyricsProgressBar");
const lyricsProgressFill = document.getElementById("lyricsProgressFill");
const lyricsTimeDisplay = document.getElementById("lyricsCurrentTime");
const lyricsTotalTimeDisplay = document.getElementById("lyricsTotalTime");
const lyricsShuffleBtn = document.getElementById("lyricsShuffleBtn");
const lyricsRepeatBtn = document.getElementById("lyricsRepeatBtn");

// Botones de navegación
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const lyricsPrevBtn = document.getElementById("lyricsPrevBtn");
const lyricsNextBtn = document.getElementById("lyricsNextBtn");
const lyricsToggleBtn = document.getElementById("lyricsToggleBtn");
const lyricsBackBtn = document.getElementById("lyricsBackBtn");

// Objeto de audio HTML5 real
const audio = document.getElementById("audioElement");

// ==========================================================================
// FUNCIONES DE CONTROL DE MÚSICA
// ==========================================================================

function loadSong(index) {
  currentSongIndex = index;
  const song = songs[currentSongIndex];

  // Actualizar metadata de pantalla reproductor
  playerTitle.textContent = song.title;
  playerArtist.textContent = song.artist;
  playerCover.src = song.cover;
  dynamicBg.style.backgroundImage = `url('${song.cover}')`;

  // Actualizar metadata de pantalla letras
  lyricsTitle.textContent = song.title;
  lyricsArtist.textContent = song.artist;

  // Cargar audio real si existe
  if (song.audio) {
    audio.src = song.audio;
    audio.load();
  } else {
    audio.src = ""; // Limpiar fuente si no hay
  }

  // Reiniciar estado de tiempo
  currentTime = 0;
  updateProgressUI();
  renderLyrics(song.lyrics);
  highlightLyrics(0);

  // Reiniciar el me gusta
  isLiked = false;
  heartIcon.classList.remove("liked");
}

function playSong() {
  isPlaying = true;
  updatePlayButtonUI();

  const song = songs[currentSongIndex];
  if (song.audio) {
    audio.play().catch(err => console.log("La reproducción de audio real falló: ", err));
  }

  // Iniciar timer de simulación
  clearInterval(playbackInterval);
  playbackInterval = setInterval(() => {
    if (song.audio) {
      currentTime = audio.currentTime;
    } else {
      currentTime++;
    }

    const duration = getDuration();
    if (currentTime >= duration) {
      if (isRepeat) {
        seekTo(0);
      } else {
        nextSong();
      }
    } else {
      updateProgressUI();
      highlightLyrics(currentTime);
    }
  }, 1000);
}

function pauseSong() {
  isPlaying = false;
  updatePlayButtonUI();

  const song = songs[currentSongIndex];
  if (song.audio) {
    audio.pause();
  }

  clearInterval(playbackInterval);
}

function togglePlay() {
  if (isPlaying) {
    pauseSong();
  } else {
    playSong();
  }
}

function nextSong() {
  let nextIndex = currentSongIndex + 1;
  if (isShuffle) {
    nextIndex = Math.floor(Math.random() * songs.length);
  } else if (nextIndex >= songs.length) {
    nextIndex = 0;
  }
  loadSong(nextIndex);
  if (isPlaying) {
    playSong();
  }
}

function prevSong() {
  let prevIndex = currentSongIndex - 1;
  if (prevIndex < 0) {
    prevIndex = songs.length - 1;
  }
  loadSong(prevIndex);
  if (isPlaying) {
    playSong();
  }
}

function seekTo(seconds) {
  const song = songs[currentSongIndex];
  currentTime = seconds;
  if (song.audio) {
    audio.currentTime = seconds;
  }
  updateProgressUI();
  highlightLyrics(seconds);
}

function getDuration() {
  const song = songs[currentSongIndex];
  if (song.audio && audio.duration) {
    return audio.duration;
  }
  return song.duration;
}

// Formatear segundos a MM:SS
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// ==========================================================================
// INTERFAZ DE USUARIO (UI)
// ==========================================================================

function updatePlayButtonUI() {
  // SVG Path para Play: "M5 3 19 12 5 21 5 3"
  // SVG Path para Pause: "M6 19h4V5H6v14zm8-14v14h4V5h-4z"
  const playPath = "M5 3 19 12 5 21 5 3";
  const pausePath = "M6 19h4V5H6v14zm8-14v14h4V5h-4z";

  const path = isPlaying ? pausePath : playPath;
  playIconPath.setAttribute("d", path);
  lyricsPlayIconPath.setAttribute("d", path);
}

function updateProgressUI() {
  const duration = getDuration();
  const percentage = (currentTime / duration) * 100;

  // Actualizar sliders y barras
  progressBar.value = percentage;
  lyricsProgressBar.value = percentage;

  progressFill.style.width = `${percentage}%`;
  lyricsProgressFill.style.width = `${percentage}%`;

  // Actualizar textos de tiempo
  timeDisplay.textContent = formatTime(currentTime);
  lyricsTimeDisplay.textContent = formatTime(currentTime);

  totalTimeDisplay.textContent = formatTime(duration);
  lyricsTotalTimeDisplay.textContent = formatTime(duration);
}

// Renderizar la lista de letras
function renderLyrics(lyrics) {
  lyricsScrollArea.innerHTML = "";
  lyrics.forEach((lyric, index) => {
    const lineElement = document.createElement("p");
    lineElement.className = "lyric-line";
    lineElement.textContent = lyric.text;
    lineElement.setAttribute("data-time", lyric.time);
    lineElement.setAttribute("data-index", index);

    // Permitir clic en la línea de letra para adelantar la canción
    lineElement.addEventListener("click", () => {
      seekTo(lyric.time);
    });

    lyricsScrollArea.appendChild(lineElement);
  });
}

// Resaltar la línea activa y deslizar el contenedor
function highlightLyrics(time) {
  const lyricLines = document.querySelectorAll(".lyric-line");
  let activeIndex = -1;

  for (let i = 0; i < lyricLines.length; i++) {
    const lineTime = parseFloat(lyricLines[i].getAttribute("data-time"));
    if (time >= lineTime) {
      activeIndex = i;
    } else {
      break;
    }
  }

  lyricLines.forEach((line, index) => {
    if (index === activeIndex) {
      line.classList.add("active");

      // Centrar el elemento activo en el scroll
      const containerHeight = lyricsScrollArea.clientHeight;
      const lineTop = line.offsetTop;
      const lineHeight = line.clientHeight;
      lyricsScrollArea.scrollTop = lineTop - (containerHeight / 2) + (lineHeight / 2);
    } else {
      line.classList.remove("active");
    }
  });
}

// ==========================================================================
// MANEJADORES DE EVENTOS
// ==========================================================================

// Control de Flujo tipo Spotify Story/Wrapper
// Portada -> Botón Next -> Letra -> Botón Next -> Siguiente Portada
function goToNextState() {
  const isCurrentlyPlayer = playerScreen.classList.contains("active");

  if (isCurrentlyPlayer) {
    // Portada (Song A) -> Letra (Song A)
    playerScreen.classList.remove("active");
    lyricsScreen.classList.add("active");
    setTimeout(() => {
      highlightLyrics(currentTime);
    }, 100);
  } else {
    // Letra (Song A) -> Portada (Song B)
    nextSong();
    lyricsScreen.classList.remove("active");
    playerScreen.classList.add("active");
  }
}

function goToPrevState() {
  const isCurrentlyPlayer = playerScreen.classList.contains("active");

  if (isCurrentlyPlayer) {
    // Portada (Song B) -> Letra (Song A)
    prevSong();
    playerScreen.classList.remove("active");
    lyricsScreen.classList.add("active");
    setTimeout(() => {
      highlightLyrics(currentTime);
    }, 100);
  } else {
    // Letra (Song A) -> Portada (Song A)
    lyricsScreen.classList.remove("active");
    playerScreen.classList.add("active");
  }
}

// Alternar pantallas directamente con los botones de menú y volver
lyricsToggleBtn.addEventListener("click", () => {
  playerScreen.classList.remove("active");
  lyricsScreen.classList.add("active");
  setTimeout(() => highlightLyrics(currentTime), 100);
});

lyricsBackBtn.addEventListener("click", () => {
  lyricsScreen.classList.remove("active");
  playerScreen.classList.add("active");
});

// Eventos de Playback
playBtn.addEventListener("click", togglePlay);
lyricsPlayBtn.addEventListener("click", togglePlay);

// Vincular botones next/prev al nuevo flujo de Wrapper/Story
prevBtn.addEventListener("click", goToPrevState);
lyricsPrevBtn.addEventListener("click", goToPrevState);

nextBtn.addEventListener("click", goToNextState);
lyricsNextBtn.addEventListener("click", goToNextState);

// Eventos de interacción con el Slider
function handleSliderInput(e) {
  const percentage = e.target.value;
  const duration = getDuration();
  const targetSeconds = (percentage / 100) * duration;
  seekTo(targetSeconds);
}

progressBar.addEventListener("input", handleSliderInput);
lyricsProgressBar.addEventListener("input", handleSliderInput);

// Corazón / Me Gusta
likeBtn.addEventListener("click", () => {
  isLiked = !isLiked;
  heartIcon.classList.toggle("liked", isLiked);
});

// Botones Shuffle y Repeat
shuffleBtn.addEventListener("click", () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle("active", isShuffle);
  lyricsShuffleBtn.classList.toggle("active", isShuffle);
});

lyricsShuffleBtn.addEventListener("click", () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle("active", isShuffle);
  lyricsShuffleBtn.classList.toggle("active", isShuffle);
});

repeatBtn.addEventListener("click", () => {
  isRepeat = !isRepeat;
  repeatBtn.classList.toggle("active", isRepeat);
  lyricsRepeatBtn.classList.toggle("active", isRepeat);
});

lyricsRepeatBtn.addEventListener("click", () => {
  isRepeat = !isRepeat;
  repeatBtn.classList.toggle("active", isRepeat);
  lyricsRepeatBtn.classList.toggle("active", isRepeat);
});

// Enlace de tiempo con Audio HTML5 si está disponible
audio.addEventListener("timeupdate", () => {
  if (isPlaying) {
    currentTime = audio.currentTime;
    updateProgressUI();
    highlightLyrics(currentTime);
  }
});

// Cargar la primera canción al iniciar
window.addEventListener("DOMContentLoaded", () => {
  loadSong(0);
});
