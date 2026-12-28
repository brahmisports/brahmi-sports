// Products page: the type filter and the details window

const productCards = [...document.querySelectorAll(".product-card")];
const filterBar = document.querySelector(".product-filters");
const filterButtons = [...filterBar.querySelectorAll("button")];

filterBar.hidden = false;

function showCategory(category) {
  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === category));
  });

  // The "Don't see it?" card has no category, so it always shows
  productCards.forEach((card) => {
    card.hidden =
      category !== "all" &&
      Boolean(card.dataset.category) &&
      card.dataset.category !== category;
  });
}

filterBar.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) {
    showCategory(button.dataset.filter);
  }
});

// Details window
const dialog = document.querySelector(".product-dialog");
const dialogImage = dialog.querySelector(".dialog-photo img");
const dialogCaption = dialog.querySelector(".dialog-photo figcaption");
const dialogThumbs = dialog.querySelector(".dialog-thumbs");

function showPhoto(shot, thumb) {
  dialogImage.src = shot.src;
  dialogImage.alt = shot.alt;
  dialogCaption.textContent = shot.dataset.caption;

  [...dialogThumbs.children].forEach((item) => {
    item.setAttribute("aria-pressed", String(item === thumb));
  });
}

function openProduct(card) {
  [".product-category", "h2", ".product-text"].forEach((part) => {
    dialog.querySelector(part).textContent = card.querySelector(part).textContent;
  });

  dialog
    .querySelector(".dialog-features")
    .replaceChildren(card.querySelector(".product-features").cloneNode(true));
  dialog.querySelector(".dialog-quote").href = card.querySelector(".product-quote").href;

  const shots = [...card.querySelectorAll(".product-shots img")];
  const thumbs = shots.map((shot) => {
    const thumb = document.createElement("button");
    const image = document.createElement("img");
    thumb.type = "button";
    thumb.setAttribute("aria-label", shot.dataset.caption);
    image.src = shot.src;
    image.alt = "";
    thumb.append(image);
    thumb.addEventListener("click", () => showPhoto(shot, thumb));
    return thumb;
  });

  dialogThumbs.replaceChildren(...thumbs);
  dialogThumbs.hidden = shots.length < 2;
  showPhoto(shots[0], thumbs[0]);

  dialog.showModal();
  dialog.scrollTop = 0;

  // Put the product in the address, so its link can be shared
  history.replaceState(null, "", `#${card.id}`);
}

productCards.forEach((card) => {
  card.querySelectorAll(".product-photo, .product-open").forEach((button) => {
    button.addEventListener("click", () => openProduct(card));
  });
});

dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());

// A click on the dark area around the window closes it too
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    dialog.close();
  }
});

dialog.addEventListener("close", () => {
  history.replaceState(null, "", window.location.pathname + window.location.search);
});

// Open the product named in the address, such as products.html#hoodie
const linkedCard = productCards.find((card) => `#${card.id}` === window.location.hash);
if (linkedCard && linkedCard.querySelector(".product-open")) {
  openProduct(linkedCard);
}
