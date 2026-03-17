const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op, where } = require("sequelize")
const Categories = require("../../models/Categories")
const UniteMesure = require("../../models/UniteMesure")
const Produits = require("../../models/Produits")
const { v4: uuidv4 } = require("uuid");

/**
* Fonction modèle pour la création de la table produit
* @author rosine <gahimbarerosine9@gmail.com>
* @date 28/01/2026
* @returns 
*/

const findAllProduits = async (req, res) => {
  try {
    const { rows = 10, first = 0, sortField, sortOrder, search } = req.query;

    const defaultSortField = "DATE_INSERTION";
    const defaultSortDirection = "DESC";

    const sortColumns = {
      produit: {
        fields: {
          ID_PRODUITS: 'ID_PRODUITS',
          NOM: 'NOM',
          STOCK_INITIAL: 'STOCK_INITIAL',
          STOCK_DISPONIBLE: 'STOCK_DISPONIBLE',
          PRIX_ACHAT: 'PRIX_ACHAT',
          PRIX_VENTE: 'PRIX_VENTE',
          ETAT: 'ETAT',
          DATE_INSERTION: 'DATE_INSERTION',
          'categories.LIBELLE': 'categories.LIBELLE',
          'uniteMesure.LIBELLE': 'uniteMesure.LIBELLE',
          'uniteMesure.SYMBOLE': 'uniteMesure.SYMBOLE'
        }
      },
    };

    // Determine the sort column
    let orderColumn;
    let includeInOrder = [];

    if (sortField && sortField in sortColumns.produit.fields) {
      orderColumn = sortColumns.produit.fields[sortField];

      // Gérer le tri sur les relations
      if (sortField.startsWith('categories.')) {
        includeInOrder = [{ model: Categories, as: 'categories' }];
      } else if (sortField.startsWith('uniteMesure.')) {
        includeInOrder = [{ model: UniteMesure, as: 'uniteMesure' }];
      }
    } else {
      orderColumn = sortColumns.produit.fields[defaultSortField];
    }

    // Determine order direction
    const validSortOrders = {
      'ASC': 'ASC',
      'DESC': 'DESC'
    };

    const orderDirection = validSortOrders[sortOrder] || defaultSortDirection;

    // Searching
    const globalSearchColumns = [
      "NOM",
      "STOCK_DISPONIBLE",
      "PRIX_ACHAT",
      "PRIX_VENTE",
      "DATE_INSERTION"
    ];

    let globalSearchWhereLike = {};

    if (search && search.trim() !== "") {
      const searchWildCard = globalSearchColumns.map(column => ({
        [column]: { [Op.substring]: search }
      }));

      // Ajouter la recherche sur les relations
      searchWildCard.push(
        { '$categories.LIBELLE$': { [Op.substring]: search } },
        { '$uniteMesure.LIBELLE$': { [Op.substring]: search } },
        { '$uniteMesure.SYMBOLE$': { [Op.substring]: search } }
      );

      globalSearchWhereLike = {
        [Op.or]: searchWildCard
      };
    }

    const result = await Produits.findAndCountAll({
      offset: parseInt(first, 10),
      limit: parseInt(rows, 10),
      order: includeInOrder.length > 0
        ? [...includeInOrder, [orderColumn, orderDirection]]
        : [[orderColumn, orderDirection]],
      where: {
        ...globalSearchWhereLike,
      },
      include: [
        {
          model: Categories,
          as: 'categories',
          required: false,
          attributes: ['ID_CATEGORIE', 'LIBELLE']
        },
        {
          model: UniteMesure,
          as: 'uniteMesure',
          required: false,
          attributes: ['ID_UNITM', 'LIBELLE', 'SYMBOLE']
        }
      ],
      attributes: [
        'ID_PRODUITS',
        'NOM',
        'STOCK_INITIAL',
        'STOCK_DISPONIBLE',
        'PRIX_ACHAT',
        'PRIX_VENTE',
        'ID_CATEGORIE',
        'ID_UNITM',
        'ETAT',
        'DATE_INSERTION'
      ]
    });

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Liste des produits",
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
* Fonction modèle pour la création de la table produit
* @author rosine <gahimbarerosine9@gmail.com>
* @date 28/01/2026
* @returns 
*/

const createProduits = async (req, res) => {
  try {
    const { NOM, STOCK_INITIAL, PRIX_ACHAT, ID_PRODUITS, PRIX_VENTE, ID_CATEGORIE, ID_UNITM, ETAT } = req.body;
    const data = { ...req.body };

    const validation = new Validation(data, {
      NOM: {
        required: true,
        length: [1, 200],
        alpha: true,
        unique: "produit,NOM"
      },
      STOCK_INITIAL: {
        required: false,
        number: true
      },

      PRIX_ACHAT: {
        required: true,
        number: true
      },
      PRIX_VENTE: {
        required: true,
        number: true
      },
      ID_CATEGORIE: {
        required: true,
        number: true
      },
      ID_UNITM: {
        required: true,
        number: true
      },
      ETAT: {
        required: true,
        number: true
      }
    }, {
      NOM: {
        required: "Le nom du produit est obligatoire",
        length: "Le nom ne doit pas dépasser 200 caractères",
        alpha: "Le nom du produit est invalide",
        unique:"Le nom du produit doit etre unique"
      },
      STOCK_INITIAL: {
        number: "Le stock initial doit être un nombre"
      },

      PRIX_ACHAT: {
        required: "Le prix d'achat est obligatoire",
        number: "Le prix d'achat doit être un nombre"
      },
      PRIX_VENTE: {
        required: "Le prix de vente est obligatoire",
        number: "Le prix de vente doit être un nombre"
      },
      ID_CATEGORIE: {
        required: "La catégorie est obligatoire",
        number: "L'ID de catégorie est invalide"
      },
      ID_UNITM: {
        required: "L'unité de mesure est obligatoire",
        number: "L'ID d'unité de mesure est invalide"
      },
      ETAT: {
        required: "L'état est obligatoire",
        number: "L'état doit être numérique"
      }
    });

    await validation.run();
    const isValid = await validation.isValidate();

     if (!isValid) {
      const errors = await validation.getErrors()
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Probleme de validation des donnees",
        result: errors
      })
    }

    // Vérifier si la catégorie existe
    const categorieExists = await Categories.findByPk(ID_CATEGORIE);
    if (!categorieExists) {
      return res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "La catégorie spécifiée n'existe pas"
      });
    }

    // Vérifier si l'unité de mesure existe
    const uniteMesureExists = await UniteMesure.findByPk(ID_UNITM);
    if (!uniteMesureExists) {
      return res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "L'unité de mesure spécifiée n'existe pas"
      });
    }

    // Vérifier si le prix de vente est supérieur au prix d'achat
    if (parseFloat(PRIX_VENTE) <= parseFloat(PRIX_ACHAT)) {
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Le prix de vente doit être supérieur au prix d'achat"
      });
    }

    const idProduitFinal = ID_PRODUITS && ID_PRODUITS !== "" ? ID_PRODUITS : uuidv4();
      const produitExistant = await Produits.findOne({
            where: { ID_PRODUITS: idProduitFinal }
        });

        if (produitExistant) {
            return res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "Produit déjà existant",
                result: produitExistant
            });
        }
    
    const produit = await Produits.create({
      ID_PRODUITS: idProduitFinal,
      NOM,
      STOCK_INITIAL: STOCK_INITIAL || 0,
      STOCK_DISPONIBLE: STOCK_INITIAL || 0,
      PRIX_ACHAT,
      PRIX_VENTE,
      ID_CATEGORIE,
      ID_UNITM,
      ETAT: ETAT !== undefined ? ETAT : 1
    });

    // Récupérer le produit créé avec les relations
    const produitAvecRelations = await Produits.findByPk(produit.ID_PRODUITS, {
      include: [
        { model: Categories, as: 'categories' },
        { model: UniteMesure, as: 'uniteMesure' }
      ]
    });

    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "Produit créé avec succès",
      result: produitAvecRelations
    });

  } catch (error) {
    console.log(error);

    // Gestion des erreurs de contrainte de clé étrangère
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "La catégorie ou l'unité de mesure spécifiée n'existe pas"
      });
    }

    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayez plus tard",
    });
  }
};


/**
* Fonction modèle pour la création de la table produit
* @author rosine <gahimbarerosine9@gmail.com>
* @date 28/01/2026
* @returns 
*/
const updateProduits = async (req, res) => {
  try {
    const { ID_PRODUITS } = req.params;
    const {
      NOM,
      STOCK_INITIAL,
      STOCK_DISPONIBLE,
      PRIX_ACHAT,
      PRIX_VENTE,
      ID_CATEGORIE,
      ID_UNITM,
      ETAT,
    } = req.body;

    const data = { ...req.body };

    const validation = new Validation(data, {
      NOM: {
        required: true,
        length: [1, 200],
        alpha: true
      },
      STOCK_INITIAL: {
        required: false,
        decimal: true
      },
      STOCK_DISPONIBLE: {
        required: true,
        decimal: true
      },
      PRIX_ACHAT: {
        required: true,
        decimal: true
      },
      PRIX_VENTE: {
        required: true,
        decimal: true
      },
      ID_CATEGORIE: {
        required: true,
        number: true
      },
      ID_UNITM: {
        required: true,
        number: true
      },
      ETAT: {
        required: true,
        number: true
      },
    }, {
      NOM: {
        required: "Le nom du produit est obligatoire",
        length: "Le nom ne doit pas dépasser 200 caractères",
        alpha: "Le nom du produit est invalide"
      },
      STOCK_INITIAL: {
        decimal: "Le stock initial doit être un nombre"
      },
      STOCK_DISPONIBLE: {
        required: "Le stock disponible est obligatoire",
        decimal: "Le stock disponible doit être un nombre"
      },
      PRIX_ACHAT: {
        required: "Le prix d'achat est obligatoire",
        decimal: "Le prix d'achat doit être un nombre"
      },
      PRIX_VENTE: {
        required: "Le prix de vente est obligatoire",
        decimal: "Le prix de vente doit être un nombre"
      },
      ID_CATEGORIE: {
        required: "La catégorie est obligatoire",
        number: "L'ID de catégorie est invalide"
      },
      ID_UNITM: {
        required: "L'unité de mesure est obligatoire",
        number: "L'ID d'unité de mesure est invalide"
      },
      ETAT: {
        required: "L'état est obligatoire",
        number: "L'état doit être numérique"
      },

    });

    await validation.run();
    const isValid = await validation.isValidate();

    if (!isValid) {
      const errors = await validation.getErrors();
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Problème de validation des données",
        result: errors
      });
    }
    const produitExists = await Produits.findByPk(ID_PRODUITS);
    if (!produitExists) {
      return res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "Le produit à modifier n'existe pas"
      });
    }
    const categorieExists = await Categories.findByPk(ID_CATEGORIE);
    if (!categorieExists) {
      return res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "La catégorie spécifiée n'existe pas"
      });
    }

    const uniteMesureExists = await UniteMesure.findByPk(ID_UNITM);
    if (!uniteMesureExists) {
      return res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "L'unité de mesure spécifiée n'existe pas"
      });
    }

    if (parseFloat(PRIX_VENTE) <= parseFloat(PRIX_ACHAT)) {
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Le prix de vente doit être supérieur au prix d'achat"
      });
    }

    // Mettre à jour le produit
    const [affectedRows] = await Produits.update({
      NOM,
      STOCK_INITIAL: STOCK_INITIAL || 0,
      STOCK_DISPONIBLE: STOCK_DISPONIBLE || 0,
      PRIX_ACHAT,
      PRIX_VENTE,
      ID_CATEGORIE,
      ID_UNITM,
      ETAT: ETAT !== undefined ? ETAT : produitExists.ETAT,
    }, {
      where: { ID_PRODUITS: ID_PRODUITS }
    });

    if (affectedRows > 0) {
      // Récupérer le produit mis à jour avec les relations
      const produitMisAJour = await Produits.findByPk(ID_PRODUITS, {
        include: [
          { model: Categories, as: 'categories' },
          { model: UniteMesure, as: 'uniteMesure' }
        ]
      });

      res.status(RESPONSE_CODES.OK).json({
        statusCode: RESPONSE_CODES.OK,
        httpStatus: RESPONSE_STATUS.OK,
        message: "Le produit a été modifié avec succès",
        result: produitMisAJour
      });
    } else {
      res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "Le produit n'a pas pu être modifié",
      });
    }

  } catch (error) {
    console.error("Erreur dans updateProduits:", error);
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "La catégorie ou l'unité de mesure spécifiée n'existe pas"
      });
    }

    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

/**
* Fonction modèle pour la création de la table produit
* @author rosine <gahimbarerosine9@gmail.com>
* @date 28/01/2026
* @returns 
*/
const updateProduitsMobile = async (req, res) => {
  try {
    const { ID_PRODUITS } = req.params;
    const { STOCK_DISPONIBLE,} = req.body;

    const data = { ...req.body };
    const validation = new Validation(data, {

      STOCK_DISPONIBLE: {
        required: true,
        decimal: true
      },
      PRIX_ACHAT: {
        // required: true,
        decimal: true
      },
      PRIX_VENTE: {
        // required: true,
        decimal: true
      },

    }, {

      STOCK_DISPONIBLE: {
        required: "Le stock disponible est obligatoire",
        decimal: "Le stock disponible doit être un nombre"
      },
      PRIX_ACHAT: {
        // required: "Le prix d'achat est obligatoire",
        decimal: "Le prix d'achat doit être un nombre"
      },
      PRIX_VENTE: {
        // required: "Le prix de vente est obligatoire",
        decimal: "Le prix de vente doit être un nombre"
      }
    });

    await validation.run();
    const isValid = await validation.isValidate();

    if (!isValid) {
      const errors = await validation.getErrors();
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Problème de validation des données",
        result: errors
      });
    }
    const produitExists = await Produits.findByPk(ID_PRODUITS);
    if (!produitExists) {
      return res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "Le produit à modifier n'existe pas"
      });
    }
    const findProduit = await Produits.findOne({
      where:{
        ID_PRODUITS
      }
    })
    if(findProduit){
      const qteDisp =findProduit.STOCK_DISPONIBLE
      

    // Mettre à jour le produit
    const affectedRows = await Produits.update({

      STOCK_DISPONIBLE,

    }, {
      where: { ID_PRODUITS: ID_PRODUITS }
    });
     res.status(RESPONSE_CODES.OK).json({
        statusCode: RESPONSE_CODES.OK,
        httpStatus: RESPONSE_STATUS.OK,
        message: "Le produit a été modifié avec succès",
        result: affectedRows
      });

    }else{
        return res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "Le produit à modifier n'existe pas"
      });
    }

  } catch (error) {
    console.error("Erreur dans updateProduits:", error);
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "La catégorie ou l'unité de mesure spécifiée n'existe pas"
      });
    }

    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

/**
* Fonction modèle pour la création de la table produit
* @author rosine <gahimbarerosine9@gmail.com>
* @date 28/01/2026
* @returns 
*/

const findOneProduits = async (req, res) => {
  try {
    const { ID_PRODUITS } = req.params;

    const produit = await Produits.findOne({
      where: {
        ID_PRODUITS
      },
      include: [
        {
          model: Categories,
          as: 'categories',
          attributes: ['ID_CATEGORIE', 'LIBELLE']
        },
        {
          model: UniteMesure,
          as: 'uniteMesure',
          attributes: ['ID_UNITM', 'LIBELLE', 'SYMBOLE']
        }
      ],
      attributes: [
        'ID_PRODUITS',
        'NOM',
        'STOCK_INITIAL',
        'STOCK_DISPONIBLE',
        'PRIX_ACHAT',
        'PRIX_VENTE',
        'ID_CATEGORIE',
        'ID_UNITM',
        'ETAT',
        'DATE_INSERTION'
      ]
    });

    if (produit) {
      res.status(RESPONSE_CODES.OK).json({
        statusCode: RESPONSE_CODES.OK,
        httpStatus: RESPONSE_STATUS.OK,
        message: "Produit trouvé",
        result: produit
      });
    } else {
      res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "Produit non trouvé",
      });
    }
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
* Fonction modèle pour la création de la table produit
* @author rosine <gahimbarerosine9@gmail.com>
* @date 28/01/2026
* @returns 
*/
const change_status = async (req, res) => {
  try {

    const { ID_PRODUITS } = req.params;

    const UtiObject = await Produits.findByPk(ID_PRODUITS, {
      attributes: ["ID_PRODUITS", "ETAT"],
    });
    const pro = UtiObject.toJSON();
    let ETAT = 1;
    if (pro.ETAT) {
      ETAT = 0;
    } else {
      ETAT = 1;
    }


    await Produits.update(
      { ETAT: ETAT },
      {
        where: { ID_PRODUITS: ID_PRODUITS },
      }
    );
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "succès",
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

module.exports = {
  createProduits,
  findAllProduits,
  findOneProduits,
  updateProduits,
  change_status,
  updateProduitsMobile
}