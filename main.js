const navToggle = document.querySelector("[data-nav-toggle]");
const nav = document.querySelector("[data-nav]");

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    nav.classList.toggle("open");
  });
}

const contactForm = document.querySelector("[data-contact-form]");
if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const status = document.querySelector("[data-form-status]");
    status.textContent = "உங்கள் செய்தி பதிவு செய்யப்பட்டது. விரைவில் தொடர்பு கொள்கிறோம்.";
    contactForm.reset();
  });
}

const templeSeedData = {
  pooja: [
    { id: "seed-pooja-1", name: "காலை திறப்பு", time: "7:30 AM", details: "கோவில் நடை திறப்பு" },
    { id: "seed-pooja-2", name: "காலை அபிஷேகம்", time: "8:00 AM - 9:00 AM", details: "பால், சந்தனம், விபூதி அபிஷேகம்" },
    { id: "seed-pooja-3", name: "உச்சிகால பூஜை", time: "11:00 AM வெள்ளிக்கிழமை", details: "நைவேத்தியம் மற்றும் தீபாராதனை" },
    { id: "seed-pooja-4", name: "மாலை பூஜை", time: "6:00 PM - 7:30 PM", details: "அலங்காரம் மற்றும் தீபாராதனை" },
    { id: "seed-pooja-5", name: "பிரதோஷம்", time: "4:30 PM - 7:00 PM", details: "ருத்ராபிஷேகம், நந்தி பூஜை, அன்னதானம்" }
  ],
  festivals: [
    { id: "seed-festival-1", title: "மாத சிவராத்திரி", date: "2026-06-03", body: "இரவு 8:00 மணிக்கு நான்கு கால பூஜை தொடங்கும்." },
    { id: "seed-festival-2", title: "பிரதோஷ பூஜை", date: "2026-06-12", body: "ருத்ர ஜபம், நந்தி அபிஷேகம், சிறப்பு தீபாராதனை." },
    { id: "seed-festival-3", title: "ஆடி கிருத்திகை", date: "2026-07-21", body: "முருகன் சந்நிதியில் சிறப்பு அலங்காரம் மற்றும் அன்னதானம்." }
  ],
  gallery: [
    { id: "seed-gallery-1", title: "கோவில் முகப்பு", colorClass: "g1", imageUrl: "" },
    { id: "seed-gallery-2", title: "சிவலிங்க அபிஷேகம்", colorClass: "g2", imageUrl: "" },
    { id: "seed-gallery-3", title: "தீபாராதனை", colorClass: "g3", imageUrl: "" },
    { id: "seed-gallery-4", title: "விழா அலங்காரம்", colorClass: "g4", imageUrl: "" },
    { id: "seed-gallery-5", title: "அன்னதானம்", colorClass: "g5", imageUrl: "" },
    { id: "seed-gallery-6", title: "பிரதோஷ பூஜை", colorClass: "g6", imageUrl: "" }
  ]
};

const paymentConfig = {
  upiId: "temple123@56",
  payeeName: "Arulmigu Eesanyalingeshwarar Trust",
  currency: "INR"
};

const padReceiptSequence = (value) => String(value).padStart(3, "0");

const getReceiptDateKey = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Kolkata"
  }).formatToParts(date);

  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}-${value.month}-${value.day}`;
};

const getReceiptDisplayDate = (date = new Date()) => new Intl.DateTimeFormat("ta-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata"
}).format(date);

const getNextReceiptSequence = (receipts, dateKey) => {
  const countForDay = receipts.filter((receipt) => {
    if (receipt.receiptDateKey === dateKey) return true;
    if (typeof receipt.id !== "string") return false;
    return receipt.id.startsWith(`${dateKey}-`);
  }).length;

  return countForDay + 1;
};

const buildReceiptId = (dateKey, sequence) => `${dateKey}-${padReceiptSequence(sequence)}`;

const buildUpiLink = ({ donorName, amount, purpose, receiptId }) => {
  const params = new URLSearchParams({
    pa: paymentConfig.upiId,
    pn: paymentConfig.payeeName,
    am: Number(amount).toFixed(2),
    cu: paymentConfig.currency,
    tn: `${purpose} - ${donorName}${receiptId ? ` (${receiptId})` : ""}`
  });

  return `upi://pay?${params.toString()}`;
};

const readDonationData = (form) => {
  const data = new FormData(form);
  return {
    donorName: String(data.get("donorName") || "").trim(),
    phone: String(data.get("phone") || "").trim(),
    email: String(data.get("email") || "").trim(),
    purpose: String(data.get("purpose") || "").trim(),
    amount: Number(data.get("amount") || 0),
    isSubscription: Boolean(data.get("subscription") || data.get("purpose") === "மாத சந்தா")
  };
};

const saveReceipt = (donation, paymentStatus = "Google Pay / UPI") => {
  const receipts = getStoredList("templeReceipts");
  const receiptDateKey = getReceiptDateKey();
  const serial = getNextReceiptSequence(receipts, receiptDateKey);
  const id = buildReceiptId(receiptDateKey, serial);
  const receipt = {
    serial: padReceiptSequence(serial),
    id,
    receiptDateKey,
    date: getReceiptDisplayDate(),
    donorName: donation.donorName,
    phone: donation.phone,
    email: donation.email,
    purpose: donation.purpose,
    amount: `₹${Number(donation.amount).toLocaleString("en-IN")}`,
    subscription: donation.isSubscription ? "ஆம் - மாத சந்தா" : "இல்லை",
    paymentStatus
  };

  localStorage.setItem("templeReceipt", JSON.stringify(receipt));
  receipts.unshift(receipt);
  localStorage.setItem("templeReceipts", JSON.stringify(receipts.slice(0, 200)));
  return receipt;
};

const donationForm = document.querySelector("[data-donation-form]");
if (donationForm) {
  const paymentHint = document.querySelector("[data-payment-hint]");
  const gpayButton = document.querySelector("[data-gpay-pay]");

  gpayButton?.addEventListener("click", () => {
    const donation = readDonationData(donationForm);
    if (!donation.donorName || !donation.phone || !donation.purpose || !donation.amount) {
      if (paymentHint) paymentHint.textContent = "GPay link திறக்க பெயர், மொபைல், வகை, தொகை நிரப்பவும்.";
      return;
    }

    const receiptPreview = buildReceiptId(getReceiptDateKey(), getNextReceiptSequence(getStoredList("templeReceipts"), getReceiptDateKey()));
    const upiLink = buildUpiLink({ ...donation, receiptId: receiptPreview });

    if (paymentHint) paymentHint.textContent = "Google Pay / UPI link திறக்கப்படுகிறது.";
    window.location.href = upiLink;
  });

  donationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const donation = readDonationData(donationForm);
    const receipt = saveReceipt(donation, "Google Pay / UPI");
    if (paymentHint) paymentHint.textContent = `ரசீது உருவாக்கப்பட்டது: ${receipt.id}`;
    window.location.href = "receipt.html";
  });
}

const getStoredList = (key, fallback = []) => {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
};

const setStoredList = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const getManagedList = (key, seed = []) => {
  const stored = getStoredList(key, null);
  if (Array.isArray(stored)) return stored;
  return seed.map((item) => ({ ...item }));
};

const saveManagedList = (key, value) => {
  setStoredList(key, value);
};

const whatsappHeader = [
  " *சிவாயநம* ",
  "",
  "*அருள்மிகு  ஸ்ரீ  கருணாம்பிகை அம்மன் உடனமர் ஸ்ரீ  ஈசான்ய லிங்கேஸ்வரர் திருக்கோயில் * ",
  ""
].join("\n");

const formatTamilWeekday = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("ta-IN", {
    weekday: "long",
    timeZone: "Asia/Kolkata"
  }).format(date);
};

const formatEnglishDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata"
  }).format(date);
};

const formatEnglishWeekday = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    timeZone: "Asia/Kolkata"
  }).format(date);
};

const buildTempleShareMessage = ({
  title,
  date = "-",
  day = "",
  time = "-",
  details = "-",
  titleEn = "",
  dateEn = "",
  dayEn = "",
  timeEn = "",
  detailsEn = "",
  extraLines = [
    "அபிஷேகம் மற்றும் அன்னதானத்திற்கு   தேவையான பொருள்கள் வழங்க விருப்பமுள்ளவர்கள்  வழங்கி இறைவனின் அருளைப் பெற வேண்டுகிறோம்... ",
    "",
    "திருச்சிற்றம்பலம்"
  ],
  service = "அன்னதானம் / பிரசாதம்: -",
  serviceEn = "Annadhanam / Prasadam: -",
  link = window.location.origin + window.location.pathname
}) => {
  const lines = [
    whatsappHeader.trimEnd(),
    `*${title || "-"}*`,
    "",
    `*${date || "-"}*`,
    "",
    `*${day || (date && date !== "-" ? formatTamilWeekday(date) : "-")}.*`,
    `*நேரம்*`,
    time || "-",
    "",
    `*${details || "-"}*`,
    service,
    "",
    ...extraLines,
    "",
    "English",
    `Title: ${titleEn || title || "-"}`,
    `Date: ${dateEn || (date && date !== "-" ? formatEnglishDate(date) : "-")}`,
    `Day: ${dayEn || (date && date !== "-" ? formatEnglishWeekday(date) : "-")}`,
    `Time: ${timeEn || time || "-"}`,
    `Pooja Details: ${detailsEn || details || "-"}`,
    serviceEn,
    "",
    link
  ];

  return lines.join("\n");
};

const buildPhotoShareMessage = ({
  title,
  imageUrl = "",
  link = window.location.origin + window.location.pathname
}) => {
  const lines = [
    whatsappHeader.trimEnd(),
    `*${title || "-"}*`,
    "",
    "*Date*",
    "-",
    "",
    "*Day*",
    "-",
    "",
    "*Time*",
    "-",
    "",
    "*Pooja Details*",
    "-",
    "",
    "*Annadhanam / Prasadam*",
    "-",
    "",
    "English",
    `Photo: ${title || "-"}`,
    `Date: -`,
    `Day: -`,
    `Time: -`,
    `Pooja Details: -`,
    `Annadhanam / Prasadam: -`,
    "",
    "அபிஷேகம் மற்றும் அன்னதானத்திற்கு   தேவையான பொருள்கள் வழங்க விருப்பமுள்ளவர்கள்  வழங்கி இறைவனின் அருளைப் பெற வேண்டுகிறோம்... ",
    "",
    "திருச்சிற்றம்பலம்",
    imageUrl || link
  ];

  return lines.join("\n");
};

const buildWaMessage = (title, body) => buildTempleShareMessage({ title, details: body });

const openWhatsAppShare = (message) => {
  const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener");
};

const downloadImageFromUrl = async (imageUrl, filename) => {
  if (!imageUrl) return false;

  const response = await fetch(imageUrl, { mode: "cors" });
  if (!response.ok) throw new Error("Image download failed");
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(objectUrl);
  return true;
};

const ADMIN_CREDENTIALS = {
  username: "admin",
  password: "temple123"
};

const isAdminLoggedIn = () => localStorage.getItem("templeAdminLoggedIn") === "true";

const donationAmountInput = document.querySelector("[data-donation-form] input[name='amount']");
if (donationAmountInput) {
  const defaultAmount = localStorage.getItem("templeDefaultDonationAmount");
  if (defaultAmount) donationAmountInput.value = defaultAmount;
}

const adminLoginPanel = document.querySelector("[data-admin-login-panel]");
const adminDashboard = document.querySelector("[data-admin-dashboard]");
const adminLoginForm = document.querySelector("[data-admin-login-form]");

const refreshAdminDashboard = () => {
  if (!adminDashboard) return;

  const receipts = getStoredList("templeReceipts");
  const todayKey = getReceiptDateKey();
  const todayTotal = receipts.reduce((sum, receipt) => {
    const receiptDateMatches = receipt.receiptDateKey === todayKey || (typeof receipt.id === "string" && receipt.id.startsWith(`${todayKey}-`));
    if (!receiptDateMatches) return sum;
    const amount = Number(String(receipt.amount || "").replace(/[^\d.]/g, ""));
    return sum + (Number.isFinite(amount) ? amount : 0);
  }, 0);
  const subscriptions = receipts.filter((receipt) => receipt.subscription?.includes("மாத சந்தா"));
  const festivals = getManagedList("templeFestivals", templeSeedData.festivals);
  const gallery = getManagedList("templeGallery", templeSeedData.gallery);

  const todayDonation = document.querySelector("[data-today-donation]");
  const subscriptionCount = document.querySelector("[data-subscription-count]");
  const festivalCount = document.querySelector("[data-festival-count]");
  const galleryCount = document.querySelector("[data-gallery-count]");
  const adminSubscriptionList = document.querySelector("[data-admin-subscription-list]");

  if (todayDonation) todayDonation.textContent = `₹${todayTotal.toLocaleString("en-IN")}`;
  if (subscriptionCount) subscriptionCount.textContent = subscriptions.length;
  if (festivalCount) festivalCount.textContent = festivals.length;
  if (galleryCount) galleryCount.textContent = gallery.length;

  if (adminSubscriptionList) {
    adminSubscriptionList.innerHTML = subscriptions.length ? subscriptions.map((receipt) => `
      <tr>
        <td>${receipt.id}</td>
        <td>${receipt.donorName}</td>
        <td>${receipt.phone}</td>
        <td>${receipt.purpose}</td>
        <td>${receipt.amount}</td>
      </tr>
    `).join("") : `<tr><td colspan="5">இன்னும் மாத சந்தா ரசீது இல்லை.</td></tr>`;
  }

  renderAdminPoojaManager();
  renderAdminFestivalManager();
  renderAdminGalleryManager();
};

const updateAdminVisibility = () => {
  if (!adminLoginPanel || !adminDashboard) return;

  const loggedIn = isAdminLoggedIn();
  adminLoginPanel.hidden = loggedIn;
  adminDashboard.hidden = !loggedIn;
  if (loggedIn) refreshAdminDashboard();
};

const formatTamilDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ta-IN", {
    dateStyle: "medium",
    timeZone: "Asia/Kolkata"
  }).format(date);
};

const renderPoojaPage = () => {
  const poojaListNode = document.querySelector("[data-pooja-list]");
  if (!poojaListNode) return;

  const poojaList = getManagedList("templePoojaTimes", templeSeedData.pooja);
  poojaListNode.innerHTML = poojaList.length ? poojaList.map((item, index) => `
    <tr>
      <td>${item.name}</td>
      <td>${item.time}</td>
      <td>${item.details}</td>
      <td><button class="mini-btn" type="button" data-share-pooja="${index}">WhatsApp Share</button></td>
    </tr>
  `).join("") : `<tr><td colspan="4">இன்னும் பூஜை நேரம் இல்லை.</td></tr>`;

  poojaListNode.querySelectorAll("[data-share-pooja]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = poojaList[Number(button.dataset.sharePooja)];
      if (!item) return;
      openWhatsAppShare(buildTempleShareMessage({
        title: item.name,
        titleEn: item.name,
        date: "தினசரி",
        dateEn: "Daily",
        day: "தினமும்",
        dayEn: "Every day",
        time: item.time,
        timeEn: item.time,
        details: item.details,
        detailsEn: item.details,
        service: "அன்னதானம் / பிரசாதம்: பிரசாதம்",
        serviceEn: "Annadhanam / Prasadam: Prasadam",
        extraLines:[
          "அபிஷேகம் மற்றும் அன்னதானத்திற்கு   தேவையான பொருள்கள் வழங்க விருப்பமுள்ளவர்கள்  வழங்கி இறைவனின் அருளைப் பெற வேண்டுகிறோம்... ",
          "",
          "திருச்சிற்றம்பலம்"
        ]
      }));
    });
  });
};

const renderFestivalPage = () => {
  const festivalListNode = document.querySelector("[data-festival-list]");
  if (!festivalListNode) return;

  const festivals = getManagedList("templeFestivals", templeSeedData.festivals);
  festivalListNode.innerHTML = festivals.length ? festivals.map((item, index) => `
    <article class="event-card">
      <time>${formatTamilDate(item.date)}</time>
      <h2>${item.title}</h2>
      <p>${item.body}</p>
      <div class="card-actions">
        <button class="mini-btn" type="button" data-share-festival="${index}">WhatsApp Share</button>
      </div>
    </article>
  `).join("") : `<article class="event-card"><p>இன்னும் விழா அறிவிப்பு இல்லை.</p></article>`;

  festivalListNode.querySelectorAll("[data-share-festival]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = festivals[Number(button.dataset.shareFestival)];
      if (!item) return;
      openWhatsAppShare(buildTempleShareMessage({
        title: item.title,
        titleEn: item.title,
        date: item.date,
        day: formatTamilWeekday(item.date),
        dayEn: formatEnglishWeekday(item.date),
        time: "-",
        details: item.body,
        detailsEn: item.body,
        service: "அன்னதானம் / பிரசாதம்: அன்னதானம்",
        serviceEn: "Annadhanam / Prasadam: Annadhanam",
        extraLines: [
          "அபிஷேகம் மற்றும் அன்னதானத்திற்கு   தேவையான பொருள்கள் வழங்க விருப்பமுள்ளவர்கள்  வழங்கி இறைவனின் அருளைப் பெற வேண்டுகிறோம்... ",
          "",
          "திருச்சிற்றம்பலம்"
        ]
      }));
    });
  });
};

const renderGalleryPage = () => {
  const galleryListNode = document.querySelector("[data-gallery-list]");
  if (!galleryListNode) return;

  const gallery = getManagedList("templeGallery", templeSeedData.gallery);
  galleryListNode.innerHTML = gallery.length ? gallery.map((item, index) => {
    const style = item.imageUrl
      ? `background-image: linear-gradient(rgba(0,0,0,.12), rgba(0,0,0,.45)), url('${item.imageUrl}')`
      : "";
    const classes = ["gallery-item"];
    if (item.colorClass) classes.push(item.colorClass);
    if (item.imageUrl) classes.push("uploaded-photo");
    return `
      <div class="${classes.join(" ")}" style="${style}">
        <span>${item.title}</span>
        <div class="gallery-actions">
          <button class="mini-btn" type="button" data-share-photo="${index}">WhatsApp Share</button>
          <button class="mini-btn" type="button" data-download-photo="${index}" ${item.imageUrl ? "" : "disabled"}>Download</button>
        </div>
      </div>
    `;
  }).join("") : `<article class="gallery-item"><span>இன்னும் புகைப்படம் இல்லை.</span></article>`;

  galleryListNode.querySelectorAll("[data-share-photo]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = gallery[Number(button.dataset.sharePhoto)];
      if (!item) return;
      openWhatsAppShare(buildPhotoShareMessage({
        title: item.title,
        imageUrl: item.imageUrl
      }));
    });
  });

  galleryListNode.querySelectorAll("[data-download-photo]").forEach((button) => {
    button.addEventListener("click", async () => {
      const item = gallery[Number(button.dataset.downloadPhoto)];
      if (!item?.imageUrl) return;
      try {
        await downloadImageFromUrl(item.imageUrl, `${item.title}.png`);
      } catch {
        window.open(item.imageUrl, "_blank", "noopener");
      }
    });
  });
};

const renderAdminPoojaManager = () => {
  const manager = document.querySelector("[data-admin-pooja-manager]");
  if (!manager) return;

  const poojaList = getManagedList("templePoojaTimes", templeSeedData.pooja);
  manager.innerHTML = poojaList.length ? `
    <div class="manage-list">
      ${poojaList.map((item, index) => `
        <div class="manage-row">
          <div>
            <strong>${item.name}</strong>
            <p>${item.time}</p>
            <p class="hint">${item.details}</p>
          </div>
          <div class="manage-actions">
            <button class="mini-btn" type="button" data-edit-pooja="${index}">Edit</button>
            <button class="mini-btn danger" type="button" data-delete-pooja="${index}">Delete</button>
            <button class="mini-btn" type="button" data-share-pooja-admin="${index}">Share</button>
          </div>
        </div>
      `).join("")}
    </div>
  ` : `<p class="empty-state">இன்னும் பூஜை நேரம் இல்லை.</p>`;

  manager.querySelectorAll("[data-edit-pooja]").forEach((button) => {
    button.addEventListener("click", () => {
      const poojaListCurrent = getManagedList("templePoojaTimes", templeSeedData.pooja);
      const item = poojaListCurrent[Number(button.dataset.editPooja)];
      if (!item) return;

      const name = window.prompt("பூஜை பெயர்", item.name);
      if (name === null) return;
      const time = window.prompt("நேரம்", item.time);
      if (time === null) return;
      const details = window.prompt("விவரம்", item.details);
      if (details === null) return;

      poojaListCurrent[Number(button.dataset.editPooja)] = { ...item, name: name.trim(), time: time.trim(), details: details.trim() };
      saveManagedList("templePoojaTimes", poojaListCurrent);
      renderPoojaPage();
      renderAdminPoojaManager();
    });
  });

  manager.querySelectorAll("[data-delete-pooja]").forEach((button) => {
    button.addEventListener("click", () => {
      const poojaListCurrent = getManagedList("templePoojaTimes", templeSeedData.pooja);
      const item = poojaListCurrent[Number(button.dataset.deletePooja)];
      if (!item) return;
      if (!window.confirm(`Delete "${item.name}"?`)) return;

      poojaListCurrent.splice(Number(button.dataset.deletePooja), 1);
      saveManagedList("templePoojaTimes", poojaListCurrent);
      renderPoojaPage();
      renderAdminPoojaManager();
    });
  });

  manager.querySelectorAll("[data-share-pooja-admin]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = poojaList[Number(button.dataset.sharePoojaAdmin)];
      if (!item) return;
      openWhatsAppShare(buildTempleShareMessage({
        title: item.name,
        titleEn: item.name,
        date: "தினசரி",
        dateEn: "Daily",
        day: "தினமும்",
        dayEn: "Every day",
        time: item.time,
        timeEn: item.time,
        details: item.details,
        detailsEn: item.details,
        service: "அன்னதானம் / பிரசாதம்: பிரசாதம்",
        serviceEn: "Annadhanam / Prasadam: Prasadam",
        extraLines: [
          "அபிஷேகம் மற்றும் அன்னதானத்திற்கு   தேவையான பொருள்கள் வழங்க விருப்பமுள்ளவர்கள்  வழங்கி இறைவனின் அருளைப் பெற வேண்டுகிறோம்... ",
          "",
          "திருச்சிற்றம்பலம்" ]
      }));
    });
  });
};

const renderAdminFestivalManager = () => {
  const manager = document.querySelector("[data-admin-festival-manager]");
  if (!manager) return;

  const festivals = getManagedList("templeFestivals", templeSeedData.festivals);
  manager.innerHTML = festivals.length ? `
    <div class="manage-list">
      ${festivals.map((item, index) => `
        <div class="manage-row">
          <div>
            <strong>${item.title}</strong>
            <p>${formatTamilDate(item.date)}</p>
            <p class="hint">${item.body}</p>
          </div>
          <div class="manage-actions">
            <button class="mini-btn" type="button" data-edit-festival="${index}">Edit</button>
            <button class="mini-btn danger" type="button" data-delete-festival="${index}">Delete</button>
            <button class="mini-btn" type="button" data-share-festival-admin="${index}">Share</button>
          </div>
        </div>
      `).join("")}
    </div>
  ` : `<p class="empty-state">இன்னும் விழா அறிவிப்பு இல்லை.</p>`;

  manager.querySelectorAll("[data-edit-festival]").forEach((button) => {
    button.addEventListener("click", () => {
      const festivalsCurrent = getManagedList("templeFestivals", templeSeedData.festivals);
      const item = festivalsCurrent[Number(button.dataset.editFestival)];
      if (!item) return;

      const title = window.prompt("விழா தலைப்பு", item.title);
      if (title === null) return;
      const date = window.prompt("தேதி (YYYY-MM-DD)", item.date);
      if (date === null) return;
      const body = window.prompt("விவரம்", item.body);
      if (body === null) return;

      festivalsCurrent[Number(button.dataset.editFestival)] = { ...item, title: title.trim(), date: date.trim(), body: body.trim() };
      saveManagedList("templeFestivals", festivalsCurrent);
      renderFestivalPage();
      renderAdminFestivalManager();
    });
  });

  manager.querySelectorAll("[data-delete-festival]").forEach((button) => {
    button.addEventListener("click", () => {
      const festivalsCurrent = getManagedList("templeFestivals", templeSeedData.festivals);
      const item = festivalsCurrent[Number(button.dataset.deleteFestival)];
      if (!item) return;
      if (!window.confirm(`Delete "${item.title}"?`)) return;

      festivalsCurrent.splice(Number(button.dataset.deleteFestival), 1);
      saveManagedList("templeFestivals", festivalsCurrent);
      renderFestivalPage();
      renderAdminFestivalManager();
    });
  });

  manager.querySelectorAll("[data-share-festival-admin]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = festivals[Number(button.dataset.shareFestivalAdmin)];
      if (!item) return;
      openWhatsAppShare(buildTempleShareMessage({
        title: item.title,
        titleEn: item.title,
        date: item.date,
        day: formatTamilWeekday(item.date),
        dayEn: formatEnglishWeekday(item.date),
        time: "-",
        details: item.body,
        detailsEn: item.body,
        service: "அன்னதானம் / பிரசாதம்: அன்னதானம்",
        serviceEn: "Annadhanam / Prasadam: Annadhanam",
        extraLines: [
          "அபிஷேகம் மற்றும் அன்னதானத்திற்கு   தேவையான பொருள்கள் வழங்க விருப்பமுள்ளவர்கள் வழங்கி இறைவனின் அருளைப் பெற வேண்டுகிறோம்... ",
          "",
          "திருச்சிற்றம்பலம்"
        ]
      }));
    });
  });
};

const renderAdminGalleryManager = () => {
  const manager = document.querySelector("[data-admin-gallery-manager]");
  if (!manager) return;

  const gallery = getManagedList("templeGallery", templeSeedData.gallery);
  manager.innerHTML = gallery.length ? `
    <div class="manage-list gallery-manage-grid">
      ${gallery.map((item, index) => {
        const style = item.imageUrl
          ? `background-image: linear-gradient(rgba(0,0,0,.12), rgba(0,0,0,.45)), url('${item.imageUrl}')`
          : "";
        const classes = ["gallery-item", "manage-gallery-item"];
        if (item.colorClass) classes.push(item.colorClass);
        if (item.imageUrl) classes.push("uploaded-photo");
        return `
          <div class="${classes.join(" ")}" style="${style}">
            <span>${item.title}</span>
            <div class="gallery-actions">
              <button class="mini-btn" type="button" data-edit-photo="${index}">Edit</button>
              <button class="mini-btn danger" type="button" data-delete-photo="${index}">Delete</button>
              <button class="mini-btn" type="button" data-share-photo-admin="${index}">Share</button>
              <button class="mini-btn" type="button" data-download-photo-admin="${index}" ${item.imageUrl ? "" : "disabled"}>Download</button>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  ` : `<p class="empty-state">இன்னும் புகைப்படம் இல்லை.</p>`;

  manager.querySelectorAll("[data-edit-photo]").forEach((button) => {
    button.addEventListener("click", () => {
      const galleryCurrent = getManagedList("templeGallery", templeSeedData.gallery);
      const item = galleryCurrent[Number(button.dataset.editPhoto)];
      if (!item) return;

      const title = window.prompt("புகைப்பட தலைப்பு", item.title);
      if (title === null) return;
      const imageUrl = window.prompt("Image URL", item.imageUrl || "");
      if (imageUrl === null) return;

      galleryCurrent[Number(button.dataset.editPhoto)] = { ...item, title: title.trim(), imageUrl: imageUrl.trim() };
      saveManagedList("templeGallery", galleryCurrent);
      renderGalleryPage();
      renderAdminGalleryManager();
    });
  });

  manager.querySelectorAll("[data-delete-photo]").forEach((button) => {
    button.addEventListener("click", () => {
      const galleryCurrent = getManagedList("templeGallery", templeSeedData.gallery);
      const item = galleryCurrent[Number(button.dataset.deletePhoto)];
      if (!item) return;
      if (!window.confirm(`Delete "${item.title}"?`)) return;

      galleryCurrent.splice(Number(button.dataset.deletePhoto), 1);
      saveManagedList("templeGallery", galleryCurrent);
      renderGalleryPage();
      renderAdminGalleryManager();
    });
  });

  manager.querySelectorAll("[data-share-photo-admin]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = gallery[Number(button.dataset.sharePhotoAdmin)];
      if (!item) return;
      openWhatsAppShare(buildPhotoShareMessage({
        title: item.title,
        imageUrl: item.imageUrl
      }));
    });
  });

  manager.querySelectorAll("[data-download-photo-admin]").forEach((button) => {
    button.addEventListener("click", async () => {
      const item = gallery[Number(button.dataset.downloadPhotoAdmin)];
      if (!item?.imageUrl) return;
      try {
        await downloadImageFromUrl(item.imageUrl, `${item.title}.png`);
      } catch {
        window.open(item.imageUrl, "_blank", "noopener");
      }
    });
  });
};

const refreshSharedContent = () => {
  renderPoojaPage();
  renderFestivalPage();
  renderGalleryPage();
  if (isAdminLoggedIn()) {
    renderAdminPoojaManager();
    renderAdminFestivalManager();
    renderAdminGalleryManager();
  }
};

refreshSharedContent();

if (adminLoginForm) {
  updateAdminVisibility();
  adminLoginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(adminLoginForm);
    const status = document.querySelector("[data-admin-login-status]");

    if (data.get("username") === ADMIN_CREDENTIALS.username && data.get("password") === ADMIN_CREDENTIALS.password) {
      localStorage.setItem("templeAdminLoggedIn", "true");
      adminLoginForm.reset();
      updateAdminVisibility();
    } else if (status) {
      status.textContent = "Username அல்லது Password தவறாக உள்ளது.";
    }
  });
}

document.querySelector("[data-admin-logout]")?.addEventListener("click", () => {
  localStorage.removeItem("templeAdminLoggedIn");
  updateAdminVisibility();
});

const adminAmountForm = document.querySelector("[data-admin-amount-form]");
if (adminAmountForm) {
  const savedAmount = localStorage.getItem("templeDefaultDonationAmount") || "501";
  adminAmountForm.querySelector("input[name='amount']").value = savedAmount;
  adminAmountForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(adminAmountForm);
    localStorage.setItem("templeDefaultDonationAmount", data.get("amount"));
    document.querySelector("[data-amount-status]").textContent = "Default donation amount மாற்றப்பட்டது.";
  });
}

const adminPoojaForm = document.querySelector("[data-admin-pooja-form]");
if (adminPoojaForm) {
  adminPoojaForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(adminPoojaForm);
    const poojaList = getManagedList("templePoojaTimes", templeSeedData.pooja);
    poojaList.unshift({
      id: `pooja-${Date.now()}`,
      name: data.get("name"),
      time: data.get("time"),
      details: data.get("details")
    });
    saveManagedList("templePoojaTimes", poojaList.slice(0, 30));
    document.querySelector("[data-pooja-status]").textContent = "பூஜை நேரம் சேமிக்கப்பட்டது.";
    adminPoojaForm.reset();
    refreshSharedContent();
    refreshAdminDashboard();
  });
}

const adminFestivalForm = document.querySelector("[data-admin-festival-form]");
if (adminFestivalForm) {
  adminFestivalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(adminFestivalForm);
    const festivals = getManagedList("templeFestivals", templeSeedData.festivals);
    festivals.unshift({
      id: `festival-${Date.now()}`,
      title: data.get("title"),
      date: data.get("date"),
      body: data.get("body")
    });
    saveManagedList("templeFestivals", festivals.slice(0, 50));
    document.querySelector("[data-festival-status]").textContent = "விழா அறிவிப்பு சேமிக்கப்பட்டது.";
    adminFestivalForm.reset();
    refreshSharedContent();
    refreshAdminDashboard();
  });
}

const adminGalleryForm = document.querySelector("[data-admin-gallery-form]");
if (adminGalleryForm) {
  adminGalleryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(adminGalleryForm);
    const gallery = getManagedList("templeGallery", templeSeedData.gallery);
    gallery.unshift({
      id: `photo-${Date.now()}`,
      title: data.get("title"),
      imageUrl: data.get("imageUrl"),
      colorClass: ""
    });
    saveManagedList("templeGallery", gallery.slice(0, 60));
    document.querySelector("[data-gallery-status]").textContent = "புகைப்படம் சேமிக்கப்பட்டது.";
    adminGalleryForm.reset();
    refreshSharedContent();
    refreshAdminDashboard();
  });
}

const receiptBox = document.getElementById("receipt");
if (receiptBox) {
  const storedReceipt = JSON.parse(localStorage.getItem("templeReceipt") || "{}");
  const fallback = {
    serial: 1,
    id: "ES-DEMO",
    date: new Date().toLocaleDateString("ta-IN"),
    donorName: "டெமோ பக்தர்",
    phone: "9876543210",
    purpose: "நித்ய பூஜை",
    amount: "₹501",
    subscription: "இல்லை",
    paymentStatus: "Google Pay / UPI"
  };
  const receipt = { ...fallback, ...storedReceipt };

  document.querySelectorAll("[data-receipt]").forEach((node) => {
    node.textContent = receipt[node.dataset.receipt] || "-";
  });

  document.querySelector("[data-print-receipt]")?.addEventListener("click", () => {
    window.print();
  });

  document.querySelector("[data-download-text]")?.addEventListener("click", () => {
    const lines = [
      "அருள்மிகு ஸ்ரீ கருணாம்பிகை அம்மன் உடனமர்  ஸ்ரீ  ஈசான்ய லிங்கேஸ்வரர் திருக்கோயில்",
      `வரிசை எண்: ${receipt.serial || "-"}`,
      `ரசீது எண்: ${receipt.id}`,
      `தேதி: ${receipt.date}`,
      `பெயர்: ${receipt.donorName}`,
      `மொபைல்: ${receipt.phone}`,
      `வகை: ${receipt.purpose}`,
      `சந்தா: ${receipt.subscription}`,
      `கட்டண நிலை: ${receipt.paymentStatus || "-"}`,
      `தொகை: ${receipt.amount}`
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${receipt.id}-receipt.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  });
}

const adminForm = document.querySelector("[data-admin-announcement]");
if (adminForm) {
  adminForm.addEventListener("submit", (event) => {
    event.preventDefault();
    document.querySelector("[data-admin-status]").textContent = "அறிவிப்பு டெமோ முறையில் சேமிக்கப்பட்டது.";
    adminForm.reset();
  });
}

const subscriptionList = document.querySelector("[data-subscription-list]");
if (subscriptionList) {
  if (!isAdminLoggedIn()) {
    document.querySelector(".receipt-list-layout").innerHTML = `
      <div class="form-card admin-required">
        <h2>Admin Login தேவை</h2>
        <p>மாத சந்தா ரசீது பட்டியல் admin மட்டும் பார்க்க முடியும்.</p>
        <a class="btn primary" href="admin.html">Admin Login</a>
      </div>
    `;
  } else {
  const storedReceipts = getStoredList("templeReceipts");
  const subscriptions = storedReceipts.filter((receipt) => receipt.subscription?.includes("மாத சந்தா"));
  const emptyState = document.querySelector("[data-subscription-empty]");

  if (subscriptions.length) {
    subscriptionList.innerHTML = subscriptions.map((receipt) => `
      <tr>
        <td>${receipt.id}</td>
        <td>${receipt.date}</td>
        <td>${receipt.donorName}</td>
        <td>${receipt.phone}</td>
        <td>${receipt.purpose}</td>
        <td>${receipt.amount}</td>
        <td><span class="status-pill">செயலில்</span></td>
      </tr>
    `).join("");
  } else if (emptyState) {
    emptyState.hidden = false;
  }

  document.querySelector("[data-print-subscriptions]")?.addEventListener("click", () => {
    window.print();
  });
  }
}

const allReceiptsList = document.querySelector("[data-all-receipts-list]");
if (allReceiptsList) {
  if (!isAdminLoggedIn()) {
    document.querySelector(".receipt-list-layout").innerHTML = `
      <div class="form-card admin-required">
        <h2>Admin Login தேவை</h2>
        <p>அனைத்து நன்கொடை ரசீது பட்டியல் admin மட்டும் பார்க்க முடியும்.</p>
        <a class="btn primary" href="admin.html">Admin Login</a>
      </div>
    `;
  } else {
    const receipts = getStoredList("templeReceipts");
    const emptyState = document.querySelector("[data-all-receipts-empty]");

    if (receipts.length) {
      allReceiptsList.innerHTML = receipts.map((receipt) => `
        <tr>
          <td>${receipt.serial || "-"}</td>
          <td>${receipt.id}</td>
          <td>${receipt.date}</td>
          <td>${receipt.donorName}</td>
          <td>${receipt.phone}</td>
          <td>${receipt.purpose}</td>
          <td>${receipt.subscription || "இல்லை"}</td>
          <td>${receipt.paymentStatus || "-"}</td>
          <td>${receipt.amount}</td>
        </tr>
      `).join("");
    } else if (emptyState) {
      emptyState.hidden = false;
    }

    document.querySelector("[data-print-receipts]")?.addEventListener("click", () => {
      window.print();
    });
  }
}
