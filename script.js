



// /* =====================================================
//    FEATURES SECTION SCROLL ANIMATION
//    ===================================================== */

// const featuresSection = document.querySelector(".scroll-reveal");

// if (featuresSection) {
//   const observer = new IntersectionObserver((entries) => {
//     entries.forEach((entry) => {
//       if (entry.isIntersecting) {
//         setTimeout(() => {
//           entry.target.classList.add("show");
//         }, 1000);

//         observer.unobserve(entry.target);
//       }
//     });
//   });

//   observer.observe(featuresSection);
// }

// /* =====================================================
//    HOW IT WORKS SECTION SCROLL ANIMATION
//    ===================================================== */

// const howSection = document.querySelector(".how-it-works");
// const howItems = document.querySelectorAll(".how-it-works .scroll-item");

// if (howSection) {
//   const howObserver = new IntersectionObserver((entries) => {
//     entries.forEach((entry) => {
//       if (entry.isIntersecting) {
//         setTimeout(() => {
//           howItems.forEach((item, index) => {
//             setTimeout(() => {
//               item.classList.add("show");
//             }, index * 250);
//           });
//         }, 1000);

//         howObserver.unobserve(entry.target);
//       }
//     });
//   });

//   howObserver.observe(howSection);
// }

// /* =====================================================
//    CAMPUSPULSE AT A GLANCE SCROLL ANIMATION
//    ===================================================== */

// const statsSection = document.querySelector(".campus-stats");
// const statsHeading = document.querySelector(".campus-stats .scroll-stat");
// const statCards = document.querySelectorAll(".campus-stats .scroll-stat-card");

// if (statsSection) {
//   const statsObserver = new IntersectionObserver((entries) => {
//     entries.forEach((entry) => {
//       if (entry.isIntersecting) {
//         setTimeout(() => {
//           if (statsHeading) {
//             statsHeading.classList.add("show");
//           }

//           statCards.forEach((card, index) => {
//             setTimeout(() => {
//               card.classList.add("show");
//             }, index * 250);
//           });
//         }, 1000);

//         statsObserver.unobserve(entry.target);
//       }
//     });
//   });

//   statsObserver.observe(statsSection);
// }

// /* =====================================================
//    IMPACT SECTION SCROLL ANIMATION & HELP MODAL WIRING
//    ===================================================== */

// function openHelpModal(event) {
//   if (event) {
//     event.preventDefault();
//   }

//   const modal = document.getElementById("helpModal");
//   if (modal) {
//     modal.classList.add("active");
//     document.body.style.overflow = "hidden";
//   }
// }

// function closeHelpModal() {
//   const modal = document.getElementById("helpModal");
//   if (modal) {
//     modal.classList.remove("active");
//     document.body.style.overflow = "";
//   }
// }

// function handleHelpBackdrop(event) {
//   if (event.target && event.target.id === "helpModal") {
//     closeHelpModal();
//   }
// }

// function bindGetHelpTriggers() {
//   const triggers = document.querySelectorAll(
//     "#getHelpBtn, .nav-cta-btn, [data-open-help], a[href='#help']"
//   );

//   triggers.forEach((el) => {
//     const label = (el.textContent || "").trim().toLowerCase();
//     if (
//       el.id === "getHelpBtn" ||
//       el.hasAttribute("data-open-help") ||
//       el.getAttribute("href") === "#help" ||
//       label.includes("get help")
//     ) {
//       el.addEventListener("click", openHelpModal);
//     }
//   });
// }

// document.addEventListener("DOMContentLoaded", () => {
//   bindGetHelpTriggers();

//   const impactSection = document.querySelector(".impact-section");
//   const impactItems = document.querySelectorAll(".impact-section .impact-reveal");

//   if (!impactSection || impactItems.length === 0) {
//     return;
//   }

//   impactItems.forEach((item) => {
//     item.classList.remove("is-visible");
//   });

//   const observer = new IntersectionObserver(
//     (entries) => {
//       entries.forEach((entry) => {
//         if (entry.isIntersecting) {
//           impactItems.forEach((item, index) => {
//             setTimeout(() => {
//               item.classList.add("is-visible");
//             }, index * 250);
//           });

//           observer.unobserve(impactSection);
//         }
//       });
//     },
//     {
//       threshold: 0.15
//     }
//   );

//   observer.observe(impactSection);
// });

// document.addEventListener("keydown", (event) => {
//   if (event.key === "Escape") {
//     closeHelpModal();
//   }
// });



// // ===== Phone Lock Screen (How It Works) =====
// const phoneWrap = document.getElementById("phoneWrap");
// const notifList = document.getElementById("notifList");
// const confetti = document.getElementById("confetti");

// const notifications = [
//     { icon: "📝", title: "Report submitted",         text: "Broken fan, Room 204" },
//     { icon: "📋", title: "Verified by campus team",  text: "Details checked and sent to maintenance" },
//     { icon: "🔍", title: "Technician assigned",      text: "Work is in progress on your report" },
//     { icon: "✅", title: "Issue resolved",           text: "Fixed! Thanks for helping the campus" }
// ];

// const confettiColors = ["#d63384", "#ff6fae", "#ffb3d6", "#ffffff", "#ffd1e8"];

// let phoneStarted = false;


// const sideSteps = document.querySelectorAll(".side-step");

// function updateSteps(activeIndex) {
//     sideSteps.forEach(step => {
//         const n = Number(step.dataset.step);
//         step.classList.toggle("done", n <= activeIndex);
//         step.classList.toggle("current", n === activeIndex);
//     });
// }

// function wait(ms) {
//     return new Promise(resolve => setTimeout(resolve, ms));
// }

// function addNotification(data, isLast) {
//     const notif = document.createElement("div");
//     notif.className = "notif" + (isLast ? " resolved" : "");
//     notif.innerHTML =
//         '<div class="notif-icon">' + data.icon + '</div>' +
//         '<div class="notif-text"><strong>' + data.title + '</strong><span>' + data.text + '</span></div>' +
//         '<div class="notif-time">now</div>';

//     // newest notification goes on top, like a real phone
//     notifList.prepend(notif);
// }

// function burstConfetti() {
//     for (let i = 0; i < 28; i++) {
//         const piece = document.createElement("span");
//         piece.style.left = Math.random() * 100 + "%";
//         piece.style.background = confettiColors[Math.floor(Math.random() * confettiColors.length)];
//         piece.style.animationDelay = Math.random() * 0.4 + "s";
//         confetti.appendChild(piece);
//     }
//     setTimeout(() => { confetti.innerHTML = ""; }, 2500);
// }

// async function playPhone() {
//     while (true) {
//         notifList.innerHTML = "";
//         updateSteps(-1);                       // NEW: reset the labels
//         await wait(800);

//         for (let i = 0; i < notifications.length; i++) {
//             const isLast = i === notifications.length - 1;
//             addNotification(notifications[i], isLast);
//             updateSteps(i);                    // NEW: light up the label
//             if (isLast) burstConfetti();
//             await wait(1700);
//         }

//         await wait(2500);
//     }
// }

// if (phoneWrap) {
//     const phoneObserver = new IntersectionObserver((entries) => {
//         if (entries[0].isIntersecting && !phoneStarted) {
//             phoneStarted = true;
//             playPhone();
//         }
//     }, { threshold: 0.3 });

//     phoneObserver.observe(phoneWrap);
// }




// // ===== Real time and date on the phone =====
// const lockTime = document.getElementById("lockTime");
// const lockDate = document.getElementById("lockDate");

// function updateLockClock() {
//     if (!lockTime || !lockDate) return;

//     const now = new Date();

//     // time like a phone: 9:05 (12 hour format, no AM/PM)
//     let hours = now.getHours() % 12;
//     if (hours === 0) hours = 12;
//     const minutes = String(now.getMinutes()).padStart(2, "0");
//     lockTime.textContent = hours + ":" + minutes;

//     // date like: Sunday, 6 December
//     lockDate.textContent = now.toLocaleDateString("en-IN", {
//         weekday: "long",
//         day: "numeric",
//         month: "long"
//     });
// }

// updateLockClock();
// setInterval(updateLockClock, 1000);





// // ===== Glance Rings and Count Up =====
// const glanceGrid = document.querySelector(".glance-grid");

// function countUp(element) {
//     const target = Number(element.dataset.target);
//     const duration = 1800;
//     const startTime = performance.now();

//     function tick(now) {
//         const progress = Math.min((now - startTime) / duration, 1);
//         const eased = 1 - Math.pow(1 - progress, 3);    // fast start, slow finish
//         element.textContent = Math.round(target * eased);

//         if (progress < 1) {
//             requestAnimationFrame(tick);
//         }
//     }

//     requestAnimationFrame(tick);
// }

// function playGlance() {
//     const circumference = 339.3;
//     const counts = document.querySelectorAll(".count");

//     // the biggest number becomes a full ring
//     const targets = Array.from(counts).map(c => Number(c.dataset.target));
//     const maxValue = Math.max(...targets);

//     document.querySelectorAll(".ring-fill").forEach(circle => {
//         const card = circle.closest(".glance-card");
//         const value = Number(card.querySelector(".count").dataset.target);
//         const fraction = value / maxValue;                  // 120 = 1, 85 = 0.71, 40 = 0.33
//         circle.style.strokeDashoffset = circumference * (1 - fraction);
//     });

//     counts.forEach(countUp);
// }
// if (glanceGrid) {
//     const glanceObserver = new IntersectionObserver((entries) => {
//         if (entries[0].isIntersecting) {
//             playGlance();
//             glanceObserver.disconnect();    // play only once
//         }
//     }, { threshold: 0.4 });

//     glanceObserver.observe(glanceGrid);
// }





// // ===== Orbit Wheel =====
// const orbitStage = document.querySelector(".orbit-stage");
// const orbitItems = document.querySelectorAll(".orbit-item");

// let orbitAngle = 0;
// let orbitPaused = false;

// // pause the spinning while the mouse is on a category
// orbitItems.forEach(item => {
//     item.addEventListener("mouseenter", () => { orbitPaused = true; });
//     item.addEventListener("mouseleave", () => { orbitPaused = false; });
// });

// function spinOrbit() {
//     if (window.innerWidth > 800) {

//         if (!orbitPaused && !orbitLocked)  {
//             orbitAngle += 0.12;
//         }

//         const radius = orbitStage.offsetWidth / 2 - 70;
//         const gap = 360 / orbitItems.length;

//         orbitItems.forEach((item, i) => {
//             const degrees = orbitAngle + i * gap - 90;
//             const radians = degrees * Math.PI / 180;
//             const x = Math.cos(radians) * radius;
//             const y = Math.sin(radians) * radius;
//             item.style.transform = "translate(" + x + "px, " + y + "px)";
//         });

//     } else {
//         // mobile: let the CSS grid handle the layout
//         orbitItems.forEach(item => { item.style.transform = ""; });
//     }

//     requestAnimationFrame(spinOrbit);
// }

// if (orbitStage) {
//     spinOrbit();
// }







// // ===== Orbit Info Card =====
// const orbitInfo = document.getElementById("orbitInfo");
// const orbitInfoIcon = document.getElementById("orbitInfoIcon");
// const orbitInfoTitle = document.getElementById("orbitInfoTitle");
// const orbitInfoDesc = document.getElementById("orbitInfoDesc");
// const orbitInfoIssues = document.getElementById("orbitInfoIssues");
// const orbitInfoBtn = document.getElementById("orbitInfoBtn");
// const orbitInfoClose = document.getElementById("orbitInfoClose");

// function closeOrbitInfo() {
//     orbitLocked = false;
//     orbitInfo.classList.remove("show");
//     orbitStage.classList.remove("has-info");
//     orbitItems.forEach(item => item.classList.remove("selected"));
// }

// function openOrbitInfo(item) {
//     const category = item.dataset.category;

//     // common issues: take the first 3 chips from your Quick-Pick Panel
//     const group = document.querySelector('.quick-group[data-category="' + category + '"]');
//     let issuesText = "";

//     if (group) {
//         const chips = Array.from(group.querySelectorAll(".quick-chip:not(.quick-chip-other)"))
//             .slice(0, 3)
//             .map(chip => chip.textContent);
//         issuesText = "Common: " + chips.join(", ");
//     }

//     orbitInfoIcon.textContent = item.querySelector(".orbit-icon").textContent;
//     orbitInfoTitle.textContent = item.querySelector(".orbit-label").textContent;
//     orbitInfoDesc.textContent = item.dataset.desc;
//     orbitInfoIssues.textContent = issuesText;
//     orbitInfoBtn.href = item.getAttribute("href");

//     orbitItems.forEach(other => other.classList.remove("selected"));
//     item.classList.add("selected");

//     orbitLocked = true;
//     orbitStage.classList.add("has-info");
//     orbitInfo.classList.add("show");
// }

// if (orbitStage && orbitInfo) {

//     orbitItems.forEach(item => {
//         item.addEventListener("click", (event) => {
//             if (window.innerWidth <= 800) return;     // mobile: normal link

//             event.preventDefault();                   // stop going to the report page

//             if (item.classList.contains("selected")) {
//                 closeOrbitInfo();                     // click again to close
//             } else {
//                 openOrbitInfo(item);
//             }
//         });
//     });

//     orbitInfoClose.addEventListener("click", closeOrbitInfo);

//     // click on empty space inside the wheel closes the card
//     orbitStage.addEventListener("click", (event) => {
//         if (!event.target.closest(".orbit-item") && !event.target.closest(".orbit-info")) {
//             closeOrbitInfo();
//         }
//     });

//     // Esc key closes the card
//     document.addEventListener("keydown", (event) => {
//         if (event.key === "Escape") closeOrbitInfo();
//     });
// }


/* =====================================================
   FEATURES SECTION SCROLL ANIMATION
   ===================================================== */

const featuresSection = document.querySelector(".scroll-reveal");

if (featuresSection) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add("show");
        }, 1000);

        observer.unobserve(entry.target);
      }
    });
  });

  observer.observe(featuresSection);
}

/* =====================================================
   HOW IT WORKS SECTION SCROLL ANIMATION
   ===================================================== */

const howSection = document.querySelector(".how-it-works");
const howItems = document.querySelectorAll(".how-it-works .scroll-item");

if (howSection) {
  const howObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          howItems.forEach((item, index) => {
            setTimeout(() => {
              item.classList.add("show");
            }, index * 250);
          });
        }, 1000);

        howObserver.unobserve(entry.target);
      }
    });
  });

  howObserver.observe(howSection);
}

/* =====================================================
   CAMPUSPULSE AT A GLANCE SCROLL ANIMATION
   ===================================================== */

const statsSection = document.querySelector(".campus-stats");
const statsHeading = document.querySelector(".campus-stats .scroll-stat");
const statCards = document.querySelectorAll(".campus-stats .scroll-stat-card");

if (statsSection) {
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          if (statsHeading) {
            statsHeading.classList.add("show");
          }

          statCards.forEach((card, index) => {
            setTimeout(() => {
              card.classList.add("show");
            }, index * 250);
          });
        }, 1000);

        statsObserver.unobserve(entry.target);
      }
    });
  });

  statsObserver.observe(statsSection);
}

/* =====================================================
   IMPACT SECTION SCROLL ANIMATION & HELP MODAL WIRING
   ===================================================== */

function openHelpModal(event) {
  if (event) {
    event.preventDefault();
  }

  const modal = document.getElementById("helpModal");
  if (modal) {
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
  }
}

function closeHelpModal() {
  const modal = document.getElementById("helpModal");
  if (modal) {
    modal.classList.remove("active");
    document.body.style.overflow = "";
  }
}

function handleHelpBackdrop(event) {
  if (event.target && event.target.id === "helpModal") {
    closeHelpModal();
  }
}

function bindGetHelpTriggers() {
  const triggers = document.querySelectorAll(
    "#getHelpBtn, .nav-cta-btn, [data-open-help], a[href='#help']"
  );

  triggers.forEach((el) => {
    const label = (el.textContent || "").trim().toLowerCase();
    if (
      el.id === "getHelpBtn" ||
      el.hasAttribute("data-open-help") ||
      el.getAttribute("href") === "#help" ||
      label.includes("get help")
    ) {
      el.addEventListener("click", openHelpModal);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  bindGetHelpTriggers();

  const impactSection = document.querySelector(".impact-section");
  const impactItems = document.querySelectorAll(".impact-section .impact-reveal");

  if (!impactSection || impactItems.length === 0) {
    return;
  }

  impactItems.forEach((item) => {
    item.classList.remove("is-visible");
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          impactItems.forEach((item, index) => {
            setTimeout(() => {
              item.classList.add("is-visible");
            }, index * 250);
          });

          observer.unobserve(impactSection);
        }
      });
    },
    {
      threshold: 0.15
    }
  );

  observer.observe(impactSection);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeHelpModal();
  }
});



// ===== Phone Lock Screen (How It Works) =====
const phoneWrap = document.getElementById("phoneWrap");
const notifList = document.getElementById("notifList");
const confetti = document.getElementById("confetti");

const notifications = [
    { icon: "📝", title: "Report submitted",         text: "Broken fan, Room 204" },
    { icon: "📋", title: "Verified by campus team",  text: "Details checked and sent to maintenance" },
    { icon: "🔍", title: "Technician assigned",      text: "Work is in progress on your report" },
    { icon: "✅", title: "Issue resolved",           text: "Fixed! Thanks for helping the campus" }
];

const confettiColors = ["#d63384", "#ff6fae", "#ffb3d6", "#ffffff", "#ffd1e8"];

let phoneStarted = false;


const sideSteps = document.querySelectorAll(".side-step");

function updateSteps(activeIndex) {
    sideSteps.forEach(step => {
        const n = Number(step.dataset.step);
        step.classList.toggle("done", n <= activeIndex);
        step.classList.toggle("current", n === activeIndex);
    });
}

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function addNotification(data, isLast) {
    const notif = document.createElement("div");
    notif.className = "notif" + (isLast ? " resolved" : "");
    notif.innerHTML =
        '<div class="notif-icon">' + data.icon + '</div>' +
        '<div class="notif-text"><strong>' + data.title + '</strong><span>' + data.text + '</span></div>' +
        '<div class="notif-time">now</div>';

    // newest notification goes on top, like a real phone
    notifList.prepend(notif);
}

function burstConfetti() {
    for (let i = 0; i < 28; i++) {
        const piece = document.createElement("span");
        piece.style.left = Math.random() * 100 + "%";
        piece.style.background = confettiColors[Math.floor(Math.random() * confettiColors.length)];
        piece.style.animationDelay = Math.random() * 0.4 + "s";
        confetti.appendChild(piece);
    }
    setTimeout(() => { confetti.innerHTML = ""; }, 2500);
}

async function playPhone() {
    while (true) {
        notifList.innerHTML = "";
        updateSteps(-1);                       // reset the labels
        await wait(800);

        for (let i = 0; i < notifications.length; i++) {
            const isLast = i === notifications.length - 1;
            addNotification(notifications[i], isLast);
            updateSteps(i);                    // light up the label
            if (isLast) burstConfetti();
            await wait(1700);
        }

        await wait(2500);
    }
}

if (phoneWrap) {
    const phoneObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !phoneStarted) {
            phoneStarted = true;
            playPhone();
        }
    }, { threshold: 0.3 });

    phoneObserver.observe(phoneWrap);
}




// ===== Real time and date on the phone =====
const lockTime = document.getElementById("lockTime");
const lockDate = document.getElementById("lockDate");

function updateLockClock() {
    if (!lockTime || !lockDate) return;

    const now = new Date();

    // time like a phone: 9:05 (12 hour format, no AM/PM)
    let hours = now.getHours() % 12;
    if (hours === 0) hours = 12;
    const minutes = String(now.getMinutes()).padStart(2, "0");
    lockTime.textContent = hours + ":" + minutes;

    // date like: Sunday, 6 December
    lockDate.textContent = now.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long"
    });
}

updateLockClock();
setInterval(updateLockClock, 1000);





// ===== Glance Rings and Count Up =====
const glanceGrid = document.querySelector(".glance-grid");

function countUp(element) {
    const target = Number(element.dataset.target);
    const duration = 1800;
    const startTime = performance.now();

    function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);    // fast start, slow finish
        element.textContent = Math.round(target * eased);

        if (progress < 1) {
            requestAnimationFrame(tick);
        }
    }

    requestAnimationFrame(tick);
}

function playGlance() {
    const circumference = 339.3;
    const counts = document.querySelectorAll(".count");

    // the biggest number becomes a full ring
    const targets = Array.from(counts).map(c => Number(c.dataset.target));
    const maxValue = Math.max(...targets);

    document.querySelectorAll(".ring-fill").forEach(circle => {
        const card = circle.closest(".glance-card");
        const value = Number(card.querySelector(".count").dataset.target);
        const fraction = value / maxValue;                  // 120 = 1, 85 = 0.71, 40 = 0.33
        circle.style.strokeDashoffset = circumference * (1 - fraction);
    });

    counts.forEach(countUp);
}

if (glanceGrid) {
    const glanceObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            playGlance();
            glanceObserver.disconnect();    // play only once
        }
    }, { threshold: 0.4 });

    glanceObserver.observe(glanceGrid);
}





// ===== Orbit Wheel =====
const orbitStage = document.querySelector(".orbit-stage");
const orbitItems = document.querySelectorAll(".orbit-item");

let orbitAngle = 0;
let orbitPaused = false;
let orbitLocked = false;        // FIX: this line was missing

// pause the spinning while the mouse is on a category
orbitItems.forEach(item => {
    item.addEventListener("mouseenter", () => { orbitPaused = true; });
    item.addEventListener("mouseleave", () => { orbitPaused = false; });
});

function spinOrbit() {
    if (window.innerWidth > 800) {

        if (!orbitPaused && !orbitLocked) {
            orbitAngle += 0.12;
        }

        const radius = orbitStage.offsetWidth / 2 - 70;
        const gap = 360 / orbitItems.length;

        orbitItems.forEach((item, i) => {
            const degrees = orbitAngle + i * gap - 90;
            const radians = degrees * Math.PI / 180;
            const x = Math.cos(radians) * radius;
            const y = Math.sin(radians) * radius;
            item.style.transform = "translate(" + x + "px, " + y + "px)";
        });

    } else {
        // mobile: let the CSS grid handle the layout
        orbitItems.forEach(item => { item.style.transform = ""; });
    }

    requestAnimationFrame(spinOrbit);
}

if (orbitStage) {
    spinOrbit();
}







// ===== Orbit Info Card =====
const orbitInfo = document.getElementById("orbitInfo");
const orbitInfoIcon = document.getElementById("orbitInfoIcon");
const orbitInfoTitle = document.getElementById("orbitInfoTitle");
const orbitInfoDesc = document.getElementById("orbitInfoDesc");
const orbitInfoIssues = document.getElementById("orbitInfoIssues");
const orbitInfoBtn = document.getElementById("orbitInfoBtn");
const orbitInfoClose = document.getElementById("orbitInfoClose");

function closeOrbitInfo() {
    orbitLocked = false;
    orbitInfo.classList.remove("show");
    orbitStage.classList.remove("has-info");
    orbitItems.forEach(item => item.classList.remove("selected"));
}

function openOrbitInfo(item) {
    const category = item.dataset.category;

    // common issues: take the first 3 chips from your Quick-Pick Panel
    const group = document.querySelector('.quick-group[data-category="' + category + '"]');
    let issuesText = "";

    if (group) {
        const chips = Array.from(group.querySelectorAll(".quick-chip:not(.quick-chip-other)"))
            .slice(0, 3)
            .map(chip => chip.textContent);
        issuesText = "Common: " + chips.join(", ");
    }

    orbitInfoIcon.textContent = item.querySelector(".orbit-icon").textContent;
    orbitInfoTitle.textContent = item.querySelector(".orbit-label").textContent;
    orbitInfoDesc.textContent = item.dataset.desc;
    orbitInfoIssues.textContent = issuesText;
    orbitInfoBtn.href = item.getAttribute("href");

    orbitItems.forEach(other => other.classList.remove("selected"));
    item.classList.add("selected");

    orbitLocked = true;
    orbitStage.classList.add("has-info");
    orbitInfo.classList.add("show");
}

if (orbitStage && orbitInfo) {

    orbitItems.forEach(item => {
        item.addEventListener("click", (event) => {
            if (window.innerWidth <= 800) return;     // mobile: normal link

            event.preventDefault();                   // stop going to the report page

            if (item.classList.contains("selected")) {
                closeOrbitInfo();                     // click again to close
            } else {
                openOrbitInfo(item);
            }
        });
    });

    orbitInfoClose.addEventListener("click", closeOrbitInfo);

    // click on empty space inside the wheel closes the card
    orbitStage.addEventListener("click", (event) => {
        if (!event.target.closest(".orbit-item") && !event.target.closest(".orbit-info")) {
            closeOrbitInfo();
        }
    });

    // Esc key closes the card
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeOrbitInfo();
    });
}