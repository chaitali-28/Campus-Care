

// ===== REPORT PAGE: "Other" category field =====

const categoryOptions = document.querySelectorAll('input[name="category"]');
const otherField = document.getElementById("other-field");
const otherInput = document.getElementById("other-category");

categoryOptions.forEach((option) => {

    option.addEventListener("change", () => {

        if (option.value === "other") {

            otherField.classList.add("show");
            otherInput.required = true;
            otherInput.focus();

        } else {

            otherField.classList.remove("show");
            otherInput.required = false;
            otherInput.value = "";

        }

    });

});







// Add this inside your form submit handler in report-issue.html
function saveIssueReport(title, category, location, description) {
  const existingReports = JSON.parse(localStorage.getItem("campusReports")) || [];

  const newReport = {
    id: "CP-" + Math.floor(1000 + Math.random() * 9000),
    title: title,
    category: category,
    location: location || "Main Campus",
    description: description,
    status: "Pending", // Default status
    date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
  };

  existingReports.unshift(newReport); // Add newest at the top
  localStorage.setItem("campusReports", JSON.stringify(existingReports));

  // Redirect to My Reports page after submitting
  window.location.href = "my-reports.html";
}








function toggleProfileMenu() {
    const dropdown = document.getElementById("profileDropdown");

    if (!dropdown) {
        console.error("Profile dropdown not found!");
        return;
    }

    dropdown.classList.toggle("show");
}

// Close dropdown when clicking outside
document.addEventListener("click", function(event) {
    const profileWrapper = document.querySelector(".profile-wrapper");
    const dropdown = document.getElementById("profileDropdown");

    if (!profileWrapper || !dropdown) return;

    if (!profileWrapper.contains(event.target)) {
        dropdown.classList.remove("show");
    }
});

// Close dropdown using Escape key
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        document.getElementById("profileDropdown")
            ?.classList.remove("show");
    }
});