/**
 * Configuración Comercial y Técnica de Innovo Hogar
 * Modifica estos valores para actualizar teléfonos, enlaces y datos de la marca en todo el sitio web.
 */
window.INNOVO_CONFIG = {
  brandName: "Innovo Hogar",
  tagline: "Tu espacio, nuestra experiencia",
  subTagline: "Diseño, arquitectura y fabricación de cocinas a medida en Santiago",
  phone: "+56 9 8765 4321",
  phoneRaw: "56987654321",
  email: "contacto@innovohogar.cl",
  instagram: "https://www.instagram.com/innovohogar.cl/",
  instagramHandle: "@innovohogar.cl",
  location: "Santiago, Región Metropolitana, Chile",
  workshopLocation: "Taller de Fabricación Propio, Santiago Oriente, RM",
  coverage: [
    "Las Condes",
    "Vitacura",
    "Lo Barnechea",
    "Chicureo",
    "La Reina",
    "Ñuñoa",
    "Peñalolén",
    "Colina",
    "Providencia",
    "Santiago Centro"
  ],
  hours: "Lunes a Viernes: 09:00 - 19:00 | Sábado: 10:00 - 14:00",
  warrantyYears: 5,
  /**
   * Genera el enlace de WhatsApp con un mensaje pre-estructurado
   * @param {string} customMessage - Mensaje personalizado opcional
   * @returns {string} Enlace completo de WhatsApp
   */
  generateWhatsAppUrl: function(customMessage) {
    const text = encodeURIComponent(
      customMessage || "Hola Innovo Hogar, estuve viendo su sitio web y me gustaría cotizar un proyecto de cocina a medida."
    );
    return `https://wa.me/${this.phoneRaw}?text=${text}`;
  }
};
