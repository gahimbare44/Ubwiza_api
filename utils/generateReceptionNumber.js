const moment = require("moment");
const Reception = require("../models/Receptions");

const generateReceptionNumber = async (userProprietaire) => {
  try {
    if (!userProprietaire) {
      throw new Error("userProprietaire est requis");
    }

    // Récupérer le nombre total d'enregistrements
    const count = await Reception.count({
      where: { ID_PROPRIETAIRE: userProprietaire }
    }
    );

    const nextId = count + 1;
    const formattedId = String(nextId).padStart(4, "0");
    // Format de date
    const datePart = moment().format("YYYYMMDD");

    // Format final
    const requisitionNumber = `REC/${formattedId}/${datePart}`;

    return requisitionNumber;
  } catch (error) {
    console.error("Erreur lors de la génération du numéro de réception :", error);
    throw new Error("Impossible de générer le numéro de réception.");
  }
};

module.exports = { generateReceptionNumber };
