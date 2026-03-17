const moment = require("moment");
const Reception_vente = require("../models/Reception_vente");

const generateReceptionVenteNumber = async () => {
  try {
    const lastRequisition = await Reception_vente.findOne({
      order: [["ID_RECEPTION_VENTE", "DESC"]],
    });

    const nextId = lastRequisition ? lastRequisition.ID_RECEPTION_VENTE + 1 : 1;
    const formattedId = String(nextId).padStart("0");
    const datePart = moment().format("YYYYMMDD");
    const requisitionNumber = `REC/${formattedId}/${datePart}`;
    return requisitionNumber;
  } catch (error) {
    console.error("Erreur lors de la génération du numéro de réquisition :", error);
    throw new Error("Impossible de générer le numéro de réquisition.");
  }
};

// Exportation en CommonJS
module.exports = { generateReceptionVenteNumber };