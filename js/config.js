/**
 * Configuración Comercial y Técnica de Innovo Hogar
 * Fuente de verdad de teléfonos, enlaces, cobertura y condiciones reales de la marca.
 */
window.INNOVO_CONFIG = {
  brandName: "Innovo Hogar",
  tagline: "Tu espacio, nuestra experiencia",
  subTagline: "Estudio de diseño y fabricación a medida en Gran Santiago y Región de Valparaíso",
  phone: "+56 9 6303 0667",
  phoneRaw: "56963030667",
  email: "contactoinnovohogar@gmail.com",
  instagram: "https://www.instagram.com/innovohogar.cl/",
  instagramHandle: "@innovohogar.cl",
  location: "Gran Santiago y Región de Valparaíso, Chile",
  workshopLocation: "Taller Propio en Peñalolén, Santiago, RM",
  coverage: [
    "Las Condes",
    "Vitacura",
    "Lo Barnechea",
    "Chicureo / Colina",
    "La Reina",
    "Ñuñoa",
    "Providencia",
    "Peñalolén",
    "La Florida",
    "Santiago Centro",
    "Otra comuna del Gran Santiago",
    "Región de Valparaíso"
  ],
  hours: "Lunes a Viernes: 09:00 - 19:00 | Sábado: 10:00 - 14:00",
  warrantyYears: 1,
  leadTime: "25 a 35 días hábiles",
  /**
   * Genera el enlace de WhatsApp con un mensaje pre-estructurado
   * @param {string} customMessage - Mensaje personalizado opcional
   * @returns {string} Enlace completo de WhatsApp
   */
  generateWhatsAppUrl: function(customMessage) {
    const text = encodeURIComponent(
      customMessage || "Hola Innovo Hogar, estuve visitando su sitio web y me gustaría cotizar un proyecto a medida."
    );
    return `https://wa.me/${this.phoneRaw}?text=${text}`;
  }
};
