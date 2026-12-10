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

const serviceModal = document.getElementById("serviceModal");
const serviceDialog = serviceModal.querySelector(".service-dialog");
const serviceForm = document.getElementById("serviceRequestForm");
const modalTitle = document.getElementById("serviceModalTitle");
const modalIntro = document.getElementById("serviceModalIntro");
const fieldGroups = {
  passport: ["passportFields"],
  visa: ["visaFields"],
  flight: ["flightFields", "flightDestination", "flightDate", "flightTrip"],
  other: ["otherFields"]
};
const returnDateGroup = document.getElementById("flightReturnDate");
const tripTypeSelect = document.getElementById("flightType");
const returnDateInput = document.getElementById("flightReturnWhen");
const departureDateInput = document.getElementById("flightWhen");
function syncReturnDateField() {
  const isRoundTrip = tripTypeSelect.value === "Aller-retour";
  returnDateGroup.hidden = !isRoundTrip;
  returnDateInput.required = isRoundTrip;
  if (!isRoundTrip) returnDateInput.value = "";
  returnDateInput.min = departureDateInput.value || "";
}
tripTypeSelect.addEventListener("change", syncReturnDateField);
departureDateInput.addEventListener("change", syncReturnDateField);
const serviceNames = {
  passport: "Passeport congolais à Kampala",
  visa: "Accompagnement visa",
  flight: "Demande de billet d'avion",
  other: "Autre démarche administrative"
};
let activeService = "passport";
let closeHoverTimer;
function openServiceForm(service) {
  window.clearTimeout(closeHoverTimer);
  activeService = service;
  modalTitle.textContent = serviceNames[service];
  modalIntro.textContent = "Complétez les informations ci-dessous. Votre demande sera préparée pour le secrétariat MULPS TRAVEL AGENCY.";
  Object.values(fieldGroups).flat().forEach(id => {
    const group = document.getElementById(id);
    group.hidden = true;
    group.querySelectorAll("input,select,textarea").forEach(input => input.required = false);
  });
  fieldGroups[service].forEach(id => {
    const group = document.getElementById(id);
    group.hidden = false;
    group.querySelectorAll("input,select,textarea").forEach(input => {
      input.required = input.id === "passportNeed" || input.id === "visaCountry" || ["flightFrom","flightTo","flightWhen"].includes(input.id) || input.id === "otherNeed";
    });
  });
  if (service === "flight") syncReturnDateField();
  else { returnDateGroup.hidden = true; returnDateInput.required = false; }
  serviceModal.classList.add("open");
  serviceModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeServiceForm() {
  window.clearTimeout(closeHoverTimer);
  serviceModal.classList.remove("open");
  serviceModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
function scheduleHoverClose() {
  window.clearTimeout(closeHoverTimer);
  closeHoverTimer = window.setTimeout(closeServiceForm, 180);
}
document.querySelectorAll(".sm-item[data-service]").forEach(button => {
  button.addEventListener("mouseenter", () => openServiceForm(button.dataset.service));
  button.addEventListener("mouseleave", scheduleHoverClose);
  button.addEventListener("focus", () => openServiceForm(button.dataset.service));
  button.addEventListener("click", () => openServiceForm(button.dataset.service));
});
serviceDialog.addEventListener("mouseenter", () => window.clearTimeout(closeHoverTimer));
serviceDialog.addEventListener("mouseleave", closeServiceForm);
serviceModal.querySelector(".modal-close").addEventListener("click", closeServiceForm);
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && serviceModal.classList.contains("open")) closeServiceForm();
});

serviceForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!serviceForm.reportValidity()) return;
  const data = new FormData(serviceForm);
  const details = [
    "Bonjour MULPS TRAVEL AGENCY,",
    "Nouvelle demande depuis le site web",
    "Service : " + serviceNames[activeService],
    "Nom : " + data.get("name"),
    "Téléphone : " + data.get("phone"),
    data.get("passportNeed") ? "Démarche passeport : " + data.get("passportNeed") : "",
    data.get("visaCountry") ? "Destination visa : " + data.get("visaCountry") : "",
    data.get("visaPurpose") ? "Motif : " + data.get("visaPurpose") : "",
    data.get("flightFrom") ? "Départ : " + data.get("flightFrom") : "",
    data.get("flightTo") ? "Destination : " + data.get("flightTo") : "",
    data.get("flightWhen") ? "Date de départ : " + data.get("flightWhen") : "",
    data.get("flightType") ? "Trajet : " + data.get("flightType") : "",
    data.get("flightReturnWhen") ? "Date de retour : " + data.get("flightReturnWhen") : "",
    data.get("otherNeed") ? "Besoin : " + data.get("otherNeed") : "",
    data.get("details") ? "Informations complémentaires : " + data.get("details") : ""
  ].filter(Boolean).join("\n");
  const whatsappUrl = "https://wa.me/256790266167?text=" + encodeURIComponent(details);
  alert("Merci ! Nous avons bien reçu votre demande concernant : " + serviceNames[activeService] + ". Notre Secrétariat va l’examiner et prendra contact avec vous pour les prochaines étapes. MULPS TRAVEL AGENCY vous remercie pour votre confiance.");
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});

document.getElementById("contactForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const text = [
    "Bonjour MULPS TRAVEL AGENCY,",
    "Nom : " + form.get("name").trim(),
    "Téléphone : " + form.get("phone").trim(),
    "Service demandé : " + form.get("subject"),
    "Message : " + (form.get("message").trim() || "Je souhaite obtenir plus d'informations.")
  ].join("\n");
  window.open("https://wa.me/256790266167?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
});
