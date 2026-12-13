
// =====================================
// PERSONALIZED CHRISTMAS SETTINGS
// =====================================

const christmasConfig = {
  recipientName: "Luna",
  senderName: "Dadders",
  christmasYear: "2026",
  photo: "images/luna.jpeg",

  // GitHub video folder
  githubApi:
    "https://api.github.com/repos/hoveychristmas/2026/contents/Luna/videos"
};

// =====================================
// PAGE PERSONALIZATION
// =====================================

document.title =
  `Hovey Homemade Christmas ${christmasConfig.christmasYear}`;

const greeting = document.getElementById("christmas-greeting");
if (greeting) {
  greeting.textContent =
    `Merry Christmas, ${christmasConfig.recipientName}! ❤️`;
}

const signature = document.getElementById("made-with-love");
if (signature) {
  signature.textContent =
    `Made with love by ${christmasConfig.senderName}`;
}

const yearDisplay = document.getElementById("christmas-year");
if (yearDisplay) {
  yearDisplay.textContent =
    `Christmas ${christmasConfig.christmasYear}`;
}

const recipientPhoto =
  document.getElementById("recipient-photo");

if (recipientPhoto) {
  recipientPhoto.src = christmasConfig.photo;
  recipientPhoto.alt =
    `${christmasConfig.recipientName}'s Christmas portrait`;
}

// =====================================
// AUTOMATIC VIDEO DISCOVERY
// =====================================

let videos = [];
let firstPlay = true;
let lastVideoIndex = -1;
let shuffleBag = [];
let videoLibraryReady = false;

// Existing videos used if GitHub's API is unavailable
const fallbackVideos = [
  "santa.mp4",
  "sample.mp4",
  "luna2.mp4",
  "luna3.mp4"
];

// =====================================
// VIDEO PLAYER ELEMENTS
// =====================================

const videoPlayer =
  document.getElementById("surprise-video");

const videoPlaceholder =
  document.getElementById("video-placeholder");

const playButton =
  document.getElementById("play-surprise");

const videoMessage =
  document.getElementById("video-message");

// =====================================
// FIND ALL VIDEOS IN GITHUB FOLDER
// =====================================

async function loadVideoLibrary() {

  try {

    const response = await fetch(christmasConfig.githubApi);

    if (!response.ok) {
      throw new Error("Unable to access GitHub video folder");
    }

    const files = await response.json();

    const mp4Files = files.filter(file =>
      file.type === "file" &&
      file.name.toLowerCase().endsWith(".mp4")
    );

    // Santa must always be first in the collection
    const santa = mp4Files.find(file =>
      file.name.toLowerCase() === "santa.mp4"
    );

    if (!santa) {
      throw new Error("Santa video not found");
    }

    // All remaining videos are included automatically
    const otherVideos = mp4Files
      .filter(file => file !== santa)
      .sort((a, b) => a.name.localeCompare(b.name));

    const allFiles = [santa, ...otherVideos];

    videos = allFiles.map(file => ({
      file:
        `videos/${encodeURIComponent(file.name)}` +
        `?v=${encodeURIComponent(file.sha)}`
    }));

    console.log(
      `Christmas video library loaded: ${videos.length} videos`
    );

  } catch (error) {

    console.warn(
      "Automatic video discovery failed. Using fallback list.",
      error
    );

    videos = fallbackVideos.map(name => ({
      file: `videos/${name}`
    }));

  }

  videoLibraryReady = true;

  playButton.disabled = false;
  playButton.textContent = "▶ Play My Christmas Surprise!";

}

// =====================================
// SHUFFLE SYSTEM
// =====================================

function shuffleVideos(array) {

  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {

    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] =
      [shuffled[j], shuffled[i]];

  }

  return shuffled;

}

// Fill shuffle bag with every video
function refillShuffleBag() {
  shuffleBag = shuffleVideos(
    videos.map((video, index) => index)
  );

  // Prevent an immediate repeat between rotations
  if (
    shuffleBag.length > 1 &&
    shuffleBag[shuffleBag.length - 1] === lastVideoIndex
  ) {
    [shuffleBag[0], shuffleBag[shuffleBag.length - 1]] =
      [shuffleBag[shuffleBag.length - 1], shuffleBag[0]];
  }
}

// =====================================
// INITIAL OPENING SCREEN
// =====================================

videoPlayer.classList.remove("active");
videoPlayer.removeAttribute("src");

if (videoMessage) {
  videoMessage.classList.remove("active");
}

videoPlaceholder.style.display = "block";

playButton.disabled = true;
playButton.textContent = "Preparing your Christmas surprises...";

// =====================================
// PLAY NEXT VIDEO
// =====================================

playButton.addEventListener("click", function () {

  if (!videoLibraryReady || videos.length === 0) {
    return;
  }

  let selectedIndex;

if (firstPlay) {
  // Santa always plays first
  selectedIndex = 0;
  firstPlay = false;

  // First rotation includes every video EXCEPT Santa
  shuffleBag = shuffleVideos(
    videos.map((video, index) => index).filter(index => index !== 0)
  );

} else {
  // Start a new rotation only after every video has played
  if (shuffleBag.length === 0) {
    refillShuffleBag();
  }

  selectedIndex = shuffleBag.pop();
}

lastVideoIndex = selectedIndex;

  const selectedVideo = videos[selectedIndex];

  // Load selected video
  videoPlayer.src = selectedVideo.file;
  videoPlayer.controls = true;
  videoPlayer.volume = 0.5;
  videoPlayer.classList.add("active");

  // Hide opening photograph
  videoPlaceholder.style.display = "none";

  // No personalized text overlay
  if (videoMessage) {
    videoMessage.classList.remove("active");
  }

  playButton.textContent = "▶ Play Another Surprise!";

  videoPlayer.load();

  videoPlayer.play().catch(error => {
    console.warn("Video playback could not start:", error);
  });

});

// =====================================
// WHEN VIDEO FINISHES
// =====================================

videoPlayer.addEventListener("ended", function () {

  if (videoMessage) {
    videoMessage.classList.remove("active");
  }

  // Hide video controls when playback ends
  videoPlayer.controls = false;

  // Invite another surprise
  playButton.textContent = "▶ Play Another Surprise!";

});

// =====================================
// START AUTOMATIC VIDEO DISCOVERY
// =====================================

loadVideoLibrary();
