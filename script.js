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

serviceForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!serviceForm.reportValidity()) return;
  const submitButton = serviceForm.querySelector('[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = "Envoi en cours...";
  const data = new FormData(serviceForm);
  const detailFields = {
    passportNeed: data.get("passportNeed") || "",
    visaCountry: data.get("visaCountry") || "",
    visaPurpose: data.get("visaPurpose") || "",
    flightFrom: data.get("flightFrom") || "",
    flightTo: data.get("flightTo") || "",
    flightWhen: data.get("flightWhen") || "",
    flightType: data.get("flightType") || "",
    flightReturnWhen: data.get("flightReturnWhen") || "",
    otherNeed: data.get("otherNeed") || "",
    additionalDetails: data.get("details") || ""
  };
  try {
    const response = await fetch("https://mulps-admin-portal.onrender.com/api/requests", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({
        name: data.get("name"),
        phone: data.get("phone"),
        service: serviceNames[activeService],
        details: detailFields
      })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Envoi impossible.");
    const whatsappText = [
      "Bonjour MULPS TRAVEL AGENCY,",
      "Nouvelle demande enregistrée sur le site.",
      "Référence : " + result.reference,
      "Service : " + serviceNames[activeService],
      "Nom : " + data.get("name"),
      "Téléphone : " + data.get("phone"),
      detailFields.passportNeed ? "Démarche passeport : " + detailFields.passportNeed : "",
      detailFields.visaCountry ? "Destination visa : " + detailFields.visaCountry : "",
      detailFields.visaPurpose ? "Motif : " + detailFields.visaPurpose : "",
      detailFields.flightFrom ? "Départ : " + detailFields.flightFrom : "",
      detailFields.flightTo ? "Destination : " + detailFields.flightTo : "",
      detailFields.flightWhen ? "Date de départ : " + detailFields.flightWhen : "",
      detailFields.flightType ? "Trajet : " + detailFields.flightType : "",
      detailFields.flightReturnWhen ? "Date de retour : " + detailFields.flightReturnWhen : "",
      detailFields.otherNeed ? "Besoin : " + detailFields.otherNeed : "",
      detailFields.additionalDetails ? "Précisions : " + detailFields.additionalDetails : ""
    ].filter(Boolean).join("\n");
    alert("Merci ! Votre demande " + result.reference + " a bien été reçue par MULPS TRAVEL AGENCY. Notre Secrétariat va l’examiner et prendra contact avec vous.");
    closeServiceForm();
    serviceForm.reset();
    window.open("https://wa.me/256790266167?text=" + encodeURIComponent(whatsappText), "_blank", "noopener,noreferrer");
  } catch (error) {
    alert(error.message || "Votre demande n'a pas pu être enregistrée. Veuillez réessayer ou contacter notre Secrétariat.");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Envoyer ma demande";
  }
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
