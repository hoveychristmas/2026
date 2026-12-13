
// =====================================
// PERSONALIZED CHRISTMAS SETTINGS
// =====================================

const christmasConfig = {
  recipientName: "Luna",
  senderName: "Daddie",
  christmasYear: "2026",
  photo: "images/recipient.jpeg",

  // Automatically use the recipient's GitHub folder
  githubApi:
    `https://api.github.com/repos/hoveychristmas/2026/contents/${encodeURIComponent("Luna")}/videos`
};


// =====================================
// PERSONALIZED VIDEO MESSAGES
// =====================================

const videoMessages = {
  "2026-santa.mp4":
    `Merry Christmas, ${christmasConfig.recipientName}! 🎅❤️`,

  "2026-memory.mp4":
    `A special Christmas memory for you, ${christmasConfig.recipientName}! ❤️`,

  "2026-laugh.mp4":
    `Hope this brings a smile, ${christmasConfig.recipientName}! 😄❤️`,

  "2026-love.mp4":
    `Sending you lots of love, ${christmasConfig.recipientName}! ❤️`
};

function getVideoMessage(filename) {
  return videoMessages[filename.toLowerCase()] ||
    `Merry Christmas, ${christmasConfig.recipientName}! ❤️`;
}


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

    // Santa must always be first
    const santa = mp4Files.find(file =>
      file.name.toLowerCase() === "2026-santa.mp4"
    );

    if (!santa) {
      throw new Error("Santa video not found");
    }

    const otherVideos = mp4Files
      .filter(file => file !== santa)
      .sort((a, b) => a.name.localeCompare(b.name));

    const allFiles = [santa, ...otherVideos];

    videos = allFiles.map(file => ({
      name: file.name,
      file:
        `videos/${encodeURIComponent(file.name)}` +
        `?v=${encodeURIComponent(file.sha)}`,
      message: getVideoMessage(file.name)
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
      name: name,
      file: `videos/${name}`,
      message: getVideoMessage(name)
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
  videoMessage.textContent = "";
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
      videos.map((video, index) => index)
        .filter(index => index !== 0)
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

  // Show personalized message
  if (videoMessage) {
    videoMessage.textContent = selectedVideo.message;
    videoMessage.classList.add("active");
  }

  // Hide opening photograph
  videoPlaceholder.style.display = "none";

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
