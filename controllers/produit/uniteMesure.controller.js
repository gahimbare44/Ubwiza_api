const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const UniteMesure= require("../../models/UniteMesure")



/**
* Permet d'afficher la marque
* @param {express.Request} req 
* @param {express.Response} res 
* @author trenik <trenik@gmail.com>
 * @date 27/10/2025
*/

/**
* Permet d'afficher les unités de mesure
* @param {express.Request} req 
* @param {express.Response} res 
* @author VotreNom <votre.email@gmail.com>
 * @date 27/10/2025
*/
const findAllUniteMesure = async (req, res) => {
  try {
    const { rows = 10, first = 0, sortField, sortOrder, search } = req.query;

    const defaultSortField = "DATE_INSERTION";
    const defaultSortDirection = "DESC";
    
    const sortColumns = {
      uniteMesure: {
        fields: {
          ID_UNITM: 'ID_UNITM',
          LIBELLE: 'LIBELLE',
          SYMBOLE: 'SYMBOLE',
          DATE_INSERTION: 'DATE_INSERTION',
        }
      },
    };

    // Determine the sort column
    let orderColumn;
    
    if (sortField in sortColumns.uniteMesure.fields) {
      orderColumn = sortColumns.uniteMesure.fields[sortField];
    } else {
      orderColumn = sortColumns.uniteMesure.fields[defaultSortField];
    }

    // Determine order direction
    const validSortOrders = {
      'ASC': 'ASC',
      'DESC': 'DESC'
    };

    const orderDirection = validSortOrders[sortOrder] || defaultSortDirection;

    // Searching
    const globalSearchColumns = ["ID_UNITM", "LIBELLE", "SYMBOLE", "DATE_INSERTION"];
    let globalSearchWhereLike = {};
    
    if (search && search.trim() !== "") {
      const searchWildCard = globalSearchColumns.map(column => ({
        [column]: { [Op.substring]: search }
      }));

      globalSearchWhereLike = {
        [Op.or]: searchWildCard
      };
    }

    const result = await UniteMesure.findAndCountAll({
      offset: parseInt(first, 10),
      limit: parseInt(rows, 10),
      order: [[orderColumn, orderDirection]],
      where: {
        ...globalSearchWhereLike,
      },
    });

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Liste des unités de mesure",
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
 * Permet de creer une unité de mesure
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author VotreNom <votre.email@gmail.com>
 * @date 05/02/2025
 */
const createUniteMesure = async (req, res) => {
  try {
    const { LIBELLE, SYMBOLE } = req.body
    const data = { ...req.body };
    const validation = new Validation(data, {
      LIBELLE: {
        required: true,
        length: [1, 150],
        alpha: true
      },
      SYMBOLE: {
        required: true,
        length: [1, 20],
        alpha: true
      }

    }, {
      LIBELLE: {
        required: "Ce champ est obligatoire",
        length: "Le libellé ne doit pas dépasser 150 caractères",
        alpha: "Le libellé est invalide"
      },
      SYMBOLE: {
        required: "Ce champ est obligatoire",
        length: "Le symbole ne doit pas dépasser 20 caractères",
        alpha: "Le symbole est invalide"
      }
    })
    await validation.run()
    const isValid = await validation.isValidate()
    if (!isValid) {
      const errors = await validation.getErrors()
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Problème de validation des données",
        result: errors
      })
    }
    const uniteMesure = await UniteMesure.create({
      LIBELLE,
      SYMBOLE
    })

    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "Unité de mesure créée avec succès",
      result: uniteMesure
    })
  } catch (error) {
    console.log(error)
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    })
  }
}

/**
* Modifier l'unité de mesure via son id
* @author VotreNom <votre.email@gmail.com>
 * @date 22/01/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const updateUniteMesure = async (req, res) => {
  try {
    const { ID_UNITM } = req.params;
    const { LIBELLE, SYMBOLE } = req.body
    const data = { ...req.body };
    const validation = new Validation(data, {
      LIBELLE: {
        required: true,
        length: [1, 150],
        alpha: true
      },
      SYMBOLE: {
        required: true,
        length: [1, 20],
        alpha: true
      }

    }, {
      LIBELLE: {
        required: "Ce champ est obligatoire",
        length: "Le libellé ne doit pas dépasser 150 caractères",
        alpha: "Le libellé est invalide"
      },
      SYMBOLE: {
        required: "Ce champ est obligatoire",
        length: "Le symbole ne doit pas dépasser 20 caractères",
        alpha: "Le symbole est invalide"
      }
    })
    await validation.run()
    const isValid = await validation.isValidate()
    if (!isValid) {
      const errors = await validation.getErrors()
      return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Problème de validation des données",
        result: errors
      })
    }

    const uniteMesure = await UniteMesure.update({
      LIBELLE,
      SYMBOLE
    }, {
      where: { ID_UNITM: ID_UNITM }
    })
    
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "L'unité de mesure a été modifiée avec succès",
    })
    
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
 * Permet de supprimer l'unité de mesure selon l'id
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author VotreNom <votre.email@gmail.com>
 * @date 05/02/2025
 */
const deleteUniteMesure = async (req, res) => {
  try {
    const { ids } = req.body
    const itemsIds = JSON.parse(ids)
    await UniteMesure.destroy({
      where: {
        ID_UNITM: {
          [Op.in]: itemsIds
        }
      }
    })
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les unités de mesure ont été supprimées avec succès",
    })
  } catch (error) {
    console.log(error)
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    })
  }
}

/**
 * Permet de récupérer une unité de mesure selon l'id
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author VotreNom <votre.email@gmail.com>
 * @date 05/02/2025
 */
const findOneUniteMesure = async (req, res) => {
  try {
    const { ID_UNITM } = req.params
    const uniteMesure = await UniteMesure.findOne({
      where: {
        ID_UNITM
      },
    })
    if (uniteMesure) {
      res.status(RESPONSE_CODES.OK).json({
        statusCode: RESPONSE_CODES.OK,
        httpStatus: RESPONSE_STATUS.OK,
        message: "Unité de mesure trouvée",
        result: uniteMesure
      })
    } else {
      res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "Unité de mesure non trouvée",
      })
    }
  } catch (error) {
    console.log(error)
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    })
  }
}

module.exports = {
  createUniteMesure,
  findAllUniteMesure,
  findOneUniteMesure,
  updateUniteMesure,
  deleteUniteMesure
}