// Site settings defaults. Contact details are from the 2026 A4 Institutional Profile, office hours from ETC; the portal
// links are still placeholders. ETC edits these in Admin → Settings. The seed never overwrites a value that already exists.
export const settingsDefaults = {
  helpline: "051-90408184",
  supportEmail: "etc@hec.gov.pk",
  address: "Higher Education Commission, Islamabad, Pakistan",
  officeHours: "9am – 5pm (Monday – Friday)",
  portalRegistrationUrl: "#portal-registration",
  portalAdmitCardUrl: "#portal-admit-card",
  portalResultsUrl: "#portal-results",
  enquiryNotifyEmail: "",
  contactNotifyEmail: "",
  // ETC's official social media accounts, linked from the footer. Leave one empty to hide its icon.
  socialFacebookUrl: "https://www.facebook.com/etcpakistanofficial",
  socialInstagramUrl: "https://www.instagram.com/etcpakistan",
  socialTiktokUrl: "https://www.tiktok.com/@etcpakistanofficial",
  socialYoutubeUrl: "https://www.youtube.com/@etcpakistanofficial",
  socialLinkedinUrl: "https://www.linkedin.com/company/etcpakistan",
  // The homepage popup ("on" or "off"): items marked new in tabs, with the notice below at the bottom.
  announcementPopup: "on" as "on" | "off",
  popupNotice: "",
};
