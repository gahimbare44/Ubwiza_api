const express = require("express");
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS");
const { Op } = require("sequelize");
const Sequelize = require("sequelize");
// const moment = require('moment');
const moment = require("moment-timezone");
require("moment/locale/fr"); // Importer la locale française
// Configurer Moment pour utiliser la locale française
moment.locale("fr");
const { DEFAULT_TIMEZONE } = require("../../config/app");

const DetailVente = require("../../models/Details_Vente");
const Vente = require("../../models/Ventes");

const Paiement = require("../../models/Paiement");
const Details_paiements = require("../../models/Details_paiements");
//const Motif_vente = require("../../models/Motif_vente");
const Fournisseur = require("../../models/Fournisseur");
const Detailscommande = require("../../models/Detailscommande");
const Commande = require("../../models/Commande");
//const STATUT_COMMANDE_MEDICA = require("../../constants/STATUT_COMMANDE_MEDICA");
const Accessoires = require("../../models/Accessoires");
const Stock = require("../../models/Stock");
const Stock_receptionner = require("../../models/Stock_receptionner");
const STATUT_COMMANDE_ACCESS = require("../../constants/STATUT_COMMANDE_ACCESS");
const Client = require("../../models/Gerer/Client_model");
const STATUT_VENTE = require("../../constants/STATUT_VENTE");
const Statut_payment = require("../../models/Statut_payment");
const STATUT_PAYEMENT = require("../../constants/STATUT_PAYEMENT");
//const Detailventeservice = require("../../models/Detailventeservice");
//const Vente_service = require("../../models/Vente_service");
//const STATUT_VENTE_SERVICE = require("../../constants/STATUT_VENTE_SERVICE");



// const findCoutRevenuProfitDette = async (req, res) => {
//   try {
//     const { startDate } = req.query;
//     const timezone = req.headers.timezone || DEFAULT_TIMEZONE;
//     moment.tz.setDefault(timezone);

//     const startDateFormat = moment
//       .tz(startDate || new Date(), timezone)
//       .startOf("day")
//       .format("YYYY-MM-DD HH:mm:ss");
//     const endDateFormat = moment
//       .tz(startDate || new Date(), timezone)
//       .endOf("day")
//       .format("YYYY-MM-DD HH:mm:ss");

//     const dateWhere = {
//       DATE_INSERTION: {
//         [Op.between]: [startDateFormat, endDateFormat],
//       },
//     };

//     // Filtrer les ventes valides
//     const finddetailVente = await DetailVente.findAll({
//       where: { [Op.and]: [dateWhere] },
//       include: {
//         model: Vente,
//         as: "venteAccessoire",
//         required: true,
//         where: {
//           ID_STATUT_VENTE: {
//             [Op.in]: [
//               STATUT_VENTE.TOTALEMENT_PAYE,
//               STATUT_VENTE.PARTIELLEMENT_PAYE,
//               STATUT_VENTE.VENTE_VALIDE,
//               STATUT_VENTE.TERMINE,
//             ],
//           },
//         },
//       },
//     });

//     const idsventes = finddetailVente.map(
//       (idv) => idv.venteAccessoire.ID_VENTE
//     );
//     console.log(idsventes, "idsventesidsventesidsventes");

//     // Calcul du coût total des accessoires vendus
//     const CoutTotalVendu = finddetailVente.reduce((total, detail) => {
//       return (
//         total +
//         (parseFloat(detail.QUANTITE) || 0) *
//           (parseFloat(detail.PRIX_ACHAT) || 0)
//       );
//     }, 0);

//     console.log(CoutTotalVendu, "Montant Achats");

//     // Récupérer les paiements valides
//     const finddetailPaiement = await Details_paiements.findAll({
//       where: { [Op.and]: [dateWhere] },
//       include: [
//         {
//           model: Paiement,
//           as: "paiem",
//           required: true,
//           include: [
//             {
//               model: Statut_payment,
//               as: "statut_paiement",
//               required: true,
//               where: {
//                 ID_STATUT_PAIEMENT: {
//                   [Op.in]: [
//                     STATUT_PAYEMENT.PAYE,
//                     STATUT_PAYEMENT.PARTIELLEMENT_PAYEE,
//                     STATUT_PAYEMENT.TERMINE,
//                   ],
//                 },
//               },
//             },
//             {
//               model: Vente,
//               as: "venteP",
//               required: true,
//               where: {
//                 ID_VENTE: {
//                   [Op.in]: idsventes,
//                 },
//               },
//             },
//           ],
//         },
//       ],
//     });

//     // console.log(finddetailVente,'finddetailVentlVentefinddetailVentefinddetailVente');
//     // Calcul du revenu total basé uniquement sur les paiements valides
//     const RevenuTotale = finddetailVente.reduce((total, detail) => {
//       if (detail?.QUANTITE && detail?.PRIX_UNIT) {
//         return (
//           total +
//           (parseFloat(detail.QUANTITE) || 0) *
//             (parseFloat(detail.PRIX_UNIT) || 0)
//         );
//       }
//       return total;
//     }, 0);

//     console.log(RevenuTotale, "Revenu Total");

//     // Profit brut = revenu - coût
//     const ProfitBrut = RevenuTot - CoutTotalVendu;

//     // Récupération des dettes (RESTE_A_PAYE)
//     const finddetailVentedette = await DetailVente.findAll({
//       where: { [Op.and]: [dateWhere] },
//       include: {
//         model: Vente,
//         as: "venteAccessoire",
//         required: true,
//         where: {
//           ID_STATUT_VENTE: {
//             [Op.in]: [
//               STATUT_VENTE.PARTIELLEMENT_PAYE,
//               STATUT_VENTE.VENTE_VALIDE,
//             ],
//           },
//         },
//       },
//     });

//     const DetteData = [
//       ...new Set(
//         finddetailVentedette.map(
//           (d) => parseFloat(d.venteAccessoire?.RESTE_A_PAYE) || 0
//         )
//       ),
//     ].reduce((total, reste) => total + reste, 0);

//     res.status(RESPONSE_CODES.OK).json({
//       statusCode: RESPONSE_CODES.OK,
//       httpStatus: RESPONSE_STATUS.OK,
//       message: "Valeurs calculées avec succès",
//       result: {
//         CoutTotalVendu,
//         RevenuTot,
//         ProfitBrut,
//         DetteData,
//       },
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
//       statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
//       httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
//       message: "Erreur interne du serveur",
//     });
//   }
// };

// const findCoutRevenuProfitDette111111111111 = async (req, res) => {
//   try {
//     const { startDate } = req.query;
//     const timezone = req.headers.timezone || DEFAULT_TIMEZONE;
//     moment.tz.setDefault(timezone);

//     const startDateFormat = moment
//       .tz(startDate || new Date(), timezone)
//       .startOf("day")
//       .format("YYYY-MM-DD HH:mm:ss");
//     const endDateFormat = moment
//       .tz(startDate || new Date(), timezone)
//       .endOf("day")
//       .format("YYYY-MM-DD HH:mm:ss");

//     const dateWhere = {
//       DATE_INSERTION: {
//         [Op.between]: [startDateFormat, endDateFormat],
//       },
//     };

//     // Filtrer les ventes valides
//     const finddetailVente = await DetailVente.findAll({
//       where: { [Op.and]: [dateWhere] },
//       include: {
//         model: Vente,
//         as: "venteAccessoire",
//         required: true,
//         where: {
//           ID_STATUT_VENTE: {
//             [Op.in]: [
//               STATUT_VENTE.TOTALEMENT_PAYE,
//               STATUT_VENTE.PARTIELLEMENT_PAYE,
//               STATUT_VENTE.VENTE_VALIDE,
//               STATUT_VENTE.TERMINE,
//             ],
//           },
//         },
//       },
//     });

//     const finddat = finddetailVente.map((dt) => dt.ID_VENTE);

//     // Calcul du coût total des accessoires vendus
//     const CoutTotalVendu = finddetailVente.reduce((total, detail) => {
//       return (
//         total +
//         (parseFloat(detail.QUANTITE) || 0) *
//           (parseFloat(detail.PRIX_ACHAT) || 0)
//       );
//     }, 0);
//     console.log(CoutTotalVendu, "Montant payes hors ventes annuler");

//     // Récupérer les paiements valides
//     const finddetailPaiement = await Details_paiements.findAll({
//       where: { [Op.and]: [dateWhere] },
//       include: [
//         {
//           model: Paiement,
//           as: "paiem",
//           required: true,
//           include: [
//             {
//               model: Vente,
//               as: "venteP",
//               required: true,
//               where: {},
//             },
//           ],
//           include: [
//             {
//               model: Statut_payment,
//               as: "statut_paiement",
//               required: true,
//               where: {
//                 ID_STATUT_PAIEMENT: {
//                   [Op.in]: [
//                     STATUT_PAYEMENT.PAYE,
//                     STATUT_PAYEMENT.PARTIELLEMENT_PAYEE,
//                     STATUT_PAYEMENT.TERMINE,
//                   ],
//                 },
//               },
//             },
//           ],
//         },
//       ],
//     });
//     const RevenuTot = finddetailPaiement.reduce((total, detail) => {
//       return total + (parseFloat(detail.MONTANT_PAYE) || 0);
//     }, 0);

//     console.log(RevenuTot, "Montant total payes Hors les paiement annuler");

//     // Calcul du revenu total basé uniquement sur les paiements valides
//     // const RevenuTot =CoutTotalPaye
//     //  finddetailVente.reduce((total, detail) => {
//     //   if (detail?.QUANTITE && detail?.PRIX_UNIT) {
//     //     return (total + parseFloat(CoutTotalPaye));
//     //   }
//     //   return total;
//     // }, 0);

//     console.log(RevenuTot, "Revenu Total");

//     // Profit brut = revenu - coût
//     const ProfitBrut = RevenuTot - CoutTotalVendu;

//     // Récupération des dettes (RESTE_A_PAYE)
//     const finddetailVentedette = await DetailVente.findAll({
//       where: { [Op.and]: [dateWhere] },
//       include: {
//         model: Vente,
//         as: "venteAccessoire",
//         required: true,
//         where: {
//           ID_STATUT_VENTE: {
//             [Op.in]: [
//               STATUT_VENTE.PARTIELLEMENT_PAYE,
//               STATUT_VENTE.VENTE_VALIDE,
//             ],
//           },
//         },
//       },
//     });

//     const DetteData = [
//       ...new Set(
//         finddetailVentedette.map(
//           (d) => parseFloat(d.venteAccessoire?.RESTE_A_PAYE) || 0
//         )
//       ),
//     ].reduce((total, reste) => total + reste, 0);

//     res.status(RESPONSE_CODES.OK).json({
//       statusCode: RESPONSE_CODES.OK,
//       httpStatus: RESPONSE_STATUS.OK,
//       message: "Valeurs calculées avec succès",
//       result: {
//         CoutTotalVendu,
//         RevenuTot,
//         ProfitBrut,
//         DetteData,
//       },
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
//       statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
//       httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
//       message: "Erreur interne du serveur",
//     });
//   }
// };


/**
 * permet de faire les rapport des revenus par annee
 * @author leonard <leonard@inoviatech.com>
 * @param {express.Request} req
 * @param {express.Response} res
 * @date 18/02/2023
 *
 */

const revenutotalparAnnee = async (req, res) => {
  try {
    const { startDate: dates } = req.query;
    const timezone = req.headers.timezone || DEFAULT_TIMEZONE;

    // Génération des 5 dernières années, incluant l'année en cours
    const categories = Array.from({ length: 5 }, (_, i) =>
      (moment().year() + i - 2).toString()
    );

    // Normalisation de la date d'entrée (évite l'erreur de format)
    const startDate = moment
      .tz(dates ? dates : moment().format(), timezone)
      .startOf("year")
      .format("YYYY-MM-DD HH:mm:ss");

    const endDate = moment
      .tz(dates ? dates : moment().format(), timezone)
      .endOf("year")
      .format("YYYY-MM-DD HH:mm:ss");

    // Récupération des revenus totaux sur la période correcte
    const revenu_total = await DetailVente.findAll({
      where: {
        DATE_INSERTION: {
          [Op.between]: [startDate, endDate],
        },
      },
      include: {
        model: Vente,
        as: "venteAccessoire",
        required: true,
        where: {
          ID_STATUT_VENTE: {
            [Op.in]: [
              STATUT_VENTE.TERMINE,
              STATUT_VENTE.PARTIELLEMENT_PAYE,
              STATUT_VENTE.TOTALEMENT_PAYE,
              STATUT_VENTE.VENTE_VALIDE,
            ],
          },
        },
      },
    });

    // Organisation des revenus par année
    const revenuData = categories.map((year) => {
      const yearDebut = moment
        .tz({ year: parseInt(year), month: 0, day: 1 }, timezone) // Premier jour de l'année
        .startOf("year")
        .format("YYYY-MM-DD HH:mm:ss");

      const yearFin = moment
        .tz({ year: parseInt(year), month: 11, day: 31 }, timezone) // Dernier jour de l'année
        .endOf("year")
        .format("YYYY-MM-DD HH:mm:ss");

      const revenuYear = revenu_total.filter((rvh) =>
        moment(rvh.DATE_INSERTION).isBetween(yearDebut, yearFin)
      );

      return {
        annee: year,
        revenuAnnuel: revenuYear,
      };
    });

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les revenus totaux par année",
      result: {
        revenuData,
        categories,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

/**
 * permet de faire les rapport des revenus du mois en cours
 * @author leonard <leonard@inoviatech.com>
 * @param {express.Request} req
 * @param {express.Response} res
 * @date 18/02/2023
 *
 */
const revenutDuMoisEncours = async (req, res) => {
  try {
    const { startDate: mois } = req.query;
    const timezone = req.headers.timezone || DEFAULT_TIMEZONE;

    // Calcul du début et de la fin du mois en tenant compte du fuseau horaire
    const debutMois = moment
      .tz(mois ? mois : new Date(), timezone)
      .startOf("month") // Premier jour du mois
      .format("YYYY-MM-DD HH:mm:ss"); // Format sans décalage

    const finMois = moment
      .tz(mois ? mois : new Date(), timezone)
      .endOf("month") // Dernier jour du mois
      .format("YYYY-MM-DD HH:mm:ss"); // Format sans décalage

    // Récupération des revenus du mois en cours
    const revenuTotal = await DetailVente.findAll({
      where: {
        DATE_INSERTION: {
          [Op.between]: [debutMois, finMois], // Plage du mois en cours
        },
      },
      include: {
        model: Vente,
        as: "venteAccessoire",
        required: true,
        where: {
          ID_STATUT_VENTE: {
            [Op.in]: [
              STATUT_VENTE.TERMINE,
              STATUT_VENTE.PARTIELLEMENT_PAYE,
              STATUT_VENTE.TOTALEMENT_PAYE,
              STATUT_VENTE.VENTE_VALIDE,
            ],
          },
        },
      },
    });

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les revenus totaux du mois en cours",
      result: {
        montantTotalData: revenuTotal,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

/**
 * permet de faire les rapport des revenus du mois dernier
 * @author leonard <leonard@inoviatech.com>
 * @param {express.Request} req
 * @param {express.Response} res
 * @date 18/02/2023
 *
 */

const revenuDuMoisDernier = async (req, res) => {
  try {
    const { startDate: mois } = req.query;
    const timezone = req.headers.timezone || DEFAULT_TIMEZONE;

    // Calcul du début et de la fin du mois dernier en tenant compte du fuseau horaire
    const debutMoisDernier = moment
      .tz(mois ? mois : new Date(), timezone)
      .subtract(1, "months") // Retirer 1 mois
      .startOf("month") // Premier jour du mois dernier
      .format("YYYY-MM-DD HH:mm:ss"); // Format sans décalage

    const finMoisDernier = moment
      .tz(mois ? mois : new Date(), timezone)
      .subtract(1, "months") // Retirer 1 mois
      .endOf("month") // Dernier jour du mois dernier
      .format("YYYY-MM-DD HH:mm:ss"); // Format sans décalage

    // Récupération des ventes avec statut valide
    const findVentes = await Vente.findAll({
      attributes: ["ID_VENTE"],
      where: {
        ID_STATUT_VENTE: {
          [Op.in]: [
            STATUT_VENTE.TERMINE,
            STATUT_VENTE.PARTIELLEMENT_PAYE,
            STATUT_VENTE.TOTALEMENT_PAYE,
            STATUT_VENTE.VENTE_VALIDE,
          ],
        },
      },
    });

    const idStatutVente = findVentes.map((v) => v.ID_VENTE);

    // Récupération des revenus du mois dernier
    const revenuTotalMoisDernier = await DetailVente.findAll({
      where: {
        DATE_INSERTION: {
          [Op.between]: [debutMoisDernier, finMoisDernier], // Plage du mois dernier
        },
        ID_VENTE: {
          [Op.in]: idStatutVente, // Filtrage par statut de vente valide
        },
      },
    });

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les revenus totaux du mois dernier",
      result: {
        montantTotalData: revenuTotalMoisDernier,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

/**
 * permet de faire les rapport des revenu total,recouvrement,dette
 * @author leonard <leonard@inoviatech.com>
 * @param {express.Request} req
 * @param {express.Response} res
 * @date 19/02/2025
 *
 */

const rapportRECOUVRRevenuDette = async (req, res) => {
  try {
    const { startDate } = req.query;
    const timezone = req.headers.timezone || DEFAULT_TIMEZONE;

    // Correction : utilisation du fuseau horaire directement sans manipulation de décalage manuel
    const startDateFormat = moment
      .tz(startDate ? startDate : new Date(), timezone)
      .set("hours", 0)
      .set("minutes", 0)
      .set("seconds", 0)
      .format("YYYY-MM-DD HH:mm:ss");

    const endDateFormat = moment
      .tz(startDate ? startDate : new Date(), timezone)
      .set("hours", 23)
      .set("minutes", 59)
      .set("seconds", 59)
      .format("YYYY-MM-DD HH:mm:ss");

    const dateWhere = {
      DATE_INSERTION: {
        [Op.between]: [startDateFormat, endDateFormat],
      },
    };

    // Revenu total des ventes directes
    // const revenuTotal = await Details_paiements.findAll({
    //   where: {
    //     [Op.and]:
    //     [dateWhere,
    //       {
    //         ETAT: 0
    //        }

    //     ],
    //   },
    //   include: {
    //     model: Paiement,
    //     as: "paiem",
    //     required: true,

    //   },
    //   include: [
    //     {
    //       model: Statut_payment,
    //       as: 'statut_paiement', // doit correspondre à l'alias défini dans l'association
    //       required: true,
    //       where: {
    //         ID_STATUT_PAIEMENT: {
    //           [Op.in]: [
    //             STATUT_PAYEMENT.PAYE,
    //             STATUT_PAYEMENT.PARTIELLEMENT_PAYEE,
    //             STATUT_PAYEMENT.TERMINE
    //           ]
    //         }
    //       }
    //     }
    //       ]
    // });
    const revenuTotal = await Details_paiements.findAll({
      where: {
        [Op.and]: [dateWhere, { ETAT: 0 }],
      },
      include: [
        {
          model: Paiement,
          as: "paiem",
          required: true,
          include: [
            {
              model: Statut_payment,
              as: "statut_paiement", // doit correspondre à l'alias défini dans l'association
              required: true,
              where: {
                ID_STATUT_PAIEMENT: {
                  [Op.in]: [
                    STATUT_PAYEMENT.PAYE,
                    STATUT_PAYEMENT.PARTIELLEMENT_PAYEE,
                    STATUT_PAYEMENT.TERMINE,
                  ],
                },
              },
            },
          ],
        },
      ],
    });

    

    // Calcul des montants payés et remboursés
    const montantpaye = revenuTotal.reduce(
      (total, motp) => total + (parseFloat(motp.paiem?.MONTANT_PAYE) || 0),
      0
    );
    const montantRembourc = revenuTotal.reduce(
      (total, motr) => total + (parseFloat(motr.paiem?.MONTANT_REN) || 0),
      0
    );

    // Revenu total
    const RevenuTotal = montantpaye - montantRembourc;

    // Recouvrement total
    const revenuTotalrecouvr = await Details_paiements.findAll({
      //   where: {
      //     [Op.and]: [dateWhere, { ETAT: 1 }],
      //   },
      // });
      where: {
        [Op.and]: [dateWhere, { ETAT: 1 }],
      },
      include: [
        {
          model: Paiement,
          as: "paiem",
          required: true,
          include: [
            {
              model: Statut_payment,
              as: "statut_paiement", // doit correspondre à l'alias défini dans l'association
              required: true,
              where: {
                ID_STATUT_PAIEMENT: {
                  [Op.in]: [
                    STATUT_PAYEMENT.PAYE,
                    STATUT_PAYEMENT.PARTIELLEMENT_PAYEE,
                    STATUT_PAYEMENT.TERMINE,
                  ],
                },
              },
            },
          ],
        },
      ],
    });

    const sommeMontantrecouvrement = revenuTotalrecouvr.reduce(
      (total, paiement) => total + parseFloat(paiement.MONTANT_PAYE),
      0
    );

    // Trouver les dettes
    const finddetailVentedette = await DetailVente.findAll({
      where: { [Op.and]: [dateWhere] },
      include: {
        model: Vente,
        as: "venteAccessoire",
        required: true,
        where: {
          ID_STATUT_VENTE: {
            [Op.in]: [
              STATUT_VENTE.PARTIELLEMENT_PAYE,
              STATUT_VENTE.VENTE_VALIDE,
            ],
          },
        },
      },
    });

    // Calcul des dettes
    const DetteData = [
      ...new Set(
        finddetailVentedette.map(
          (rter) => parseFloat(rter.venteAccessoire?.RESTE_A_PAYE) || 0
        )
      ),
    ] // Deduplication des dettes
      .reduce((total, resteAPayer) => total + resteAPayer, 0);

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les revenus, dettes et recouvrements",
      result: {
        RevenuTotal,
        sommeMontantrecouvrement,
        DetteData,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

/**
 * permet de faire les rapport des revenu des ventetypemedicament
 * @author leonard <leonard@inoviatech.com>
 * @param {express.Request} req
 * @param {express.Response} res
 * @date 19/02/2025
 *
 */

const getDetailsByType = async (req, res) => {
  const { type, startDate } = req.query;
  const timezone = req.headers.timezone || DEFAULT_TIMEZONE;

  const start = moment
    .tz(startDate, timezone)
    .startOf("day")
    .format("YYYY-MM-DD HH:mm:ss");
  const end = moment
    .tz(startDate, timezone)
    .endOf("day")
    .format("YYYY-MM-DD HH:mm:ss");

  const whereDate = {
    DATE_INSERTION: {
      [Op.between]: [start, end],
    },
  };

  try {
    let data = [];

    if (type === "vente_directe") {
      data = await Details_paiements.findAll({
        where: {
          [Op.and]: [whereDate, { ETAT: 0 }],
        },
        include: [
          { model: Paiement,
             as: "paiem"
             }
            ],
      });
      
    } else 
    if (type === "recouvrement") {
      data = await Details_paiements.findAll({
        where: {
          [Op.and]: 
          [whereDate, 
            { ETAT: 1 }],
        },
        include: [
          { model: Paiement, 
            as: "paiem"
           }],
      });
    } 
    else 
 
    

if (type === "dette") {
  data = await DetailVente.findAll({
    where: { [Op.and]: [whereDate] }, // Filtre sur la date
    include: [
      {
        model: Stock,
        as: "stockV", // Alias pour la relation entre DetailVente et Stock
        include: [
          {
            model: Accessoires,
            as: "accessoires", // Alias pour la relation entre Stock et Accessoires
            attributes: ['NOM_ACCESSOIRE'], // Récupère seulement le nom de l'accessoire
          }
        ]
      },
      {
        model: Vente,
        as: "venteAccessoire",
        required: true,
        where: {
          ID_STATUT_VENTE: {
            [Op.in]: [
              STATUT_VENTE.PARTIELLEMENT_PAYE,
              STATUT_VENTE.VENTE_VALIDE,
              
            ]
          }
        }
      }
    ],
  });
  
}    
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les  dettes des accessoires",
      result: data
       
      
    });
  } 
  catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

const ventetypemedicament = async (req, res) => {
  const { startDate } = req.query;
  const timezone = req.headers.timezone || DEFAULT_TIMEZONE;

  // Correction : Utilisation du fuseau horaire directement sans manipulation manuelle du décalage
  const startDateFormat = moment
    .tz(startDate ? startDate : new Date(), timezone)
    .set("hours", 0)
    .set("minutes", 0)
    .set("seconds", 0)
    .format("YYYY-MM-DD HH:mm:ss");

  const endDateFormat = moment
    .tz(startDate ? startDate : new Date(), timezone)
    .set("hours", 23)
    .set("minutes", 59)
    .set("seconds", 59)
    .format("YYYY-MM-DD HH:mm:ss");

  const dateWhere = {
    DATE_INSERTION: {
      [Op.between]: 
      [startDateFormat, 
        endDateFormat],
    },
  };
};

/**
 * Permet d'afficher les 5 melleurs fournisseurs qui ont fournisses beaucoup
 * @param {express.Request} req
 * @param {express.Response} res
 * @author leonard <leohab@inoviatech.com>
 * @date 21/02/2025
 */

const top5Fournisseurs = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const timezone = req.headers.timezone || DEFAULT_TIMEZONE;
    let dateWhere = {};

    // Correction : Utilisation du fuseau horaire directement sans manipulation manuelle du décalage
    if (startDate) {
      const startDateFormat = moment
        .tz(startDate, timezone)
        .set("hours", 0)
        .set("minutes", 0)
        .set("seconds", 0)
        .format("YYYY-MM-DD HH:mm:ss");

      const endDateFormat = endDate
        ? moment
            .tz(endDate, timezone)
            .set("hours", 23)
            .set("minutes", 59)
            .set("seconds", 59)
            .format("YYYY-MM-DD HH:mm:ss")
        : moment
            .tz(new Date(), timezone)
            .set("hours", 23)
            .set("minutes", 59)
            .set("seconds", 59)
            .format("YYYY-MM-DD HH:mm:ss");

      dateWhere = {
        DATE_ENREGISTREMENT: {
          [Op.between]: [startDateFormat, endDateFormat],
        },
      };
    }

    // Trouver les fournisseurs
    const fourniss = await Fournisseur.findAll({
      attributes: [`IDFOURNISSEUR`, `NOM_COMPLET`],
    });

    // Trouver l'id des fournisseurs
    const IdsFourniseurs = fourniss.map((fn) => fn.toJSON().IDFOURNISSEUR);

    // Trouver tous les détails des commandes
    const AllDetailscommandes = await Detailscommande.findAll({
      include: {
        model: Commande,
        as: "commande",
        required: false,
        where: {
          [Op.and]: [
            {
              ID_FOURNISSEUR: {
                [Op.in]: IdsFourniseurs,
              },
            },
            {
              IDSTATUT_CMD_ACCESSOIRES: {
                [Op.in]: [
                  STATUT_COMMANDE_ACCESS.EN_ATTENTE_DE_RECEPTION,
                  STATUT_COMMANDE_ACCESS.VALIDEE,
                  STATUT_COMMANDE_ACCESS.EN_COURS,
                ],
              },
            },
          ],
        },
      },
    });

    // Compter les commandes des médicaments faites par fournisseur
    const CountcommnadePrds = fourniss.map((commnadecountProduit) => {
      const fournIds = commnadecountProduit.toJSON();
      const Findcommandeproduits = AllDetailscommandes.filter(
        (cmdemedicat) =>
          fournIds?.IDFOURNISSEUR == cmdemedicat?.commande?.ID_FOURNISSEUR
      );
      return {
        produitscommde: fournIds,
        CountCmmde: Findcommandeproduits.length,
      };
    });

    // Trier par ordre décroissant les produits en fonction du nombre de commandes
    const sortedproduits = CountcommnadePrds.sort(
      (a, b) => b.CountCmmde - a.CountCmmde
    );

    // Obtenir les 5 meilleurs fournisseurs
    const top5Fournisseurs = sortedproduits.slice(0, 5);

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les 5 fournisseurs des Accessoires",
      resultat: {
        top10produits: top5Fournisseurs,
        nbrAllCommndes: AllDetailscommandes.length,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};
const top5Clients = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const timezone = req.headers.timezone || DEFAULT_TIMEZONE;
    let dateWhere = {};

    // Gestion des dates
    if (startDate) {
      const startDateFormat = moment
        .tz(startDate, timezone)
        .set("hours", 0)
        .set("minutes", 0)
        .set("seconds", 0)
        .format("YYYY-MM-DD HH:mm:ss");

      const endDateFormat = endDate
        ? moment
            .tz(endDate, timezone)
            .set("hours", 23)
            .set("minutes", 59)
            .set("seconds", 59)
            .format("YYYY-MM-DD HH:mm:ss")
        : moment
            .tz(new Date(), timezone)
            .set("hours", 23)
            .set("minutes", 59)
            .set("seconds", 59)
            .format("YYYY-MM-DD HH:mm:ss");

      dateWhere = {
        DATE_INSERTION: {
          [Op.between]: [startDateFormat, endDateFormat],
        },
      };
    }

    // Trouver les clients
    const clients = await Client.findAll({
      attributes: [`ID_CLIENT`, `NOM_CLIENT`],
    });

    // Trouver l'id des clients
    const IdsClients = clients.map((client) => client.toJSON().ID_CLIENT);

    // Trouver tous les détails des ventes
    const AllDetailscommandes = await DetailVente.findAll({
      include: {
        model: Vente,
        as: "venteAccessoire",
        required: false,
        where: {
          [Op.and]: [
            {
              ID_CLIENT: {
                [Op.in]: IdsClients,
              },
            },
            {
              // ID_STATUT_VENTE: {
              //   [Op.in]: [
              //     STATUT_VENTE.PARTIELLEMENT_PAYE,
              //     STATUT_VENTE.TOTALEMENT_PAYE,
              //     STATUT_VENTE.EN_BROUILLON,
              //   ],
              // },
              ID_STATUT_VENTE: {
                [Op.not]: STATUT_VENTE.ANNULE,
              },
            },
            dateWhere, // Ajout de la condition de date
          ],
        },
      },
    });

    // Compter les ventes faites par client
    const CountCommandeClients = clients.map((client) => {
      const clientIds = client.toJSON();
      const FindCommandeProduits = AllDetailscommandes.filter(
        (cmd) => clientIds?.ID_CLIENT === cmd?.venteAccessoire?.ID_CLIENT
      );

      return {
        client: clientIds,
        CountCmmde: FindCommandeProduits.length,
      };
    });

    // Trier par ordre décroissant en fonction du nombre de ventes
    const sortedClients = CountCommandeClients.sort(
      (a, b) => b.CountCmmde - a.CountCmmde
    );

    // Obtenir les 5 meilleurs clients
    const top5Clients = sortedClients.slice(0, 5);

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les 5 meilleurs clients",
      resultat: {
        topClients: top5Clients,
        nbrAllCommndes: AllDetailscommandes.length,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

/**
 * Permet d'afficher les 10 melleurs medicaments les plus vendus
 * @param {express.Request} req
 * @param {express.Response} res
 * @author leonard <leohab@inoviatech.com>
 * @date 21/02/2025
 */

const top10Accessoires = async (req, res) => {
  try {
    const { startDate } = req.query;
    const timezone = req.headers.timezone || DEFAULT_TIMEZONE;

    // Correction : Utilisation du fuseau horaire sans manipulation manuelle du décalage
    const startDateFormat = moment
      .tz(startDate ? startDate : new Date(), timezone)
      .set("hours", 0)
      .set("minutes", 0)
      .set("seconds", 0)
      .format("YYYY-MM-DD HH:mm:ss");

    const endDateFormat = moment
      .tz(startDate ? startDate : new Date(), timezone)
      .set("hours", 23)
      .set("minutes", 59)
      .set("seconds", 59)
      .format("YYYY-MM-DD HH:mm:ss");

    const dateWhere = {
      DATE_INSERTION: {
        [Op.between]: [startDateFormat, endDateFormat],
      },
    };

    // Trouver les médicaments
    const medica = await Accessoires.findAll({
      attributes: [`ID_ACCESSOIRE`, `NOM_ACCESSOIRE`],
    });

    // Trouver l'id des médicaments
    const IdsMedicaments = medica.map((md) => md.toJSON().ID_ACCESSOIRE);

    // Trouver tous les détails des ventes
    const AllDetailsventes = await DetailVente.findAll({
      include: [
        {
          model: Vente,
          as: "venteAccessoire",
          required: false,
          where: {
            ID_STATUT_VENTE: {
              [Op.in]: [
                STATUT_VENTE.PARTIELLEMENT_PAYE,
                STATUT_VENTE.TERMINE,
                STATUT_VENTE.TOTALEMENT_PAYE,
              ],
            },
          },
        },
        {
          model: Stock,
          as: "stockV",
          required: false,
          where: {
            ID_ACCESSOIRES: {
              [Op.in]: IdsMedicaments,
            },
          },
        },
      ],
    });

    // Compter les médicaments vendus
    const CountmedicamentsVendus = medica.map((mdcount) => {
      const medicIds = mdcount.toJSON();
      const Findmedicatsids = AllDetailsventes.filter(
        (cmdemedicat) =>
          medicIds?.ID_ACCESSOIRE == cmdemedicat?.stockV?.ID_MEDICAMENT
      );
      return {
        produitscommde: medicIds,
        CountCmmde: Findmedicatsids.length,
      };
    });

    // Trier par ordre décroissant les produits en fonction du nombre de médicaments
    const sortedproduits = CountmedicamentsVendus.sort(
      (a, b) => b.CountCmmde - a.CountCmmde
    );

    // Obtenir les 10 meilleurs médicaments
    const top10Medicaments = sortedproduits.slice(0, 10);

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les 10 Accessoires les plus vendus",
      resultat: {
        top10produits: top10Medicaments,
        nbrAllCommndes: AllDetailsventes.length,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

/**
 * Fonction Permet de compte le nombre des medicaments perimes dans le stock
 * @param {express.Request} req
 * @param {express.Response} res
 * @author leonard <habiyakareleonard2019@gmail.com>
 * @date 23/02/2025
 */
const counterMedicamentsPerimes = async (req, res) => {
  try {
    //fonction pour trouver le nombre des medicaments
    const comptermedicats = await Stock_receptionner.count({
      where: {
        IS_EXPIRATE_MEDIC: 1,
      },
    });

    //fonction pour trouver le nombre des stocks de rupture
    const compterStockrupture = await Stock_receptionner.count({
      include: {
        model: Stock,
        as: "stockdata",
        required: false,
        where: {
          QUANTITE_DISPONIBLE: 0,
        },
      },
    });

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Etat du stock",
      result: {
        comptermedicats,
        compterStockrupture,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

// /**
//  *rapport pour l'etat du stock des matieres premieres
//  * @param {express.Request} req
//  * @param {express.Response} res
//  * @author leonard <leohab@inoviatech.com>
//  * @date 11/012/2024
//  */
// const rapportStockmp = async (req, res) => {
//   try {

//     //trouver les stock initiales
//     const FindStockInitile = await Stockock_matiere_premiere.count({
//       where: {
//         [Op.and]: [{
//           QUANTITE_MP: 0
//         },
//         { PRIX_UNITAIRE_MP: 0 }
//         ]
//       }
//     })

//     //trouver les stocks en stock
//     const FindEnstock = await Stockock_matiere_premiere.count({
//       where: {
//         [Op.and]: [
//           {
//             QUANTITE_MP: {
//               [Op.gt]: 10 //quantite superieur  a 10
//             }
//           },
//           {
//             PRIX_UNITAIRE_MP: {
//               [Op.gt]: 0 //prix unitaire superieur  a 0
//             }
//           }
//         ]
//       }
//     });

//     //trouver les stocks en rupture
//     const FindEnstockrupture = await Stockock_matiere_premiere.count({
//       where: {
//         [Op.and]: [
//           {
//             QUANTITE_MP: {
//               [Op.lte]: 10 //quantite inferieur ou egale a 10
//             }
//           },
//           {
//             PRIX_UNITAIRE_MP: {
//               [Op.gt]: 0 // prix unitaire superieur a 0
//             }
//           }
//         ]
//       }
//     });

//     res.status(RESPONSE_CODES.OK).json({
//       statusCode: RESPONSE_CODES.OK,
//       httpStatus: RESPONSE_STATUS.OK,
//       message: "bon de commande",
//       result: {
//         FindStockInitile,
//         FindEnstock,
//         FindEnstockrupture
//       }
//     })

//   } catch (error) {
//     console.log(error)
//     res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
//       statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
//       httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
//       message: "Erreur interne du serveur, réessayer plus tard",
//     })

//   }
// }

// /**
//  * Permet d'afficher les 5 fournissuers choisi pour fournir les produits
//  * @param {express.Request} req
//  * @param {express.Response} res
//  * @author leonard <leohab@inoviatech.com>
//  * @date 11/12/2024
//  */

// const top5fournisseurs = async (req, res) => {
//   try {
//     const { startDate, endDate } = req.query

//     var dateWhere = {}
//     // Date filter
//     if (startDate) {
//       const startDateFormat = moment.tz(startDate, req.headers.timezone || DEFAULT_TIMEZONE).set("hours", 0).set("minutes", 0).set("seconds", 0).utc().format("YYYY-MM-DD HH:mm:ss")
//       const endDateFormat = endDate ?
//         moment.tz(endDate, req.headers.timezone || DEFAULT_TIMEZONE).set("hours", 23).set("minutes", 59).set("seconds", 59).utc().format("YYYY-MM-DD HH:mm:ss") :
//         moment.tz(new Date(), req.headers.timezone || DEFAULT_TIMEZONE).set("hours", 23).set("minutes", 59).set("seconds", 59).utc().format("YYYY-MM-DD HH:mm:ss")
//       dateWhere = {
//         DATE_INSERTION: {
//           [Op.between]: [startDateFormat, endDateFormat]
//         }
//       }
//     }

//     // trouver les fournisseurs
//     const fourniss = await Fournisseur.findAll({
//       attributes: [`ID_FOURNISSEUR`, `NOM_ENTITE`,`CHEF_ENTITE`],

//     })
//     //trouver l'id des fournisseurs
//     const IdspFournisseurs = fourniss.map(fourn => fourn.toJSON().ID_FOURNISSEUR)

//     //trouver tous les commandes
//     const AllCommnande = await Bon_de_commande_mp.findAll({
//       where: {
//         [Op.and]: [
//           {
//             ID_FOURNISSEUR: {
//               [Op.in]: IdspFournisseurs
//             }
//           },
//           dateWhere
//         ]

//       },

//     })

//     //compter les fournisseurs fournissant
//     const CountFournisseursPrds = fourniss.map(fournss => {
//       const fournIds = fournss.toJSON()
//       const FindFournissproduits = AllCommnande.filter(cmdeprduit => fournIds.ID_FOURNISSEUR == cmdeprduit.ID_FOURNISSEUR)
//       return {
//         fournIds,
//         Countfourn: FindFournissproduits.length
//       }
//     })

//     // Trier par order decroissant les fournisseurs en fonction du nombre de commandes des produits finis
//     const sortedFournisseurs = CountFournisseursPrds.sort((a, b) => b.Countfourn - a.Countfourn);
//     // Obtenir les 5  meilleurs fournisseurs
//     const top5Fournisseurs = sortedFournisseurs.slice(0, 5);

//     res.status(RESPONSE_CODES.OK).json({
//       statusCode: RESPONSE_CODES.OK,
//       httpStatus: RESPONSE_STATUS.OK,
//       message: "Les commandes de 5 top clients",
//       resultat: {
//         top5Fournisseurs,
//         nbrAllCommndes: AllCommnande.length

//       }
//     })
//   }
//   catch (error) {
//     console.log(error)
//     res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
//       statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
//       httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
//       message: "Erreur interne du serveur, réessayer plus tard"
//     })
//   }

// }

module.exports = {
  findCoutRevenuProfitDette,
  revenuDaysWeksMothsYear,
  rapportRevenuParWeeks,
  rapportRevenuParMois,
  revenutotalparAnnee,
  revenutDuMoisEncours,
  revenuDuMoisDernier,
  rapportRECOUVRRevenuDette,
  ventetypemedicament,
  top5Fournisseurs,
  top10Accessoires,
  counterMedicamentsPerimes,
  top5Clients,
  getDetailsByType
  // rapport_mensuelsapprovisionnement,
  // Etatboncommande,
  // top10produitscommandes,
  // EtatbonLivraison,
  // rapportStockmp,
  // top5fournisseurs
};
const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const { Op } = require("sequelize")
const Sequelize = require('sequelize');
// const moment = require('moment');
const moment = require('moment-timezone')
require('moment/locale/fr'); // Importer la locale française
// Configurer Moment pour utiliser la locale française
moment.locale('fr');
const { DEFAULT_TIMEZONE } = require("../../config/app");

const DetailVente = require("../../models/Details_Vente");
const Vente = require("../../models/Ventes");
const STATUT_VENTE = require("../../constants/STATUT_VENTE");
const Paiement = require("../../models/Paiement");
const Details_paiements = require("../../models/Details_paiements");
//const Motif_vente = require("../../models/Motif_vente");
const Fournisseur = require("../../models/Fournisseur");
const Detailscommande = require("../../models/Detailscommande");
const Commande = require("../../models/Commande");

const Stock = require("../../models/Stock");
//const Stock_receptionner = require("../../models/Stock_receptionner");
//const Detailventeservice = require("../../models/Detailventeservice");
//const Vente_service = require("../../models/Vente_service");
////const STATUT_VENTE_SERVICE = require("../../constants/STATUT_VENTE_SERVICE");
const Accessoires = require("../../models/Accessoires");
const STATUT_COMMANDE_ACCESS = require("../../constants/STATUT_COMMANDE_ACCESS");




/**
 * permet de trouver cout total des medicament vendu, revenu, profit brut et dette
 * @author leonard <leohab@inoviatech.com>
 * @param {express.Request} req
 * @param {express.Response} res
 * @date 12/02/2024
 *
 */


const findCoutRevenuProfitDette = async (req, res) => {
  try {
    const { startDate } = req.query;

    // // Définition du fuseau horaire
    // const timezone = req.headers.timezone || DEFAULT_TIMEZONE;

    // // Date filter sans conversion UTC pour éviter le décalage
    // const startDateFormat = moment.tz(startDate ? startDate : new Date(), timezone)
    //   .set("hours", 0)
    //   .set("minutes", 0)
    //   .set("seconds", 0)
    //   .format('YYYY-MM-DD HH:mm:ss');

    // const endDateFormat = moment.tz(startDate ? startDate : new Date(), timezone)
    //   .set("hours", 23)
    //   .set("minutes", 59)
    //   .set("seconds", 59)
    //   .format('YYYY-MM-DD HH:mm:ss');
      // Définition du fuseau horaire
      const timezone = req.headers.timezone || DEFAULT_TIMEZONE;
      // Forcer l'utilisation du bon fuseau horaire sur le serveur
      moment.tz.setDefault(timezone);
      // Date filter sans conversion UTC pour éviter le décalage
      const startDateFormat = moment.tz(startDate ? startDate : new Date(), timezone)
        .startOf("day")
        .format("YYYY-MM-DD HH:mm:ss");
  
      const endDateFormat = moment.tz(startDate ? startDate : new Date(), timezone)
        .endOf("day")
        .format("YYYY-MM-DD HH:mm:ss");

    const dateWhere = {
      DATE_INSERTION: {
        [Op.between]: [startDateFormat, endDateFormat]
      }
    };

    const finddetailVente = await DetailVente.findAll({
      where: {
        [Op.and]: [dateWhere]
      },
      include: {
        model: Vente,
        as: 'venteAccessoire',
        required: true,
        where: {
          [Op.and]: [
            {
              ID_STATUT_VENTE: {
                [Op.in]: [
                  STATUT_VENTE.TERMINE,
                  STATUT_VENTE.PARTIELLEMENT_PAYE,
                  STATUT_VENTE.TOTALEMENT_PAYE,
                  STATUT_VENTE.VENTE_VALIDE
                ]
              }
            }
          ]
        }
      }
    });

   


    // Calcul du coût total des médicaments vendus
    const CoutTotalVendu = finddetailVente.reduce((total, detailVente) => {
      if (detailVente?.QUANTITE && detailVente?.PRIX_ACHAT) {
        return total + parseFloat(detailVente.QUANTITE) * parseFloat(detailVente.PRIX_ACHAT);
      }
      return total;
    }, 0);

    // Calcul du revenu total
    const RevenuTot = finddetailVente.reduce((total, revenutota) => {
      if (revenutota?.QUANTITE && revenutota?.PRIX_UNIT) {
        return total + parseFloat(revenutota.QUANTITE) * parseFloat(revenutota.PRIX_UNIT);
      }
      return total;
    }, 0);

    // Calcul du profit brut
    const ProfitBrut = RevenuTot - CoutTotalVendu;

    // Récupération des dettes
    const finddetailVentedette = await DetailVente.findAll({
      where: {
        [Op.and]: [dateWhere]
      },
      include: {
        model: Vente,
        as: 'venteAccessoire',
        required: false,
        where: {
          [Op.and]: [
            {
              ID_STATUT_VENTE: {
                [Op.in]: [STATUT_VENTE.PARTIELLEMENT_PAYE, STATUT_VENTE.VENTE_VALIDE]
              }
            }
          ]
        }
      }
    });

    // Calcul de la somme des dettes
    const Resterapayer = finddetailVentedette.map(rter => parseFloat(rter.venteAccessoire?.RESTE_A_PAYE) || 0);
    const filteredResterapayer = Resterapayer.filter(reste => !isNaN(reste));
    const uniqueResterapayer = [...new Set(filteredResterapayer)];
    const DetteData = uniqueResterapayer.reduce((total, resteAPayer) => total + resteAPayer, 0);

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les valeurs pour les coûts totaux des médicaments vendus",
      result: {
        CoutTotalVendu,
        RevenuTot,
        ProfitBrut,
        DetteData
      }
    });

  } catch (error) {
    console.error(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayez plus tard"
    });
  }
};



/**
 * permet de faire les rapport des revenus
 * @author leonard <leonard@inoviatech.com>
 * @param {express.Request} req
 * @param {express.Response} res
 * @date 13/02/2023
 *
 */


const revenuDaysWeksMothsYear = async (req, res) => {
  try {
    const { startDate: dates } = req.query;
    const timezone = req.headers.timezone || DEFAULT_TIMEZONE;
    const categories = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));

    // Correction : suppression de .utc() pour éviter le décalage
    const startDate = moment.tz(dates ? dates : new Date(), timezone).startOf('day').format('YYYY-MM-DD HH:mm:ss');
    const endDate = moment.tz(dates ? dates : new Date(), timezone).endOf('day').format('YYYY-MM-DD HH:mm:ss');

    // Récupération des données de revenus
    const revenu_total = await DetailVente.findAll({
      where: {
        DATE_INSERTION: {
          [Op.between]: [startDate, endDate] // Utilisation de startDate et endDate avec le fuseau horaire
        }
      },
      include: {
        model: Vente,
        as: 'venteAccessoire',
        required: false,
        where: {
          ID_STATUT_VENTE: {
            [Op.in]: [
              STATUT_VENTE.TERMINE,
              STATUT_VENTE.PARTIELLEMENT_PAYE,
              STATUT_VENTE.TOTALEMENT_PAYE,
              STATUT_VENTE.VENTE_VALIDE
            ]
          }
        }
      }
    });

    // Revenu vente service
    // const findallDetailVenteservice = await Detailventeservice.findAll({
    //   where: {
    //     DATE_INSERTION: {
    //       [Op.between]: [startDate, endDate] // Utilisation de startDate et endDate avec le fuseau horaire
    //     }
    //   },
    //   include: [{
    //     model: Vente_service,
    //     as: 'venteservice',
    //     required: false,
    //     where: {
    //       ID_STATUT_VENTE_SERV: {
    //         [Op.in]: [
    //           STATUT_VENTE_SERVICE.PARTIELLEMENT_PAYEE,
    //           STATUT_VENTE_SERVICE.TOTALEMENT_PAYE
    //         ]
    //       }
    //     }
    //   }]
    // });

    const revenuData = categories.map(hour => {
      // Correction : suppression de .add(2, 'hours') et de .utc()
      const heureDebut = moment.tz(dates ? dates : new Date(), timezone)
        .set("hours", hour)
        .set("minutes", 0)
        .set("seconds", 0)
        .format('YYYY-MM-DD HH:mm:ss');

      const heureFin = moment.tz(dates ? dates : new Date(), timezone)
        .set("hours", hour)
        .set("minutes", 59)
        .set("seconds", 59)
        .format('YYYY-MM-DD HH:mm:ss');

      // Calcul des revenus de vente
      const revemuHeure = revenu_total.filter(rvh =>
        moment(rvh.DATE_INSERTION).isBetween(heureDebut, heureFin)
      );

      // Calcul des revenus de vente de service
      // const revemuHeureventeservice = findallDetailVenteservice.filter(rvh =>
      //   moment(rvh.DATE_INSERTION).isBetween(heureDebut, heureFin)
      // );

      return {
        revemuHeure,
        // revemuHeureventeservice
      };
    });

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les revenus totaux",
      result: {
        revenuData,
        categories
      }
    });
  } catch (error) {
    console.error(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayez plus tard"
    });
  }
};





/**
 * permet de faire les rapport des revenus par semaine
 * @author leonard <leohab@inoviatech.com>
 * @param {express.Request} req
 * @param {express.Response} res
 * @date 13/02/2024
 *
 */

const rapportRevenuParWeeks = async (req, res) => {
  try {
    const { startDateFilter, endDateFilter } = req.query;
    const joursSemaine = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
    const weeksReturn = [];
    const timezone = req.headers.timezone || DEFAULT_TIMEZONE;
    // Calcul des dates de la semaine en fonction de startDateFilter et endDateFilter
    if (startDateFilter) {
      let startDate = moment.tz(startDateFilter, timezone).startOf('week'); // Suppression de .utc()
      const endDate = endDateFilter ? moment.tz(endDateFilter, timezone).endOf('week') : moment().tz(timezone).endOf('week');

      // Récupération des jours de la semaine
      while (startDate <= endDate) {
        weeksReturn.unshift(joursSemaine[startDate.day()]); // Ajoute le jour de la semaine
        startDate.add(1, 'day'); // Ajoute 1 jour
      }
    } else {
      for (let i = 0; i < 7; i++) {
        weeksReturn.unshift(joursSemaine[moment().tz(timezone).subtract(i, 'days').day()]); // Suppression de .utc()
      }
    }

    const MontantTotal = [];

    // Traitement de chaque jour de la semaine pour calculer les revenus
    for (const dayOfWeek of weeksReturn) {
      // Calcul des dates de début et fin pour chaque jour de la semaine en fonction du fuseau horaire
      const debutWeek = moment().tz(timezone).day(dayOfWeek).startOf('day').format('YYYY-MM-DD HH:mm:ss');
      const finWeek = moment().tz(timezone).day(dayOfWeek).endOf('day').format('YYYY-MM-DD HH:mm:ss');

      // Récupération des revenus pour ce jour-là
      const revenuTotal = await DetailVente.findAll({
        where: {
          DATE_INSERTION: {
            [Op.between]: [debutWeek, finWeek] // Recherche entre la date de début et de fin pour ce jour
          }
        },
        include: {
          model: Vente,
          as: 'venteAccessoire',
          required: false,
          where: {
            ID_STATUT_VENTE: {
              [Op.in]: [
                STATUT_VENTE.TERMINE,
                STATUT_VENTE.PARTIELLEMENT_PAYE,
                STATUT_VENTE.TOTALEMENT_PAYE,
                STATUT_VENTE.VENTE_VALIDE
              ]
            }
          }
        }
      });

      // Ajout des données de revenu total par jour de la semaine
      MontantTotal.push({
        jourSemaine: dayOfWeek,
        montantTotalData: revenuTotal
      });
    }

    // Retourner les résultats dans la réponse
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les revenus totaux par jour de la semaine",
      result: {
        joursSemaine: weeksReturn,
        MontantTotal
      }
    });
  } catch (error) {
    console.error(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard"
    });
  }
};





/**
 * permet de faire les rapport des revenus par semaine du mois
 * @author leonard <leohab@inoviatech.com>
 * @param {express.Request} req
 * @param {express.Response} res
 * @date 13/02/2024
 *
 */

const rapportRevenuParMois = async (req, res) => {
  try {
    const { startDateFilter, endDateFilter } = req.query;
    const mois = [
      "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
      "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
    ];

    const moisReturn = [];
    const timezone = req.headers.timezone || DEFAULT_TIMEZONE;
    const currentDate = moment().tz(timezone);

    if (startDateFilter) {
      let startDate = moment.tz(startDateFilter, timezone).startOf('month');
      const endDate = endDateFilter
        ? moment.tz(endDateFilter, timezone).endOf('month')
        : moment().tz(timezone).endOf('month');

      while (startDate <= endDate) {
        moisReturn.unshift(mois[startDate.month()]); // Ajoute le mois au début du tableau
        startDate.add(1, 'month');
      }
    } else {
      for (let i = 0; i < 12; i++) {
        moisReturn.unshift(mois[currentDate.clone().subtract(i, 'months').month()]); // Ajoute le mois au début du tableau
      }
    }

    const MontantTotal = [];

    for (const moisLabel of moisReturn) {
      const moisIndex = mois.indexOf(moisLabel); // Trouver l'index du mois
      const debutMois = moment().tz(timezone).month(moisIndex).startOf('month').format('YYYY-MM-DD HH:mm:ss');
      const finMois = moment().tz(timezone).month(moisIndex).endOf('month').format('YYYY-MM-DD HH:mm:ss');

      const revenuTotal = await DetailVente.findAll({
        where: {
          DATE_INSERTION: {
            [Op.between]: [debutMois, finMois]
          }
        },
        include: {
          model: Vente,
          as: 'venteAccessoire',
          required: false,
          where: {
            ID_STATUT_VENTE: {
              [Op.in]: [
                STATUT_VENTE.TERMINE,
                STATUT_VENTE.PARTIELLEMENT_PAYE,
                STATUT_VENTE.TOTALEMENT_PAYE,
                STATUT_VENTE.VENTE_VALIDE
              ]
            }
          }
        }
      });

      MontantTotal.push({
        mois: moisLabel,
        montantTotalData: revenuTotal
      });
    }

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les revenus totaux par mois",
      result: {
        moisReturn,
        MontantTotal
      }
    });
  } catch (error) {
    console.error(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayez plus tard"
    });
  }
};



/**
 * permet de faire les rapport des revenus par annee
 * @author leonard <leonard@inoviatech.com>
 * @param {express.Request} req
 * @param {express.Response} res
 * @date 18/02/2023
 *
 */









/**
 * permet de faire les rapport des revenus du mois en cours 
 * @author leonard <leonard@inoviatech.com>
 * @param {express.Request} req
 * @param {express.Response} res
 * @date 18/02/2023
 *
 */




/**
 * Permet d'afficher les 10 melleurs medicaments les plus vendus
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leonard <leohab@inoviatech.com>
 * @date 21/02/2025
 */

const top10Medicaments = async (req, res) => {
  try {
    const { startDate } = req.query;
    const timezone = req.headers.timezone || DEFAULT_TIMEZONE;

    // Correction : Utilisation du fuseau horaire sans manipulation manuelle du décalage
    const startDateFormat = moment.tz(startDate ? startDate : new Date(), timezone)
      .set("hours", 0).set("minutes", 0).set("seconds", 0)
      .format("YYYY-MM-DD HH:mm:ss");

    const endDateFormat = moment.tz(startDate ? startDate : new Date(), timezone)
      .set("hours", 23).set("minutes", 59).set("seconds", 59)
      .format("YYYY-MM-DD HH:mm:ss");

    const dateWhere = {
      DATE_INSERTION: {
        [Op.between]: [startDateFormat, endDateFormat]
      }
    };

    // Trouver les médicaments
    const medica = await Accessoires.findAll({
      attributes: [`ID_ACCESSOIRE`, `NOM_ACCESSOIRE`],
    });

    // Trouver l'id des médicaments
    const IdsMedicaments = medica.map(md => md.toJSON().ID_ACCESSOIRE);

    // Trouver tous les détails des ventes
    const AllDetailsventes = await DetailVente.findAll({
      include: [
        {
          model: Vente,
          as: 'venteAccessoire',
          required: false,
          where: {
            ID_STATUT_VENTE: {
              [Op.in]: [STATUT_VENTE.PARTIELLEMENT_PAYE, STATUT_VENTE.TERMINE, STATUT_VENTE.TOTALEMENT_PAYE]
            }
          }
        },
        {
          model: Stock,
          as: 'stockV',
          required: false,
          where: {
            ID_ACCESSOIRES: {
              [Op.in]: IdsMedicaments
            }
          }
        }
      ]
    });

    // Compter les accessoires vendus
    const CountmedicamentsVendus = medica.map(mdcount => {
      const medicIds = mdcount.toJSON();
      const Findmedicatsids = AllDetailsventes.filter(cmdemedicat => medicIds?.ID_ACCESSOIRE == cmdemedicat?.stockV?.ID_ACCESSOIRES);
      return {
        produitscommde: medicIds,
        CountCmmde: Findmedicatsids.length
      };
    });

    // Trier par ordre décroissant les produits en fonction du nombre de médicaments
    const sortedproduits = CountmedicamentsVendus.sort((a, b) => b.CountCmmde - a.CountCmmde);

    // Obtenir les 10 meilleurs médicaments
    const top10Medicaments = sortedproduits.slice(0, 10);

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les 10 médicaments les plus vendus",
      resultat: {
        top10produits: top10Medicaments,
        nbrAllCommndes: AllDetailsventes.length

      }
    });
  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard"
    });
  }
};






// /**
//  *rapport pour l'etat du stock des matieres premieres
//  * @param {express.Request} req 
//  * @param {express.Response} res 
//  * @author leonard <leohab@inoviatech.com>
//  * @date 11/012/2024
//  */
// const rapportStockmp = async (req, res) => {
//   try {

//     //trouver les stock initiales
//     const FindStockInitile = await Stockock_matiere_premiere.count({
//       where: {
//         [Op.and]: [{
//           QUANTITE_MP: 0
//         },
//         { PRIX_UNITAIRE_MP: 0 }
//         ]
//       }
//     })

//     //trouver les stocks en stock
//     const FindEnstock = await Stockock_matiere_premiere.count({
//       where: {
//         [Op.and]: [
//           {
//             QUANTITE_MP: {
//               [Op.gt]: 10 //quantite superieur  a 10
//             }
//           },
//           {
//             PRIX_UNITAIRE_MP: {
//               [Op.gt]: 0 //prix unitaire superieur  a 0
//             }
//           }
//         ]
//       }
//     });

//     //trouver les stocks en rupture
//     const FindEnstockrupture = await Stockock_matiere_premiere.count({
//       where: {
//         [Op.and]: [
//           {
//             QUANTITE_MP: {
//               [Op.lte]: 10 //quantite inferieur ou egale a 10
//             }
//           },
//           {
//             PRIX_UNITAIRE_MP: {
//               [Op.gt]: 0 // prix unitaire superieur a 0
//             }
//           }
//         ]
//       }
//     });

//     res.status(RESPONSE_CODES.OK).json({
//       statusCode: RESPONSE_CODES.OK,
//       httpStatus: RESPONSE_STATUS.OK,
//       message: "bon de commande",
//       result: {
//         FindStockInitile,
//         FindEnstock,
//         FindEnstockrupture
//       }
//     })

//   } catch (error) {
//     console.log(error)
//     res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
//       statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
//       httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
//       message: "Erreur interne du serveur, réessayer plus tard",
//     })

//   }
// }

// /**
//  * Permet d'afficher les 5 fournissuers choisi pour fournir les produits
//  * @param {express.Request} req 
//  * @param {express.Response} res 
//  * @author leonard <leohab@inoviatech.com>
//  * @date 11/12/2024
//  */

// const top5fournisseurs = async (req, res) => {
//   try {
//     const { startDate, endDate } = req.query

//     var dateWhere = {}
//     // Date filter
//     if (startDate) {
//       const startDateFormat = moment.tz(startDate, req.headers.timezone || DEFAULT_TIMEZONE).set("hours", 0).set("minutes", 0).set("seconds", 0).utc().format("YYYY-MM-DD HH:mm:ss")
//       const endDateFormat = endDate ?
//         moment.tz(endDate, req.headers.timezone || DEFAULT_TIMEZONE).set("hours", 23).set("minutes", 59).set("seconds", 59).utc().format("YYYY-MM-DD HH:mm:ss") :
//         moment.tz(new Date(), req.headers.timezone || DEFAULT_TIMEZONE).set("hours", 23).set("minutes", 59).set("seconds", 59).utc().format("YYYY-MM-DD HH:mm:ss")
//       dateWhere = {
//         DATE_INSERTION: {
//           [Op.between]: [startDateFormat, endDateFormat]
//         }
//       }
//     }


//     // trouver les fournisseurs
//     const fourniss = await Fournisseur.findAll({
//       attributes: [`ID_FOURNISSEUR`, `NOM_ENTITE`,`CHEF_ENTITE`],

//     })
//     //trouver l'id des fournisseurs
//     const IdspFournisseurs = fourniss.map(fourn => fourn.toJSON().ID_FOURNISSEUR)

//     //trouver tous les commandes
//     const AllCommnande = await Bon_de_commande_mp.findAll({
//       where: {
//         [Op.and]: [
//           {
//             ID_FOURNISSEUR: {
//               [Op.in]: IdspFournisseurs
//             }
//           },
//           dateWhere
//         ]

//       },

//     })

//     //compter les fournisseurs fournissant 
//     const CountFournisseursPrds = fourniss.map(fournss => {
//       const fournIds = fournss.toJSON()
//       const FindFournissproduits = AllCommnande.filter(cmdeprduit => fournIds.ID_FOURNISSEUR == cmdeprduit.ID_FOURNISSEUR)
//       return {
//         fournIds,
//         Countfourn: FindFournissproduits.length
//       }
//     })

//     // Trier par order decroissant les fournisseurs en fonction du nombre de commandes des produits finis
//     const sortedFournisseurs = CountFournisseursPrds.sort((a, b) => b.Countfourn - a.Countfourn);
//     // Obtenir les 5  meilleurs fournisseurs
//     const top5Fournisseurs = sortedFournisseurs.slice(0, 5);

//     res.status(RESPONSE_CODES.OK).json({
//       statusCode: RESPONSE_CODES.OK,
//       httpStatus: RESPONSE_STATUS.OK,
//       message: "Les commandes de 5 top clients",
//       resultat: {
//         top5Fournisseurs,
//         nbrAllCommndes: AllCommnande.length

//       }
//     })
//   }
//   catch (error) {
//     console.log(error)
//     res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
//       statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
//       httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
//       message: "Erreur interne du serveur, réessayer plus tard"
//     })
//   }

// }



module.exports = {

  findCoutRevenuProfitDette,
  revenuDaysWeksMothsYear,
  rapportRevenuParWeeks,
  rapportRevenuParMois,
  revenutotalparAnnee,
  revenutDuMoisEncours,
  revenuDuMoisDernier,
  rapportRECOUVRRevenuDette,
  ventetypemedicament,
  top5Fournisseurs,
  top10Medicaments,
  counterMedicamentsPerimes
  // rapport_mensuelsapprovisionnement,
  // Etatboncommande,
  // top10produitscommandes,
  // EtatbonLivraison,
  // rapportStockmp,
  // top5fournisseurs
};