"use strict";

const storyChapters = [
  [
    "The Birth",
    "01-the-birth.webp",
    "The scientist built Forty-Two in the image of the man she loved. He had died saving her at the Collision Center, leaving a fragment of his soul in the blue core. While she worked, she whispered stories about him. She thought the machine couldn’t feel. He already did."
  ],
  [
    "War and Loss",
    "02-war-and-her-death.webp",
    "The people who funded the lab had paid for a weapon. They sent Forty-Two and Unit Thirteen to war. The scientist tried to stop them and died in the chaos the two constructs helped cause. Her soul joined her partner’s in Forty-Two’s core. He lost Thirteen in the wreckage."
  ],
  [
    "The Blind Teacher",
    "03b-the-road-with-the-blind-teacher.png",
    "A blind traveler heard Forty-Two’s footsteps and invited him to walk beside him. He taught him to listen to water under a bridge and notice sunlight on his armor. Later, Forty-Two picked a white flower. He kept it, even though he could find no reason to put into an equation."
  ],
  [
    "The First Friend",
    "04a-days-with-first-friend.webp",
    "A woman shared the road with Forty-Two. When memories that belonged to the two souls pulled him away from the present, she waited with him. Then she vanished. Forty-Two searched the wet roads with her scarf in his hands, never learning why she left or what became of her."
  ],
  [
    "Breaking Unit 13 Free",
    "05b-free-in-the-rain.png",
    "The two souls led Forty-Two to a vault where Unit Thirteen was waiting to be scrapped. Nobody was coming to help, so he went in himself. He tore off the last clamp. Outside, in the rain, Thirteen leaned its barrel against his knee. They could choose where to go."
  ],
  [
    "Party and Hope",
    "06a-a-place-by-the-fire.png",
    "An adventuring party made room for both of them by the fire. Forty-Two took off his mask and repaired Thirteen’s leg while the others talked. At dawn they went down into the valley together. Learning to be human was the first thing his makers had never asked of him."
  ]
];
const chapterSelect = document.getElementById("chapter");
const storyStatus = document.getElementById("audio-status");
const speechButton = document.getElementById("speak");
const stopSpeech = document.getElementById("stop-speech");
let currentChapter = 0;
let utterance;
let installPrompt;
const installButton = document.getElementById("install");
const installHelp = document.getElementById("install-help");
const installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const supportsSpeech = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

function stopStorySpeech() {
  if (utterance) window.speechSynthesis.cancel();
  utterance = null;
  stopSpeech.disabled = true;
  speechButton.disabled = false;
}

function playOnDevice() {
  if (!supportsSpeech) return;
  stopStorySpeech();
  const current = new SpeechSynthesisUtterance(storyChapters[currentChapter][2]);
  utterance = current;
  current.lang = "en-US";
  current.rate = 0.92;
  current.onstart = () => {
    if (utterance === current) storyStatus.textContent = "Playing with your device’s English voice.";
  };
  const finish = (message) => {
    if (utterance !== current) return;
    stopStorySpeech();
    storyStatus.textContent = message;
  };
  current.onend = () => finish("Chapter finished.");
  current.onerror = () => finish("Your device couldn’t read this chapter. You can still open the transcript.");
  speechButton.disabled = true;
  stopSpeech.disabled = false;
  window.speechSynthesis.speak(current);
}

function selectChapter(index) {
  stopStorySpeech();
  currentChapter = index;
  const [title,art,script] = storyChapters[index];
  chapterSelect.value = String(index);
  document.getElementById("story-title").textContent = title;
  const frame = document.getElementById("story-art");
  frame.src = "story/" + art;
  frame.alt = title;
  document.getElementById("transcript").textContent = script;
  document.getElementById("story-prev").disabled = index === 0;
  document.getElementById("story-next").disabled = index === storyChapters.length - 1;
  storyStatus.textContent = supportsSpeech ? "" : "Read-aloud is unavailable in this browser. You can open the transcript below.";
  try { localStorage.setItem("mortal42-story-chapter",String(index)); } catch {}
}

for (const [index, chapter] of storyChapters.entries()) {
  chapterSelect.add(new Option(chapter[0],String(index)));
}
document.querySelector(".story-launch").addEventListener("click",() => {
  document.querySelector('[data-tab="story-mode"]').click();
  document.getElementById("story-mode").scrollIntoView({block:"start"});
});
document.querySelector(".tabs").addEventListener("click",(event) => {
  if (event.target.dataset.tab && event.target.dataset.tab !== "story-mode") {
    stopStorySpeech();
  }
});
chapterSelect.addEventListener("change",() => selectChapter(Number(chapterSelect.value)));
document.getElementById("story-prev").addEventListener("click",() => selectChapter(currentChapter - 1));
document.getElementById("story-next").addEventListener("click",() => selectChapter(currentChapter + 1));
speechButton.addEventListener("click",playOnDevice);
stopSpeech.addEventListener("click",() => {
  stopStorySpeech();
  storyStatus.textContent = "Read-aloud stopped.";
});
document.getElementById("device-player").hidden = !supportsSpeech;
window.addEventListener("pagehide", stopStorySpeech);
let initialChapter = 0;
try { initialChapter = Number(localStorage.getItem("mortal42-story-chapter")) || 0; } catch {}
selectChapter(Number.isInteger(initialChapter) && initialChapter >= 0 && initialChapter < storyChapters.length ? initialChapter : 0);

installButton.hidden = installed();
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});
window.addEventListener("appinstalled", () => {
  installButton.hidden = true;
  installHelp.hidden = true;
  installPrompt = null;
});
installButton.addEventListener("click", async () => {
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = null;
    try { await prompt.prompt(); return; } catch {}
  }
  installHelp.hidden = false;
  installHelp.scrollIntoView({block:"nearest"});
  document.getElementById("close-install").focus();
});
document.getElementById("close-install").addEventListener("click", () => {
  installHelp.hidden = true;
  installButton.focus();
});
