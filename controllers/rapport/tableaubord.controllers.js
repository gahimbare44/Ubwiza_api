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

const STATUT_VENTE = require("../../constants/STATUT_VENTE");
const Paiement = require("../../models/Paiement");
const Details_paiements = require("../../models/Details_paiements");
const Fournisseur = require("../../models/Fournisseur");
const Vente = require("../../models/Ventes");
const STATUT_COMMANDE_ACCESS = require("../../constants/STATUT_COMMANDE_ACCESS");
const DetailVente = require("../../models/DetailVente");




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
    const timezone = req.headers.timezone || DEFAULT_TIMEZONE;

    // Formatage explicite de la date d'entrée
    const dateStr = startDate
      ? moment(new Date(startDate)).format("YYYY-MM-DD")
      : moment().format("YYYY-MM-DD");

    // Conversion avec timezone, sans tomber dans le warning de Moment
    const startDateFormat = moment.tz(`${dateStr} 00:00:00`, timezone)
      .format("YYYY-MM-DD HH:mm:ss");

    const endDateFormat = moment.tz(`${dateStr} 23:59:59`, timezone)
      .format("YYYY-MM-DD HH:mm:ss");

    const dateWhere = {
      DATE_INSERTION: {
        [Op.between]: [startDateFormat, endDateFormat]
      }
    };

    const finddetailVente = await DetailVente.findAll({
      where: { [Op.and]: [dateWhere] },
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

    const CoutTotalVendu = finddetailVente.reduce((total, detailVente) => {
      if (detailVente?.QUANTITE && detailVente?.PRIX_ACHAT) {
        return total + parseFloat(detailVente.QUANTITE) * parseFloat(detailVente.PRIX_ACHAT);
      }
      return total;
    }, 0);

    const RevenuTot = finddetailVente.reduce((total, revenutota) => {
      if (revenutota?.QUANTITE && revenutota?.PRIX_UNIT) {
        return total + parseFloat(revenutota.QUANTITE) * parseFloat(revenutota.PRIX_UNIT);
      }
      return total;
    }, 0);

    const ProfitBrut = RevenuTot - CoutTotalVendu;

    const finddetailVentedette = await DetailVente.findAll({
      where: { [Op.and]: [dateWhere] },
      include: {
        model: Vente,
        as: 'venteAccessoire',
        required: false,
        where: {
          ID_STATUT_VENTE: {
            [Op.in]: [STATUT_VENTE.PARTIELLEMENT_PAYE, STATUT_VENTE.VENTE_VALIDE]
          }
        }
      }
    });

    const Resterapayer = finddetailVentedette.map(rter =>
      parseFloat(rter.venteAccessoire?.RESTE_A_PAYE) || 0
    );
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

    // On force le format ISO pour éviter l'avertissement de moment
    const baseDate = dates ? moment(new Date(dates)).format('YYYY-MM-DD') : moment().format('YYYY-MM-DD');

    const startDate = moment.tz(`${baseDate} 00:00:00`, timezone).format('YYYY-MM-DD HH:mm:ss');
    const endDate = moment.tz(`${baseDate} 23:59:59`, timezone).format('YYYY-MM-DD HH:mm:ss');

    const revenu_total = await DetailVente.findAll({
      where: {
        DATE_INSERTION: {
          [Op.between]: [startDate, endDate]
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

    const revenuData = categories.map(hour => {
      const heureDebut = moment.tz(`${baseDate} ${hour}:00:00`, timezone).format('YYYY-MM-DD HH:mm:ss');
      const heureFin = moment.tz(`${baseDate} ${hour}:59:59`, timezone).format('YYYY-MM-DD HH:mm:ss');

      const revemuHeure = revenu_total.filter(rvh =>
        moment(rvh.DATE_INSERTION).isBetween(heureDebut, heureFin)
      );

      return {
        revemuHeure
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
    
    // console.log("Début de la semaine:", debutWeek, "Fin de la semaine:", finWeek);
    const MontantTotal = [];

    // Traitement de chaque jour de la semaine pour calculer les revenus
    for (const dayOfWeek of weeksReturn) {
      // Calcul des dates de début et fin pour chaque jour de la semaine en fonction du fuseau horaire
      const debutWeek = moment().tz(timezone).day(dayOfWeek).startOf('day').format('YYYY-MM-DD HH:mm:ss');
      const finWeek = moment().tz(timezone).day(dayOfWeek).endOf('day').format('YYYY-MM-DD HH:mm:ss');

      console.log("Début de la semaine:", debutWeek, "Fin de la semaine:", finWeek);

      // Récupération des revenus pour ce jour-là
      const revenuTotal = await DetailVente.findAll({
        where: {
          DATE_INSERTION: {
            [Op.between]: [
              moment(debutWeek).startOf('day').format('YYYY-MM-DD HH:mm:ss'),  // Assurer que la date est correctement formatée
              moment(finWeek).endOf('day').format('YYYY-MM-DD HH:mm:ss')       // Assurer que la date est correctement formatée
            ]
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
        montantTotalData: revenuTotal.length > 0 ? revenuTotal : null  // Ajout de vérification de la longueur pour éviter un tableau vide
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


const revenutotalparAnnee = async (req, res) => {
  try {
    const { startDate: dates } = req.query;
    const timezone = req.headers.timezone || DEFAULT_TIMEZONE;

    // Génération des 5 dernières années, incluant l'année en cours
    const categories = Array.from({ length: 5 }, (_, i) => (moment().year() + i - 2).toString());

    // Formatage correct de la date d'entrée pour éviter l'erreur
    const dateFormatted = dates ? moment(new Date(dates)).format('YYYY-MM-DD') : moment().format('YYYY-MM-DD');

    const startDate = moment.tz(`${dateFormatted} 00:00:00`, timezone)
      .startOf('year')
      .format('YYYY-MM-DD HH:mm:ss');

    const endDate = moment.tz(`${dateFormatted} 00:00:00`, timezone)
      .endOf('year')
      .format('YYYY-MM-DD HH:mm:ss');

    // Récupération des revenus totaux dans l'année
    const revenu_total = await DetailVente.findAll({
      where: {
        DATE_INSERTION: {
          [Op.between]: [startDate, endDate]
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

    // Organisation des revenus par année
    const revenuData = categories.map(year => {
      const yearDebut = moment.tz(`${year}-01-01 00:00:00`, timezone).format('YYYY-MM-DD HH:mm:ss');
      const yearFin = moment.tz(`${year}-12-31 23:59:59`, timezone).format('YYYY-MM-DD HH:mm:ss');

      const revenuYear = revenu_total.filter(rvh =>
        moment(rvh.DATE_INSERTION).isBetween(yearDebut, yearFin)
      );

      return {
        annee: year,
        revenuAnnuel: revenuYear
      };
    });

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les revenus totaux par année",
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
      message: "Erreur interne du serveur, réessayer plus tard"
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
    const debutMois = moment.tz(mois ? mois : new Date(), timezone)
      .startOf('month') // Premier jour du mois
      .format('YYYY-MM-DD HH:mm:ss'); // Format sans décalage

    const finMois = moment.tz(mois ? mois : new Date(), timezone)
      .endOf('month') // Dernier jour du mois
      .format('YYYY-MM-DD HH:mm:ss'); // Format sans décalage

    // Récupération des revenus du mois en cours
    const revenuTotal = await DetailVente.findAll({
      where: {
        DATE_INSERTION: {
          [Op.between]: [debutMois, finMois] // Plage du mois en cours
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

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les revenus totaux du mois en cours",
      result: {
        montantTotalData: revenuTotal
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
    const debutMoisDernier = moment.tz(mois ? mois : new Date(), timezone)
      .subtract(1, 'months') // Retirer 1 mois
      .startOf('month') // Premier jour du mois dernier
      .format('YYYY-MM-DD HH:mm:ss'); // Format sans décalage

    const finMoisDernier = moment.tz(mois ? mois : new Date(), timezone)
      .subtract(1, 'months') // Retirer 1 mois
      .endOf('month') // Dernier jour du mois dernier
      .format('YYYY-MM-DD HH:mm:ss'); // Format sans décalage

    // Récupération des ventes avec statut valide
    const findVentes = await Vente.findAll({
      attributes: ['ID_VENTE'],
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
    });

    const idStatutVente = findVentes.map(v => v.ID_VENTE);

    // Récupération des revenus du mois dernier
    const revenuTotalMoisDernier = await DetailVente.findAll({
      where: {
        DATE_INSERTION: {
          [Op.between]: [debutMoisDernier, finMoisDernier] // Plage du mois dernier
        },
        ID_VENTE: {
          [Op.in]: idStatutVente // Filtrage par statut de vente valide
        }
      }
    });

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les revenus totaux du mois dernier",
      result: {
        montantTotalData: revenuTotalMoisDernier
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

    // Format explicite de la date pour éviter les warnings
    const dateStr = startDate
      ? moment(new Date(startDate)).format("YYYY-MM-DD")
      : moment().format("YYYY-MM-DD");

    const startDateFormat = moment.tz(`${dateStr} 00:00:00`, timezone).format('YYYY-MM-DD HH:mm:ss');
    const endDateFormat = moment.tz(`${dateStr} 23:59:59`, timezone).format('YYYY-MM-DD HH:mm:ss');

    const dateWhere = {
      DATE_INSERTION: {
        [Op.between]: [startDateFormat, endDateFormat]
      }
    };

    // Revenu total des ventes directes
    const revenuTotal = await Details_paiements.findAll({
      where: {
        [Op.and]: [dateWhere, { ETAT: 0 }]
      },
      include: {
        model: Paiement,
        as: 'paiem',
        required: false,
      }
    });

    // Montants payés et remboursés
    const montantpaye = revenuTotal.reduce((total, motp) => total + (parseFloat(motp.paiem?.MONTANT_PAYE) || 0), 0);
    const montantRembourc = revenuTotal.reduce((total, motr) => total + (parseFloat(motr.paiem?.MONTANT_REN) || 0), 0);
    const RevenuTotal = montantpaye - montantRembourc;

    // Recouvrements (ETAT = 1)
    const revenuTotalrecouvr = await Details_paiements.findAll({
      where: {
        [Op.and]: [dateWhere, { ETAT: 1 }]
      }
    });

    const sommeMontantrecouvrement = revenuTotalrecouvr.reduce((total, paiement) => total + (parseFloat(paiement.MONTANT_PAYE) || 0), 0);

    // Dettes
    const finddetailVentedette = await DetailVente.findAll({
      where: { [Op.and]: [dateWhere] },
      include: {
        model: Vente,
        as: 'venteAccessoire',
        required: false,
        where: {
          ID_STATUT_VENTE: { [Op.in]: [STATUT_VENTE.PARTIELLEMENT_PAYE, STATUT_VENTE.VENTE_VALIDE] }
        }
      }
    });

    const DetteData = [...new Set(
      finddetailVentedette.map(rter => parseFloat(rter.venteAccessoire?.RESTE_A_PAYE) || 0)
    )].reduce((total, resteAPayer) => total + resteAPayer, 0);

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les revenus, dettes et recouvrements",
      result: {
        RevenuTotal,
        sommeMontantrecouvrement,
        DetteData
      }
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
      const startDateFormat = moment.tz(startDate, timezone)
        .set("hours", 0).set("minutes", 0).set("seconds", 0)
        .format("YYYY-MM-DD HH:mm:ss");

      const endDateFormat = endDate
        ? moment.tz(endDate, timezone)
          .set("hours", 23).set("minutes", 59).set("seconds", 59)
          .format("YYYY-MM-DD HH:mm:ss")
        : moment.tz(new Date(), timezone)
          .set("hours", 23).set("minutes", 59).set("seconds", 59)
          .format("YYYY-MM-DD HH:mm:ss");

      dateWhere = {
        DATE_ENREGISTREMENT: {
          [Op.between]: [startDateFormat, endDateFormat],
        },
      };
    }

    // Trouver les fournisseurs
    const fourniss = await Fournisseur.findAll({
      attributes: [`ID_FOURNISSEUR`, `NOM_COMPLET`],
    });

    // Trouver l'id des fournisseurs
    const IdsFourniseurs = fourniss.map(fn => fn.toJSON().ID_FOURNISSEUR);

    // Trouver tous les détails des commandes
    // const AllDetailscommandes = await Detailscommande.findAll({
    //   include: {
    //     model: Commande,
    //     as: 'commande',
    //     required: false,
    //     where: {
    //       [Op.and]: [
    //         {
    //           ID_FOURNISSEUR: {
    //             [Op.in]: IdsFourniseurs
    //           }
    //         },
    //         {
    //           IDSTATUT_CMD_ACCESSOIRES: {
    //             [Op.in]: [
    //               STATUT_COMMANDE_ACCESS.EN_ATTENTE_DE_RECEPTION,
    //               STATUT_COMMANDE_ACCESS.VALIDEE,
    //               STATUT_COMMANDE_ACCESS.EN_COURS,
    //             ],
    //           },
    //         },
           
    //       ]
    //     }
    //   }
    // });

    // Compter les commandes des médicaments faites par fournisseur
    // const CountcommnadePrds = fourniss.map(commnadecountProduit => {
    //   const fournIds = commnadecountProduit.toJSON();
    //   const Findcommandeproduits = AllDetailscommandes.filter(cmdemedicat => fournIds?.ID_FOURNISSEUR == cmdemedicat?.commande?.ID_FOURNISSEUR);
    //   return {
    //     produitscommde: fournIds,
    //     CountCmmde: Findcommandeproduits.length
    //   };
    // });

    // Trier par ordre décroissant les produits en fonction du nombre de commandes
    const sortedproduits = CountcommnadePrds.sort((a, b) => b.CountCmmde - a.CountCmmde);

    // Obtenir les 5 meilleurs fournisseurs
    const top5Fournisseurs = sortedproduits.slice(0, 5);

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les 5 fournisseurs du médicament",
      resultat: {
        top10produits: top5Fournisseurs,
        // nbrAllCommndes: AllDetailscommandes.length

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

    // Correction : utilisation du fuseau horaire sans manipulation manuelle du décalage
    const dateStr = startDate ? moment(new Date(startDate)).format("YYYY-MM-DD") : moment().format("YYYY-MM-DD");

    // Conversion explicite de la date en format ISO et prise en compte du fuseau horaire
    const startDateFormat = moment.tz(`${dateStr} 00:00:00`, timezone).format("YYYY-MM-DD HH:mm:ss");
    const endDateFormat = moment.tz(`${dateStr} 23:59:59`, timezone).format("YYYY-MM-DD HH:mm:ss");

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

    // Compter les médicaments vendus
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
      message: "Erreur interne du serveur, réessayez plus tard"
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
// const counterMedicamentsPerimes = async (req, res) => {
//   try {
//     //fonction pour trouver le nombre des medicaments
//     const comptermedicats = await Stock_receptionner.count({
//       where: {
//         IS_EXPIRATE_MEDIC: 1
//       }
//     })

//     //fonction pour trouver le nombre des stocks de rupture
//     const compterStockrupture = await Stock_receptionner.count({
//       include: {
//         model: Stock,
//         as: 'stockdata',
//         required: false,
//         where: {
//           QUANTITEDISPONIBLE: 0
//         }
//       }

//     })



//     res.status(RESPONSE_CODES.OK).json({
//       statusCode: RESPONSE_CODES.OK,
//       httpStatus: RESPONSE_STATUS.OK,
//       message: "Etat du stock",
//       result: {
//         comptermedicats,
//         compterStockrupture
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





module.exports = {

  findCoutRevenuProfitDette,
  revenuDaysWeksMothsYear,
  rapportRevenuParWeeks,
  rapportRevenuParMois,
  revenutotalparAnnee,
  revenutDuMoisEncours,
  revenuDuMoisDernier,
  rapportRECOUVRRevenuDette,
  // ventetypemedicament,
  top5Fournisseurs,
  top10Medicaments,
  // counterMedicamentsPerimes
 
};