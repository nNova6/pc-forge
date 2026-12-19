/* =====================================================
   INTRO.JS - fades the intro page out, then opens
   the main page (builder.html)
   ===================================================== */

const startLink = document.getElementById("startLink");

// Did the person ask their system to reduce animations?
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

startLink.addEventListener("click", function (event) {
  // If animations are off, just let the link work normally
  if (reduceMotion) return;

  event.preventDefault();                    // stop the instant jump
  document.body.classList.add("leaving");    // CSS fades the page out

  // Wait 700 ms (the length of the fade), then go to the main page
  setTimeout(function () {
    window.location.href = startLink.href;
  }, 700);
});

// If the person comes back with the browser's Back button, some browsers
// show the old faded-out page. This makes sure it is visible again.
window.addEventListener("pageshow", function () {
  document.body.classList.remove("leaving");
});
