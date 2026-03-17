const moment = require("moment");
const Ventes = require("../models/Ventes");

/**
 * Génère un numéro de vente unique par propriétaire
 * Format : VT/0001/20260202
 */
const generateVenteNumber = async (userProprietaire) => {
  try {
    if (!userProprietaire) {
      throw new Error("userProprietaire est requis");
    }

    // Compter les ventes du propriétaire
    const count = await Ventes.count({
      where: { ID_PROPRIETAIRE: userProprietaire }
    });

    const nextId = count + 1;
    const formattedId = String(nextId).padStart(4, "0");
    const datePart = moment().format("YYYYMMDD");

    return `VT/${formattedId}/${datePart}`;
  } catch (error) {
    console.error("❌ Erreur génération numéro vente :", error);
    throw error;
  }
};

module.exports = { generateVenteNumber };
