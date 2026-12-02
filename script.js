// const featuresSection = document.querySelector(".scroll-reveal");

// const observer = new IntersectionObserver((entries) => {

//     entries.forEach((entry) => {

//         if (entry.isIntersecting) {

//             setTimeout(() => {

//                 entry.target.classList.add("show");

//             }, 1000);

//             observer.unobserve(entry.target);
//         }

//     });

// });

// observer.observe(featuresSection);


// /* =====================================================
//    HOW IT WORKS SECTION SCROLL ANIMATION
//    ===================================================== */

// const howSection = document.querySelector(".how-it-works");

// const howItems = document.querySelectorAll(
//     ".how-it-works .scroll-item"
// );

// const howObserver = new IntersectionObserver((entries) => {

//     entries.forEach((entry) => {

//         if (entry.isIntersecting) {

//             // Wait for 1 second
//             setTimeout(() => {

//                 // Show elements one by one
//                 howItems.forEach((item, index) => {

//                     setTimeout(() => {

//                         item.classList.add("show");

//                     }, index * 250);

//                 });

//             }, 1000);

//             // Stop observing after animation starts
//             howObserver.unobserve(entry.target);
//         }

//     });

// });


// if (howSection) {
//     howObserver.observe(howSection);
// }

// /* =====================================================
// CAMPUSPULSE AT A GLANCE SCROLL ANIMATION
// ===================================================== */

// const statsSection = document.querySelector(".campus-stats");

// const statsHeading = document.querySelector(
// ".campus-stats .scroll-stat"
// );

// const statCards = document.querySelectorAll(
// ".campus-stats .scroll-stat-card"
// );

// const statsObserver = new IntersectionObserver((entries) => {

// entries.forEach((entry) => {

//     if (entry.isIntersecting) {

//         // Wait for 1 second
//         setTimeout(() => {

//             // Show heading
//             statsHeading.classList.add("show");

//             // Show stat cards one by one
//             statCards.forEach((card, index) => {

//                 setTimeout(() => {

//                     card.classList.add("show");

//                 }, index * 250);

//             });

//         }, 1000);

//         // Stop observing after animation starts
//         statsObserver.unobserve(entry.target);
//     }

// });


// });

// if (statsSection) {
// statsObserver.observe(statsSection);
// }





// document.addEventListener("DOMContentLoaded", () => {
//   const impactSection = document.querySelector(".impact-section");
//   const impactItems = document.querySelectorAll(
//     ".impact-section .impact-reveal"
//   );

//   if (!impactSection || impactItems.length === 0) {
//     console.warn("Impact section or animated elements not found.");
//     return;
//   }

//   // Start with all elements hidden
//   impactItems.forEach((item) => {
//     item.classList.remove("is-visible");
//   });

//   // Reveal elements one by one when the section enters view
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









// function openHelpModal() {
//   const modal = document.getElementById("helpModal");
//   if (modal) {
//     modal.classList.add("active");
//   }
// }

// function closeHelpModal() {
//   const modal = document.getElementById("helpModal");
//   if (modal) {
//     modal.classList.remove("active");
//   }
// }

// function handleHelpBackdrop(event) {
//   if (event.target && event.target.id === "helpModal") {
//     closeHelpModal();
//   }
// }

// document.addEventListener("keydown", event => {
//   if (event.key === "Escape") {
//     closeHelpModal();
//   }
// });


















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