const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("active");
});

// Close the phone menu after a link is tapped
navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navLinks.classList.remove("active");
  }
});

// Quote form
//
// The access key comes from https://web3forms.com.
// Requests arrive at the email address the key was made for.
// The key is meant to be public, so it is safe to keep in this file.
// If it is empty, the form opens the visitor's email app instead.
const WEB3FORMS_KEY = "aa34b444-f41a-4e33-8509-05bdbdf080fc";
const QUOTE_EMAIL = "brahmisports@gmail.com";

const quoteForm = document.querySelector("#quote-form");
const quoteSport = document.querySelector("#quote-sport");
const quoteDate = document.querySelector("#quote-date");
const quoteStatus = document.querySelector("#quote-status");
const quoteSubmit = quoteForm.querySelector("button[type='submit']");

// Links such as the Football card choose that sport in the form
document.querySelectorAll("a[data-sport]").forEach((link) => {
  link.addEventListener("click", () => {
    quoteSport.value = link.dataset.sport;
  });
});

// Do not allow a "needed by" date in the past
const today = new Date();
quoteDate.min = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");

function showQuoteStatus(type, message, link) {
  quoteStatus.className = `quote-status ${type}`;
  quoteStatus.textContent = message;

  if (link) {
    const anchor = document.createElement("a");
    anchor.href = link.href;
    anchor.textContent = link.text;
    quoteStatus.append(" ", anchor);
  }

  quoteStatus.focus();
}

quoteForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const data = new FormData(quoteForm);
  const isRobot = data.has("botcheck");
  data.delete("botcheck");

  // Leave out the fields the visitor did not fill in
  const answers = [...data].filter(([, value]) => value.trim() !== "");
  const subject = `Quote request: ${data.get("Product")} (${data.get("Quantity")})`;
  const body = answers.map(([name, value]) => `${name}: ${value}`).join("\r\n");
  const emailLink =
    `mailto:${QUOTE_EMAIL}?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`;

  if (!WEB3FORMS_KEY) {
    window.location.href = emailLink;
    showQuoteStatus(
      "",
      "Your email app should open with your request filled in. Press send there to finish. If nothing opened, write to us at",
      { href: emailLink, text: QUOTE_EMAIL }
    );
    return;
  }

  quoteSubmit.disabled = true;
  quoteSubmit.textContent = "Sending...";

  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        ...Object.fromEntries(answers),
        access_key: WEB3FORMS_KEY,
        subject,
        from_name: "Brahmi Sports website",
        replyto: data.get("Email"),
        botcheck: isRobot,
      }),
    });

    if (!response.ok) {
      throw new Error(`Form service answered ${response.status}`);
    }

    quoteForm.reset();
    showQuoteStatus(
      "success",
      "Thank you! Your request has been sent. We will reply to you by email."
    );
  } catch (error) {
    console.error(error);
    showQuoteStatus(
      "error",
      "Sorry, your request could not be sent. Your answers are still here. Please try again, or",
      { href: emailLink, text: "send it by email" }
    );
  } finally {
    quoteSubmit.disabled = false;
    quoteSubmit.textContent = "Send Request";
  }
});
