const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")

const Produits = require("../../models/Produits")

const Mouvementstock = require("../../models/Mouvementstock ")
const UniteMesure = require("../../models/UniteMesure")
const Categories = require("../../models/Categories")
const { v4: uuidv4 } = require("uuid");
const { log } = require("util")
const Proprietaire = require("../../models/Proprietaire")

const findAllMouvementstock = async (req, res) => {
  try {
    const { rows = 10, first = 0, sortField, sortOrder, search, produitdata, typemouvdata,idUser } = req.query;

    const defaultSortField = "DATE_INSERTION";
    const defaultSortDirection = "DESC";

    const sortColumns = {
      mouvementstock: {
        fields: {
          ID_MOUV: 'ID_MOUV',
          TYPE_MOUV: 'TYPE_MOUV',
          QUANTITE: 'QUANTITE',
          PRIX_VENTE_UNITAIRE: 'PRIX_VENTE_UNITAIRE',
          PRIX_UNIT_ACHAT: 'PRIX_UNIT_ACHAT',
          DATE_INSERTION: 'DATE_INSERTION',
          'produit.NOM': 'produit.NOM'
        }
      },
    };

    // Determine the sort column
    let orderColumn;
    let includeInOrder = [];

    if (sortField && sortField in sortColumns.mouvementstock.fields) {
      orderColumn = sortColumns.mouvementstock.fields[sortField];

      // Gérer le tri sur les relations
      if (sortField.startsWith('produit.')) {
        includeInOrder = [{ model: Produits, as: 'produit' }];
      }
    } else {
      orderColumn = sortColumns.mouvementstock.fields[defaultSortField];
    }

    // Determine order direction
    const validSortOrders = {
      'ASC': 'ASC',
      'DESC': 'DESC'
    };

    const orderDirection = validSortOrders[sortOrder] || defaultSortDirection;

    // Searching
    const globalSearchColumns = [
      "QUANTITE",
      "PRIX_VENTE_UNITAIRE",
      "PRIX_UNIT_ACHAT",
      "DATE_INSERTION"
    ];

    var globalSearchWhereLike = {}
    let produitdatainfo = {}
    let typemouvdatainfo = {}
    let idUserInfo = {}

    // Filtre par utilisateur/propriétaire
    if (idUser) {
      idUserInfo = { ID_PROPRIETAIRE: idUser };
    }

    if (search && search.trim() !== "") {
      const searchWildCard = globalSearchColumns.map(column => ({
        [column]: { [Op.substring]: search }
      }));

      // Ajouter la recherche sur les relations
      searchWildCard.push(
        { '$produit.NOM$': { [Op.substring]: search } }
      );

      globalSearchWhereLike = {
        [Op.or]: searchWildCard
      };
    }

    // Filtre par produit
    if (produitdata) {
      produitdatainfo = { ID_PRODUITS: produitdata }
    }

    // Filtre par type de mouvement
    if (typemouvdata) {
      typemouvdatainfo = { TYPE_MOUV: typemouvdata }
    }

    const result = await Mouvementstock.findAndCountAll({
      offset: parseInt(first, 10),
      limit: parseInt(rows, 10),
      order: includeInOrder.length > 0
        ? [...includeInOrder, [orderColumn, orderDirection]]
        : [[orderColumn, orderDirection]],
      where: {
        ...globalSearchWhereLike,
        ...produitdatainfo,
        ...typemouvdatainfo,
        ...idUserInfo
      },
      include: [
        {
          model: Produits,
          as: 'produit',
          required: false,
          include: [
            {
              model: Categories,
              as: "categories",
              required: false
            },
            {
              model: UniteMesure,
              as: "uniteMesure",
              required: false
            }
          ]
        },
        {
          model:Proprietaire,
          as:'proprietaire',
          required:false,
          attributes: ['ID_PROPRIETAIRE', 'NOM_PRENOM_RESAUSOCIAUX']
        }
      ]
    });

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Liste des mouvements de stock",
      result: {
        data: result.rows,
        totalRecords: result.count,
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
 * fonction  Permet de creer mouvement stock de puis le mobile 
 * @date  27/11/2024
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author Albert <albertnshimirimana241@gmail.com>
 */
const createMouvement = async (req, res) => {
  try {
    const { 
      ID_MOUVEMENT_STOCK,  TYPE_MOUV, ID_PRODUIT, QUANTITE, ID_PROPRIETAIRE,PRIX_VENTE_UNITAIRE, PRIX_UNIT_ACHAT,DATE_INSERTION, SYNC_STOCK 
    } = req.body;
    
    const data = { ...req.body };
    
    const validation = new Validation(
      data,
      {
        ID_MOUVEMENT_STOCK: {
          required: true,
          length: [1, 100],
        },
        TYPE_MOUV: {},
        ID_PRODUIT: {
          required: true,
        },
        QUANTITE: {
          required: true,
        },
        PRIX_VENTE_UNITAIRE: {
           decimal: true
        },
        PRIX_UNIT_ACHAT: {
           decimal: true
        },
        DATE_INSERTION: {
          alpha: true
        }
      }, {
      ID_MOUVEMENT_STOCK: {
        required: "L'identification est obligatoire",
        length: "L'identification de ne doit pas depasse 100 caractere",
      },
      TYPE_MOUV: {
        number: "Type de mouvement de stock invalide"
      },
      ID_PRODUIT: {
        required: "L'identification du produit est obligatoire",
      },
      QUANTITE: {
        required: "Quantite est obligatoire",
      },
      PRIX_VENTE_UNITAIRE: {
        decimal: "Prix de vente invalide"
      },
      PRIX_UNIT_ACHAT: {
        decimal: "Prix d'achat invalide"
      },
      DATE_INSERTION: {
        alpha: "Date invalide"
      }
    });

    await validation.run()
    const isValid = await validation.isValidate()
    if (!isValid) {
      const errors = await validation.getErrors()
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Probleme de validation des donnees",
        result: errors
      })
    }
     const idProprietaireFinal = ID_PROPRIETAIRE?ID_PROPRIETAIRE: req.userProprietaire;
    // Vérifier si le mouvement existe déjà
    const mouvementExistant = await Mouvementstock.findOne({
      where: { ID_MOUV: ID_MOUVEMENT_STOCK,ID_PROPRIETAIRE:idProprietaireFinal }
    });

    if (mouvementExistant) {
      // Si le mouvement existe déjà, retourner un succès
      return res.status(RESPONSE_CODES.OK).json({
        statusCode: RESPONSE_CODES.OK,
        httpStatus: RESPONSE_STATUS.OK,
        message: "Mouvement déjà existant",
        result: {
          ID_MOUV: mouvementExistant.ID_MOUV,
          ID_MOUVEMENT_STOCK: mouvementExistant.ID_MOUV,
          ...mouvementExistant.dataValues
        }
      });
    }

    // Récupérer le produit actuel depuis la base de données serveur
    const produit = await Produits.findOne({ 
      where: { ID_PRODUITS: ID_PRODUIT,ID_PROPRIETAIRE:idProprietaireFinal }, 
    });
    
    if (!produit) {
      return res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "Produit non trouvé",
      });
    }

    const typem = TYPE_MOUV !== undefined ? TYPE_MOUV : 0;
    const quantiteFloat = parseFloat(QUANTITE);
    const  prixUnitaireAchat = parseFloat(PRIX_UNIT_ACHAT)
    const prixunitaireVente = parseFloat(PRIX_VENTE_UNITAIRE)
    
    // Calculer le nouveau stock BASÉ UNIQUEMENT SUR LES DONNÉES SERVEUR
    const currentStock = parseFloat(produit.STOCK_DISPONIBLE) || 0;
    const prixAchat = parseFloat(produit.PRIX_ACHAT)
    const prixventeAct = parseFloat(produit.PRIX_VENTE)

             
    let newStock = currentStock;
     let  nouveauPrixMoyen  = 0
     let prixvente = 0
    let stockUpdated = false;
     
    if (typem === 0) { // Entrée (réception)
      newStock = currentStock + quantiteFloat;
      nouveauPrixMoyen = parseFloat(((currentStock * prixAchat) + (quantiteFloat * prixUnitaireAchat)) / newStock).toFixed(2);
      prixvente = prixunitaireVente
      stockUpdated = true;
    } else if (typem === 2) { // Sortie (vente)
      // Vérifier si le stock est suffisant sur le serveur
      if (currentStock < quantiteFloat) {
        return res.status(RESPONSE_CODES.BAD_REQUEST).json({
          statusCode: RESPONSE_CODES.BAD_REQUEST,
          httpStatus: RESPONSE_STATUS.BAD_REQUEST,
          message: `Stock insuffisant sur le serveur. Disponible: ${currentStock}, Demandé: ${quantiteFloat}`,
          currentStock,
          requested: quantiteFloat
        });
      }
      newStock = currentStock - quantiteFloat;
      nouveauPrixMoyen = prixUnitaireAchat,
      prixvente = prixventeAct
      stockUpdated = true;
    } else if (typem === 1) { // Ajustement
      // Pour ajustement, utiliser la quantité comme nouveau stock
      newStock = quantiteFloat;
       nouveauPrixMoyen = prixUnitaireAchat;
        prixvente = prixventeAct
      stockUpdated = true;
    }

    // Créer le mouvement
    const mouvement = await Mouvementstock.create({
      ID_MOUV: ID_MOUVEMENT_STOCK,
      ID_PRODUITS: ID_PRODUIT,
      ID_PROPRIETAIRE: idProprietaireFinal,
      TYPE_MOUV: typem,
      QUANTITE: quantiteFloat,
      PRIX_VENTE_UNITAIRE:parseFloat(PRIX_VENTE_UNITAIRE)  || 0,
      PRIX_UNIT_ACHAT: parseFloat(PRIX_UNIT_ACHAT) || 0,
      DATE_INSERTION: DATE_INSERTION || new Date(),
    });

    // Mettre à jour le stock du produit SI DEMANDÉ ET SI CALCULÉ
    if (SYNC_STOCK === true && stockUpdated) {
      await Produits.update(
        { STOCK_DISPONIBLE: newStock ,
          PRIX_ACHAT :nouveauPrixMoyen,
          PRIX_VENTE: prixvente
        },
        { where: { ID_PRODUITS: ID_PRODUIT } }
      );
    
    }

    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "Mouvement créé avec succès",
      stockUpdated: stockUpdated && SYNC_STOCK === true,
      stockAvant: currentStock,
      stockApres: newStock,
      result: {
        ID_MOUV: mouvement.ID_MOUV,
        ID_MOUVEMENT_STOCK: mouvement.ID_MOUV,
        ...mouvement.dataValues
      }
    });
    
  } catch (error) {
    console.log("❌ Erreur création mouvement:", error);

    // Gestion spécifique des doublons
    if (error.name === 'SequelizeUniqueConstraintError' || error.code === 'ER_DUP_ENTRY') {
      return res.status(RESPONSE_CODES.CONFLICT).json({
        statusCode: RESPONSE_CODES.CONFLICT,
        httpStatus: RESPONSE_STATUS.CONFLICT,
        message: "Ce mouvement existe déjà dans la base de données",
      });
    }

    // Gestion erreur de stock insuffisant
    if (error.message?.includes('Stock insuffisant')) {
      return res.status(RESPONSE_CODES.BAD_REQUEST).json({
        statusCode: RESPONSE_CODES.BAD_REQUEST,
        httpStatus: RESPONSE_STATUS.BAD_REQUEST,
        message: error.message,
      });
    }

    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

module.exports = {
  findAllMouvementstock, createMouvement

}