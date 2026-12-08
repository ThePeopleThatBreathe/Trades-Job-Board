document.getElementById("form").onsubmit = () => {
  let isFormValid = true;

  // Reset all errors
  resetAllErrors();

  const jobTitle = document.querySelector("#job-title");
  const companyName = document.querySelector("#company-name");
  const tradeArea = document.querySelector("#trade-area");
  const location = document.querySelector("#location");
  const workingHours = document.getElementsByName("working-hours");
  const postedDate = document.querySelector("#post-date");
  const expirDate = document.querySelector("#expiration-date");
  const applicationUrl = document.querySelector("#application-url");

  const errApplicationUrl = document.querySelector("#err-application-url");
  const errExpirationDate = document.querySelector("#err-expiration-date");

  // An url must start with one of these
  const validUrlProtocol = ["https://", "http://"];

  // If job title is empty
  if (jobTitle.value.trim() === "") {
    document.querySelector("#err-job-title").style.display = "block";
    isFormValid = false;
  }

  // If company name is empty
  if (companyName.value.trim() === "") {
    document.querySelector("#err-company-name").style.display = "block";
    isFormValid = false;
  }

  // If trade area is empty
  if (tradeArea.value === "") {
    document.querySelector("#err-trade-area").style.display = "block";
    isFormValid = false;
  }

  // If location is empty
  if (location.value.trim() === "") {
    document.querySelector("#err-location").style.display = "block";
    isFormValid = false;
  }

  // If the expiration date is empty
  if (expirDate.value.trim() === "") {
    errExpirationDate.textContent = "Enter in the expiration date";
    errExpirationDate.style.display = "block";
    isFormValid = false;
  }

  // If the url is not empty
  if (applicationUrl.value.trim() !== "") {
    // Loops through array and if the value starts with one of the values in the array, return true;
    const isUrlvalid = validUrlProtocol.some((protocol) =>
      applicationUrl.value.startsWith(protocol),
    );

    // If the url does not start with what is in the array
    if (!isUrlvalid) {
      errApplicationUrl.textContent =
        "The start of the link has to start with either https:// or http://";
      errApplicationUrl.style.display = "block";
      isFormValid = false;
    }
  }
  // If empty
  else {
    errApplicationUrl.textContent = "Enter the url for this job application";
    errApplicationUrl.style.display = "block";
    isFormValid = false;
  }

  return isFormValid;
};

/**
 * Resets all errors on the form in the add-job.ejs file
 */
function resetAllErrors() {
  document.querySelectorAll(".err").forEach((err) => {
    err.style.display = "none";
  });
}
