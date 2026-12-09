const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".main-nav a").forEach(link => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});
document.getElementById("year").textContent = new Date().getFullYear();

document.getElementById("contactForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const name = form.get("name").trim();
  const phone = form.get("phone").trim();
  const subject = form.get("subject");
  const message = form.get("message").trim();
  const text = [
    "Bonjour MULPS TRAVEL AGENCY,",
    "",
    "Nom : " + name,
    "Téléphone : " + phone,
    "Service demandé : " + subject,
    "Message : " + (message || "Je souhaite obtenir plus d'informations."),
    "",
    "Merci."
  ].join("\n");
  const url = "https://wa.me/256790266167?text=" + encodeURIComponent(text);
  window.open(url, "_blank", "noopener,noreferrer");
});
