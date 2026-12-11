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
let lastServiceTrigger = null;
let closeHoverTimer;
function openServiceForm(service) {
  window.clearTimeout(closeHoverTimer);
  activeService = service;
  lastServiceTrigger = document.activeElement;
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
  window.setTimeout(() => document.getElementById("reqName").focus(), 0);
}
function closeServiceForm() {
  window.clearTimeout(closeHoverTimer);
  serviceModal.classList.remove("open");
  serviceModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (lastServiceTrigger && typeof lastServiceTrigger.focus === "function") lastServiceTrigger.focus();
}
function scheduleHoverClose() {
  window.clearTimeout(closeHoverTimer);
  closeHoverTimer = window.setTimeout(closeServiceForm, 180);
}
document.querySelectorAll(".sm-item[data-service]").forEach(button => {
  button.addEventListener("click", () => openServiceForm(button.dataset.service));
});
serviceDialog.addEventListener("mouseenter", () => window.clearTimeout(closeHoverTimer));
serviceDialog.addEventListener("mouseleave", closeServiceForm);
serviceModal.querySelector(".modal-close").addEventListener("click", closeServiceForm);
serviceModal.addEventListener("click", event => {
  if (event.target === serviceModal) closeServiceForm();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && serviceModal.classList.contains("open")) closeServiceForm();
});

const PUBLIC_REQUEST_ENDPOINT = "https://mulps-admin-portal.onrender.com/api/requests";
function setFormFeedback(element, message, whatsappText = "") {
  element.hidden = false;
  element.replaceChildren();
  const text = document.createElement("span");
  text.textContent = message;
  element.appendChild(text);
  if (whatsappText) {
    const link = document.createElement("a");
    link.href = "https://wa.me/256790266167?text=" + encodeURIComponent(whatsappText);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "feedback-whatsapp";
    link.textContent = " Continuer sur WhatsApp";
    element.appendChild(link);
  }
}
async function savePublicRequest(payload) {
  const response = await fetch(PUBLIC_REQUEST_ENDPOINT, {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Votre demande n’a pas pu être enregistrée.");
  return result;
}
function requestWhatsappMessage(reference, name, phone, service, details) {
  const lines = [
    "Bonjour MULPS TRAVEL AGENCY,",
    "Je viens d’envoyer une demande depuis le site officiel.",
    "Référence : " + reference,
    "Service : " + service,
    "Nom : " + name,
    "Téléphone : " + phone,
    ...Object.entries(details || {}).filter(([key, value]) => value && key !== "source").map(([key, value]) => key + " : " + value)
  ];
  return lines.join("\n");
}
function localToday() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}
departureDateInput.min = localToday();
function syncReturnDateField() {
  const isRoundTrip = tripTypeSelect.value === "Aller-retour";
  returnDateGroup.hidden = !isRoundTrip;
  returnDateInput.required = isRoundTrip;
  returnDateInput.min = departureDateInput.value || localToday();
  if (!isRoundTrip) returnDateInput.value = "";
  if (isRoundTrip && returnDateInput.value && returnDateInput.value < returnDateInput.min) returnDateInput.value = "";
}
tripTypeSelect.addEventListener("change", syncReturnDateField);
departureDateInput.addEventListener("change", syncReturnDateField);

serviceForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!serviceForm.reportValidity()) return;
  const submitButton = serviceForm.querySelector('[type="submit"]');
  const feedback = document.getElementById("serviceRequestFeedback");
  submitButton.disabled = true;
  submitButton.textContent = "Enregistrement en cours…";
  feedback.hidden = true;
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
    additionalDetails: data.get("details") || "",
    source: "Site officiel"
  };
  try {
    const result = await savePublicRequest({
      name: data.get("name"),
      phone: data.get("phone"),
      service: serviceNames[activeService],
      details: detailFields
    });
    const message = requestWhatsappMessage(result.reference, data.get("name"), data.get("phone"), serviceNames[activeService], detailFields);
    setFormFeedback(feedback, "Demande " + result.reference + " enregistrée. Notre Secrétariat va l’examiner et vous contacter.", message);
    serviceForm.reset();
    syncReturnDateField();
  } catch (error) {
    setFormFeedback(feedback, error.message || "Enregistrement impossible. Réessayez ou contactez directement notre Secrétariat.");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Envoyer ma demande";
  }
});

document.getElementById("contactForm").addEventListener("submit", async event => {
  event.preventDefault();
  const formElement = event.currentTarget;
  if (!formElement.reportValidity()) return;
  const submitButton = formElement.querySelector('[type="submit"]');
  const feedback = document.getElementById("contactFeedback");
  const form = new FormData(formElement);
  const name = String(form.get("name") || "").trim();
  const phone = String(form.get("phone") || "").trim();
  const service = String(form.get("subject") || "").trim();
  const details = {
    message: String(form.get("message") || "").trim(),
    source: "Formulaire de contact du site officiel"
  };
  submitButton.disabled = true;
  submitButton.textContent = "Enregistrement en cours…";
  feedback.hidden = true;
  try {
    const result = await savePublicRequest({name, phone, service, details});
    const message = requestWhatsappMessage(result.reference, name, phone, service, details);
    setFormFeedback(feedback, "Merci. Votre demande " + result.reference + " a été enregistrée et transmise à notre Secrétariat.", message);
    formElement.reset();
  } catch (error) {
    setFormFeedback(feedback, error.message || "Enregistrement impossible. Veuillez réessayer ou nous contacter par téléphone.");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Envoyer ma demande";
  }
});
