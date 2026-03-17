const moment = require("moment");
const Paiement = require("../models/Paiement");

const generatePaiementNumber = async (userProprietaire) => {
  try {

   if (!userProprietaire) {
      throw new Error("userProprietaire est requis");
    }
    const count = await Paiement.count({
      where: { ID_PROPRIETAIRE: userProprietaire }
    });
    const nextId = count + 1;
    const formattedId = String(nextId).padStart(4, "0");
    const datePart = moment().format("YYYYMMDD");
    const requisitionNumber = `PA/${formattedId}/${datePart}`;

    return requisitionNumber;
  } catch (error) {
    console.error(error);
    throw new Error();
  }
};

// Exportation en CommonJS
module.exports = { generatePaiementNumber };